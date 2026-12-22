import { ArrowUpRight, Plus } from "lucide-react";
import { EffectTypeFigure } from "./EffectTypeFigure";

const releaseNotes = "https://effect.website/blog/releases/effect/40";

const questions = [
  {
    question: "What do I gain over async/await?",
    initiallyOpen: true,
    answer: (
      <>A Promise tells you what a call returns. An Effect also tells you which errors
        to expect and which services to provide. TypeScript tracks all three as you
        combine operations.</>
    ),
  },
  {
    question: "Can I use Effect without rewriting my app?",
    answer: (
      <>Yes. Start with one API call. Wrap it in <code>Effect.tryPromise</code>,
        add a timeout or retry policy, then return a Promise with <code>Effect.runPromise</code>.
        The rest of your app can keep using <code>await</code>.</>
    ),
  },
  {
    question: "Do I need to know functional programming?",
    answer: (
      <>No. Start with <code>Effect.gen</code> and write each step in order.
        Use <code>yield*</code> to get a result while TypeScript tracks the errors
        and dependencies for you.</>
    ),
  },
  {
    question: "Can I keep my existing libraries?",
    answer: (
      <>Yes. Keep your database client, HTTP library, or model SDK. Wrap the calls
        where you need typed errors, retries, or tracing. You can swap in a test
        implementation at that boundary.</>
    ),
  },
  {
    question: "What’s the impact on bundle size?",
    answer: (
      <>In the <a href={releaseNotes}>Effect 4.0 benchmark</a>, a minimal program
        was 7.1 kB minified and gzipped. Your bundler can remove unused code, so
        the actual size depends on which features you use.</>
    ),
  },
  {
    question: "What about runtime overhead?",
    answer: (
      <>The runtime adds work to manage cancellation, scheduling, and cleanup.
        Measure latency and memory under your usual load. Keep tight loops in
        plain TypeScript and wrap the whole operation in one Effect.</>
    ),
  },
  {
    question: "How long will Effect be supported?",
    answer: (
      <>Effect 4.x gets bug and security fixes until at least September 2029.
        Our <a href={`${releaseNotes}#long-term-support`}>support policy</a> also
        guarantees at least one year of bug fixes and two years of security fixes
        after Effect 5.0 ships.</>
    ),
  },
  {
    question: "How do I evaluate Effect with my team?",
    answer: (
      <>Pick a production issue your team knows well, like requests that keep
        running after a timeout. Test the same failure with and without Effect.
        Compare what gets cancelled, what gets logged, and how much code you maintain.</>
    ),
  },
];

export function AdoptionFAQ() {
  return (
    <section className="ef-faq" id="faq" aria-labelledby="faq-title">
      <header>
        <div className="ef-label">FAQ</div>
        <h2 id="faq-title">Adopting Effect</h2>
      </header>
      <div className="ef-questions">
        {questions.map(({ question, answer, initiallyOpen }) => (
          <details key={question} name="effect-adoption" open={initiallyOpen}>
            <summary>{question}<Plus size={18} strokeWidth={1.6} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <EffectTypeFigure />
      <a className="ef-faq-community" href="https://discord.gg/effect-ts">
        Ask on Discord <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
