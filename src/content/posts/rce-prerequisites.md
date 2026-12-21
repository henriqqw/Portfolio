You’ve seen the thread. Someone drops a 9.2 CVSS, writes “critical RCE, patch now,” and three thousand people repost it without reading past the headline. Security teams open tickets. Infosec Twitter lights up. The CVE gets weaponized into a scan plugin before anyone’s checked what the actual target stack looks like.

Then you read the prerequisites. And nine out of ten targets in your scope don’t qualify.

I’ve been evaluating CVEs against real infrastructure for a while. This is what I’ve learned about the gap between a critical score and a critical finding.

## The Problem With Celebrating the Score

CVSS measures *severity if exploitable*. It doesn’t measure *how often it’s exploitable*. That distinction kills most critical CVEs in practice.

What happens when you skip the prerequisites:

- **You burn hours on the wrong target.** nginx2root (CVE-2026–123007) requires HTTP/2 enabled, a specific nginx version range, AVX512 on the server CPU, and a worker that hasn’t seen more than 16 concurrent clients. Miss any one of those and you don’t have an exploit.
- **You generate noise.** A PoC that fails silently looks identical to one that fails because conditions weren’t met. If you don’t know the conditions, you can’t tell the difference.
- **You hand defenders a false signal.** A well-understood failed attempt is useful. A failed attempt you can’t explain is just log pollution.

These aren’t tooling problems. They’re methodology problems.

## Three Checklists, Same Pattern

nginx2root dropped yesterday. PHP’s php2shell (CVE-2026–109618 and CVE-2026–109619) dropped in October 2026. All three scored 9.2. All three generated the same cycle of mass reposting and emergency patches. All three have prerequisite lists that eliminate most real targets before you write a single line of exploit code.

**CVE-2026–123007 (nginx integer underflow):**

```text
nginx 1.9.5 to 1.31.8
HTTP/2 enabled (http2 on listener)
AVX512F + AVX512VL on the server CPU
No CDN or proxy in the request path
Worker with under 16 active concurrent clients
~119 GiB of sustained traffic, ~200 seconds
```

**CVE-2026–109618 (PHP OOM corruption, php2shell):**

```text
PHP 8.2.x before 8.2.35 / 8.3.x before 8.3.36 / 8.4.x before 8.4.27 / 8.5.x before 8.5.12
session.upload_progress.enabled=On (factory default, present everywhere)
Apache mod_php for confirmed pre-auth RCE (PHP-FPM takes a harder path)
Attacker must reliably trigger OOM during multipart request processing
x86: ASLR must be off for reliable RCE / ARM64: no such constraint
```

**CVE-2026–109619 (PHP stale global state UAF, php2shell companion):**

```text
Same PHP version range as -109618
Attacker's requests must land on the same worker process
session.upload_progress.enabled=On or fatal_error_backtraces=On
x86: ASLR must be off for reliable RCE / ARM64: confirmed
```

Different classes, different stacks, same pattern. A list of conditions that must all be true simultaneously. Miss one and you’re not testing a vulnerability, you’re testing a config that happens to look similar.

That’s not a finding. That’s noise.

php2shell is the instructive case. It looks like it has no prerequisites because it hits every PHP installation, not some narrow CGI-on-Windows slice. The session.upload\_progress trigger is on by default. That's what made the headlines. But look at the actual gate: reliable x86 RCE requires ASLR off, and most Linux production servers have ASLR on. ARM64 is the confirmed easy path. For CVE-2026-109619, your requests have to land on the same worker, which on a healthy FPM pool behind a load balancer requires timing or volume to control. The score is 9.2. The exploitable population on default-configured x86 Linux is a fraction of that.

## This Was the Hardest Part to Get Right

My first evaluation of CVE-2026–123007 went wrong immediately. I saw Server: nginx/1.26.3, HTTP/2 on, no version banner beyond that. I started the prerequisite check at the wrong layer. I went to the exploit before the infrastructure.

Then I checked the DNS. Cloudflare. The PoC depends on direct HTTP/2 frame timing between attacker and nginx. A proxy in the middle buffers those frames. The exploit doesn’t fail. It doesn’t start.

That’s not a failed exploit. That’s a wrong target.

The correct order is infrastructure first, then stack, then version, then exploit. If the infrastructure check fails, nothing after it matters. 119 GiB of traffic against a Cloudflare-terminated endpoint is 119 GiB of data the CDN absorbs and the nginx server never sees.

The companion bug, CVE-2026–123633, is a use-after-free in the same HTTP/2 upstream handler. It changes the picture for one specific deployment: ingress-nginx in Kubernetes. That component won’t receive a patch for this CVE. Any Kubernetes cluster running an exposed ingress-nginx on the affected version range is a permanent target for -123633, not a temporary one. That’s a different conversation than the mass-repost cycle. That’s an infrastructure decision.

## Vibe Hacking and the Prerequisites Problem

The vibe hacking era made all of this worse.

Non-technical attackers are now using AI assistants to generate exploit code from CVE descriptions. The workflow: paste the CVE, ask for a PoC, run it. No understanding of what the PoC does, no concept of prerequisites, no idea why it failed.

This isn’t dangerous because it works. Nine out of ten vibe-hacked attempts fail silently: wrong target, missing condition, CDN in the way. The danger is different. It generates enough noise to train defenders to lower their signal threshold. Anomalous traffic gets dismissed as script-kiddie garbage. The noise floor rises. Real signals get lost in it.

The targets that matter are the ones where every prerequisite is met by accident. A self-managed nginx on a bare metal VPS, HTTP/2 on by default, no CDN because the team is small, AVX512 because it’s a modern server. That config exists. It’s common. The attacker who skips the checklist will miss it. The attacker who runs the checklist will find it.

Vibe hacking is a real threat. Just not for the reason people think. The risk isn’t that unskilled attackers suddenly have RCE. It’s that high-volume failed attempts normalize anomalous traffic as background noise. That normalization is what makes the occasional successful run invisible.

## Key Takeaways

- **CVSS is a severity ceiling, not a probability.** A 9.2 against a target that doesn’t match the prerequisites is a 0 in practice. Read the prerequisites before you read the score.
- **The prerequisite list is the actual attack surface.** For nginx2root, the question isn’t “is nginx patched?” It’s “is HTTP/2 on, is there a CDN, is the worker fresh?” The gap between those questions is where real assessments live.
- **Infrastructure check before stack check, always.** CDN, proxy, load balancer: these kill entire exploit classes before you get to the CVE. Run the layer check first.
- **Vibe hacking raises the noise floor, not the success rate.** The danger isn’t that it works. It’s that the volume of failed attempts makes successful ones harder to see.
- **Permanent vulnerabilities matter more than patched ones.** ingress-nginx won’t get a patch for CVE-2026–123633. That’s not a temporary exposure. It’s a permanent condition for every Kubernetes cluster running it. The mass-repost cycle will forget it in a week. The targets won’t.
