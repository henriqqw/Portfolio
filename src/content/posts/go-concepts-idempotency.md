I could explain what a race condition was. I’d read about them, understood the theory, found them genuinely interesting. What I couldn’t do was spot one in my own code. Or know that I should be looking.

Go didn’t teach me new concepts. It gave me tools specific enough that I had to decide where to actually use them. That gap between knowing the theory and knowing when to apply it. That’s what closed.

## What I Got Wrong First

I knew concurrency existed as a problem. I didn’t think my code had it.

My functions ran. My tests passed. I wasn’t spawning threads or doing anything that felt concurrent. The classic race condition examples I’d read about, two threads incrementing a counter, didn’t look like anything I was writing.

Then I picked up Go. Goroutines are cheap enough that you use them for real work, not just toy examples. My first real bug wasn’t a deadlock or anything the race detector caught. It was a duplicate database record. A webhook handler that sometimes wrote the same event twice. Worked fine locally. Broke in production when the client retried during a load spike.

I’d been writing concurrent code for a while without knowing it. Every web server handles requests in parallel. I just never had to think about it until Go made it explicit.

## Concurrency Is Not About Speed

Go makes goroutines cheap. go doSomething() and you're off. The language doesn't make it hard to run things concurrently. It makes it trivially easy.

That ease is the trap.

When you can spawn goroutines without thinking, you start writing code that assumes it only runs once at a time. A goroutine reads a value, makes a decision, writes a result. Another goroutine does the same thing fifty milliseconds later. If those operations aren’t designed to coexist, you get inconsistencies that only show up when two things happen close enough together.

The Go race detector catches the obvious cases. It won’t catch the case where two goroutines each decide a record doesn’t exist and both create it.

That’s not a speed problem. That’s a design problem.

## Idempotency: The Concept I Didn’t Know I Needed

I didn’t have the word for it at first. I just knew I had a bug where something happened twice when it should have happened once.

Idempotency means calling an operation N times has the same effect as calling it once. A light switch you can flip on repeatedly without it changing after the first flip. That’s idempotent. A counter that increments on every call isn’t.

The classic real-world case is payment processing. If a user clicks “Pay” and the network hangs, their client might retry. Your endpoint needs to handle receiving the same payment request twice without charging them twice. That’s idempotency applied.

In Go, sync.Once is the simplest version of this idea baked into the language. It runs a function exactly once, no matter how many goroutines call it. That's not just a concurrency primitive. It's the language saying: some operations should only happen once, and you need to design for that explicitly.

## This Was the Hardest Part to Get Right

I kept thinking about them as separate things. Concurrency on one side: goroutines, channels, mutexes. Idempotency on the other: HTTP design, database constraints, deduplication keys.

Then I had a job processing system. Each job ran in its own goroutine. If a goroutine failed mid-job, the system would retry it. The logic seemed solid.

The problem was that the job wasn’t idempotent. The first run had already written partial state to the database. The retry ran on top of that partial state and produced incorrect output. No race condition. No lock contention. The goroutine was fine. The operation was broken.

The lesson took a while to land. Concurrency means your code will run more than once, in ways you didn’t expect, at times you can’t predict. Idempotency is what makes that safe. They aren’t separate problems. The second is the solution to the first.

## Where I Apply This Now

Every time I write a function that creates or updates something in a database, calls an external API, processes a message from a queue, or handles an HTTP request a client might retry, I ask one question before writing the logic: what happens if this runs twice?

If the answer is “it breaks,” I haven’t designed the operation. I’ve written code that works until it doesn’t.

That question applies outside Go. It applies to any system where something can be retried, which is every networked system. Go made it visible because goroutines are cheap enough to actually use, so the retry scenarios stopped being theoretical.

## What I Haven’t Figured Out Yet (and Why)

**Distributed locking in production.** I understand the concept: you acquire a lock before an operation so only one instance runs it at a time. I’ve used sync.Mutex locally. I haven't built anything that needed distributed locks across multiple servers yet. I know Redis and Postgres advisory locks exist. I haven't had to reach for them under real load.

**Testing idempotency properly.** I know I should write tests that call the same operation twice and assert the state is identical after both calls. In practice, my test coverage here is inconsistent. I know what the test should look like. I don’t always write it.

**Event sourcing as a formal pattern.** It models all state changes as an append-only log of events, which makes idempotency almost structural. I’ve read about it. I haven’t built anything that way. It feels like the right next step.

## Key Takeaways

- **Concurrency is a correctness problem first.** Performance is secondary. If your concurrent code produces inconsistent results, speed is irrelevant.
- **Idempotency is what makes retries safe.** Design operations to survive being called twice before you think about how to call them.
- **Ask “what if this runs twice?” before writing the logic.** The answer shapes the design.
- **sync.Once is Go telling you something.** The language has a first-class primitive for “this should only happen once” because that need is real and common.
- **The goroutine is never the problem.** The operation it calls is.
- **The goroutine is never the problem.** The operation it calls is.
