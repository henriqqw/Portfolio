I spent the last few months building Proxy0x — a Windows desktop app that manages a pool of HTTP/SOCKS5 proxies, routes system traffic through them, and exposes that same pool to AI agents over MCP. I didn’t set out to learn networking. I set out to ship a proxy switcher. The protocols had other plans. This is the writeup of what actually broke, and what it taught me.

## A Proxy Isn’t One Protocol — It’s at Least Three

“Proxy” sounds like one problem. It’s actually three, stacked on top of each other:

- **HTTP proxying**, where you rewrite the request line and forward it — fine for plaintext, and where I first learned that “forward the request” and “forward the connection” are not the same thing.
- **HTTPS via CONNECT**, where you stop being a proxy and become a dumb TCP tunnel the moment the client sends CONNECT. You don't see the traffic anymore. You just hold the pipe open.
- **SOCKS5**, which doesn’t care about HTTP at all — it’s a handshake and a byte stream, which is exactly why it’s the layer that actually hides application-level metadata.

Each one has a different failure mode, and I found all three the hard way.

## The Architecture

The core decision was splitting the proxy logic from the Wails app entirely. pkg/proxycore has zero dependency on Wails — it's the pool, the SSRF guard, the encrypted store, the client. Two binaries sit on top of it: the desktop app (app.go, tray.go) and a standalone proxy0x-mcp.exe that speaks MCP over stdio to Claude Desktop.

```text
pkg/proxycore (pool, SSRF guard, encrypted store)
       │
       ├── Wails app (main.go, app.go) ── Windows registry (system proxy)
       │
       └── proxy0x-mcp.exe ── MCP/stdio ── Claude Desktop
```

The MCP server exposes 9 tools (proxy\_fetch, proxy\_list, proxy\_status, proxy\_connect, proxy\_disconnect, proxy\_rotate, proxy\_add, proxy\_remove, proxy\_health), 3 resources (proxy://status, proxy://pool, proxy://logs), and 2 prompts (scrape\_workflow, geo\_check). That's the point where "proxy switcher" turned into a lesson in designing for a client that isn't human — more on that below.

## The Hardest Part: Connections Lie About Being Finished

This was the part I kept getting wrong. The local HTTP proxy handled the first request on a connection fine. The second request on the same keep-alive connection got silence — i/o timeout, every time.

The reason: browsers reuse TCP connections for multiple requests by default. My handleHTTP loop read exactly one request, forwarded it, and returned — closing nothing, tracking nothing, just leaving the goroutine to die and the connection to rot. Worse, only the CONNECT path (handleConnect) called trackConn. Plain HTTP connections were invisible to the proxy's own bookkeeping.

That invisibility had a second consequence I didn’t see coming: Stop() on the proxy server waited on a 5-minute SetReadDeadline for connections it didn't know existed. Disconnecting the proxy from the UI could hang for five minutes, because the server was waiting for sockets it had already forgotten about. The fix was forwarding Connection: close and tracking every upstream connection, not just the tunneled ones — internal/proxy/server.go:250-292. Keep-alive isn't an HTTP nicety you can ignore. It's state you're responsible for the moment you sit in the middle of the connection.

## One Thing I Learned Early: Fail Open Is a Decision, Not an Accident

The SSRF guard blocks requests to RFC1918 ranges, loopback, link-local addresses, and the usual cloud metadata targets — 169.254.169.254, 169.254.170.2, 100.100.100.200, fd00:ec2::254. The first version looked solid. It also had this shape:

```go
if err == nil {
    // validate resolved IPs against the blocklist
}
```

No else. If the DNS lookup itself failed — timeout, malformed response, resolver hiccup — the request went through unvalidated. That's not a typo-level bug. It's a design default: absence of information was treated as permission. I rewrote it to fail closed, and that one-line difference is the entire lesson. An SSRF guard that fails open isn't a weaker guard — it's a guard with an on/off switch that any flaky DNS server can flip.

It’s also not a complete fix. Validation happens on one DNS resolution; the actual dial happens on another. Between the two, DNS can legitimately change — classic rebinding. I scoped that as an accepted limitation rather than solving it, because the realistic exfiltration path here runs through the proxy you deliberately connected to, not through a race on your own resolver. Knowing which gap is worth closing and which is a documented tradeoff is its own skill, separate from writing the fix.

## What I Didn’t Build (and Why)

**A multi-proxy scoring pool.** Early code had BestProxy() ranking candidates by successes×2 - failures. Dead code — the app's model only ever has zero or one active proxy at a time. I removed it instead of building out a feature nobody's state machine could reach.

**Write access from the MCP server.** The desktop app and the MCP binary both load proxies.json into memory independently. Giving the agent write access meant two processes silently overwriting each other's changes — a proxy added through Claude would vanish the next time the desktop app saved. Real inter-process locking was the correct long-term fix. I shipped read-only MCP access instead, documented the tradeoff, and left IPC for later. Simpler now beats correct-but-late.

**Automatic disconnect on failed health checks.** A failed check leaves routing exactly where it was. That’s deliberate — a privacy tool that silently falls back to your real IP on a flaky health check is worse than one that just tells you something’s wrong.

## Key Takeaways

- **A proxy is a state machine, not a function.** Every protocol layer (HTTP, CONNECT, SOCKS5) has its own idea of when a connection is “done.” If your code doesn’t track connection lifecycle explicitly, it will leak, hang, or silently drop the second request.
- **Security defaults are a binary choice someone made, even when nobody meant to make it.** if err == nil with no else is a fail-open default. Find every place your code treats an error as "proceed anyway" and ask if that's really what you intended.
- **Exposing anything to an AI agent is an API design problem first.** The read-only MCP decision wasn’t about agents being untrustworthy — it was the same concurrent-writer problem you’d hit with two human-facing processes, just surfaced earlier because an agent exercises the interface faster and more literally than a person does.
- **“Anonymizing” traffic and routing traffic are not the same claim.** A proxy without SSRF and DNS-rebinding awareness protects your IP from the destination — and does nothing about the destination reaching back into your network.

The repo is at [github.com/henriqqw/Proxy0x](https://github.com/henriqqw/Proxy0x) if you want to dig into the implementation.
