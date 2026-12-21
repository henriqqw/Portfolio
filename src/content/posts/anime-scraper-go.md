The first version was Python. It worked on my machine. It scraped four Brazilian anime sites, pulled streams, and opened MPV. It had tests. It was fine.

It was never going to ship as a real app. I spent the last year rewriting it from scratch in Go. This is what I learned.

## Why the Python Version Had to Die

The problem wasn’t Python. The problem was distribution. A Python app that depends on Selenium, GeckoDriver, FFprobe, and four third-party scrapers has a dependency list that would make a grown engineer cry.

- No single-file distribution. Users would need a Python runtime, pip, Selenium, and a compatible Firefox version.
- Packaging with PyInstaller produced a 400MB folder with 60% of it being Python internals.
- Auto-update was impossible to implement cleanly — you can’t atomically replace a folder of loose files.
- No path to Android. The Go rewrite shares the entire business layer via gomobile bind. With Python, you'd write everything twice.

These aren’t Python problems. They’re the wrong tool for the job. The right tool is a language that compiles to a single statically-linked binary.

## Why Local-First

Short answer: I don’t want to run a server. Long answer: I genuinely don’t want to run a server.

Local-first means SQLite for everything — history, library, preferences, identity cache, download queue. It means the app works without internet for anything already cached. It means zero backend infrastructure to maintain, zero user data leaving the device, and zero recurring costs.

The tradeoff is that sync across devices doesn’t exist. That’s fine. This isn’t a service. It’s a tool.

The SQLite schema is shared between desktop and Android via a separate store.OpenMobile initializer — same tables, same migrations, different driver. modernc.org/sqlite for desktop (pure Go, no CGO), mattn/go-sqlite3 for Android (needs CGO for the NDK build). One flag, two build targets, one schema.

## The Architecture: One Service, Four Very Different Scrapers

The stack is Go + [Wails](https://wails.io) + React. Wails compiles the frontend into the binary — no Node runtime, no second process, no 150MB Electron bloat. The Windows installer is ~40MB bundled with MPV, FFmpeg, FFprobe, and WebView2.

```text
React (TypeScript, Vite)
       │
       │  Wails bindings (generated, typed)
       ▼
  internal/app.Service
       │
  ┌────┼──────────────────┐
  │    │                  │
providers  integrations  player
  │    (AniList/MAL/     (MPV IPC)
  │     Discord)
  │
  ├── animefire.go     (JSON API)
  ├── onlinecc.go      (HTML + Blogger RPC + Selenium fallback)
  ├── sushi.go         (AJAX + embedded player)
  └── otakulogia.go    (GraphQL)
```

Each provider is a different technology. AnimeFire has a real JSON API — the easiest of the four. AnimesOnlineCC parses HTML with goquery and uses the Blogger player RPC for signed rendition URLs. SushiAnimes does a hidden AJAX call for the embed, then reads the player config out of the page. Otakulogia uses GraphQL and returns stream URLs directly.

They share nothing: different URL structures, different auth schemes, different ways of grouping seasons and episodes. The providers.Catalog interface abstracts over all of them, but the implementations are almost entirely independent.

## The Hardest Part: Signed URLs and User-Agent

This was the part I kept getting wrong.

Some sources serve signed stream URLs — the URL is valid only when the same User-Agent that fetched it makes the stream request. If you fetch the page as Mozilla/5.0 but the Player opens the stream as AnimeCaos/3.0, you get a 403.

The fix is to preserve the source’s User-Agent through the entire chain. internal/media.Validate reads it from the extraction context and passes it forward to the gateway. The gateway sends it to MPV as a header override. If the extraction didn't set a User-Agent, the app uses a reasonable default — but it never silently swaps it mid-chain.

This is the kind of bug that shows up randomly on specific episodes from specific providers on specific days. It took three separate incident investigations to fully understand.

## The Scraping Pipeline: Validate Before Surfacing

The core insight: don’t show a stream card until FFprobe confirms it has audio and video.

My first version surfaced all candidate streams and let the user pick. 30% of the time they’d get silence, a 404 from the actual media server, or a Blogger embed that returned payload=null. That's not a UI problem — it's a trust problem. Users learn not to trust the app.

The current pipeline works like this:

```text
SearchExpanded: 4 providers × up to 8 alias queries in parallel
       │
       ▼
Preflight: pool of 6 concurrent E1 validations (max 2 per provider)
  │
  ├── HEAD the stream URL
  ├── detect HLS (#EXTM3U) or direct file
  ├── for direct files: FFprobe confirms audio track + video codec
  └── no audio track → reject silently
```

```text
       │
       ▼
Publish batch (all passed cards at once, never partial cards)
```

A card only appears if its first episode passes. The user sees fewer results, but the ones they see work. That’s the tradeoff. A result that fails preflight isn’t hidden in a spinner — it just never shows up.

The whole pipeline runs inside a 35-second global deadline. If it times out, it publishes whatever passed so far with a warning.

## Identity Matching Without Shared IDs

AnimeFire calls it “Hunter x Hunter (2011)”. SushiAnimes calls it “Hunter x Hunter 2011”. AnimesOnlineCC has three separate pages for different dubs. None of them share a canonical ID.

The matching layer uses AniList as the identity authority. For each search result, it resolves the AniList entry and checks the provider’s title against the canonical title, the romaji title, the native title, and all synonyms. If exactly one AniList entry matches, the result gets that ID. If more than one matches — or if only a synonym matches and there’s ambiguity — the result stays as an independent card.

That last rule took months to get right. The first version would merge unrelated shows because their titles had 70% token overlap. “Similarity is a hint, not a verdict” became the design principle for the whole module. A merged card with wrong episodes is worse than two separate cards with correct ones.

## Embedding a Browser in the Installer

Some anime sites render their player entirely in JavaScript. Static HTTP parsing gets you an empty \<div\>. You need a real browser to execute the scripts and extract the stream URL.

The Windows installer bundles Firefox and GeckoDriver. The AppImage bundles them too. When HTTP extraction fails, the scraper opens Firefox headlessly with a custom loopback proxy that blocks known ad and tracker hosts, waits for the player to render, reads the stream URL from the DOM, and closes.

Chromium is a fallback for development. In production, Firefox is the default because its GeckoDriver has more predictable behavior with embedded player configs.

The proxy does one more thing: it blocks 302 redirects to known ad hosts. Some providers wrap their real stream URLs in redirect chains that lead through ad servers. The proxy intercepts at the hostname level and returns the 3xx directly to the app — which sees a redirect to an ad host, rejects the candidate, and moves on.

## The Auto-Update Problem

Updating a running executable on Windows is exactly as annoying as it sounds.

The first implementation downloaded the ZIP, extracted it into the install folder, and restarted. It worked until it didn’t: Windows refuses to rename a directory that’s in use. The app was launching from its own install directory, so the directory was always in use, and the update always silently stalled.

The fix: at startup, change the working directory to a temp path before anything else runs. Then, when applying an update, wait for the previous process group to exit before attempting the rename. If the rename still fails, clean up the incomplete stage and report the error.

It took v3.0.1 through v3.0.3 to get right. The last bug was more subtle: the WebView2 subprocess, which the update helper was supposed to terminate before the rename, wasn’t being tracked by the right process group handle. v3.0.5 specifically identifies and waits for the WebView2 process.

The lesson: don’t ship auto-update as an afterthought. You can’t test it properly without a real installed instance, and your CI runners don’t have that.

## Sharing Go Logic With Android

The Android version reuses the same Go core via gomobile bind. providers.Catalog, integrations.Accounts, internal/manga, and store.OpenMobile all compile into an AAR. The Kotlin host loads the AAR and calls Go methods over a typed JSON bridge via WebMessageListener.

This means the scraping logic, identity matching, AniList/MAL integration, and SQLite schema are written exactly once. The Android UI is a React app — the same frontend stack as desktop — that calls the same method names through a different binding layer.

The build complexity is real: you need the Android NDK, gomobile, and a CGO toolchain targeting ARM64 and x86\_64. But the alternative is two diverging implementations of the same scraping logic, drifting apart every time a provider changes its API.

## What I Didn’t Build (and Why)

**No server backend.** Local-first means every query hits the external sources directly. There’s no caching layer I maintain, no infrastructure bill, and no privacy tradeoff. The downside is that every cold search pays the network cost in full.

**No official APIs.** They don’t exist for Brazilian anime sites. This is scraping. Stream availability changes without notice. That’s not a bug — it’s the reality of building on sources that have no obligation to stay stable.

**No Flatpak auto-update.** The Flatpak sandbox prevents writing outside the app bundle. Users on Flatpak update manually. I’d rather be clear about that than ship a broken update flow.

**No simultaneous multi-source playback race.** The temptation was to open two streams and play whichever buffers first. The problem: “buffers” and “plays correctly” are different things. FFprobe catches the difference. A race doesn’t.

## Key Takeaways

If you’re building a desktop app with a scraping backend, an aggregation layer, and cross-platform targets:

1. **Validate before surfacing.** Run your quality gate before the UI, not after. A result that fails validation isn’t a failed result — it’s a result that was never shown.
2. **Go is worth it for distribution.** A single statically-linked binary that bundles everything is a fundamentally different user experience than “install Python, then install this, then install that.”
3. **Signed URLs break if you touch the User-Agent.** Design your pipeline to carry auth context end-to-end, not just to the extraction step.
4. **Shared core is worth the build complexity.** gomobile bind is not simple. But two diverging implementations of the same scraping logic are worse.
5. **Auto-update is infrastructure, not a feature.** Write the rollback path before you write the happy path, and test with a real installed instance — not a CI runner.

![AnimeCaos v0.1.3 home screen: featured anime banner and the trending row](/images/blog/anime-scraper-go-1.webp)

The repo is at [github.com/henriqqw/AnimeCaos](https://github.com/henriqqw/AnimeCaos) if you want to dig into the implementation.
