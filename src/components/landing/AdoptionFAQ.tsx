import { ArrowUpRight, Plus } from "lucide-react";
import { useInView } from "motion/react";
import { Fragment, useRef } from "react";
import { illustrations, releaseNotes } from "./FAQIllustrations";
import "./faq-illustrations.css";

const questions = [
  {
    question: "What do I gain over async/await?",
    illustration: "types",
    answer: (
      <>A <code>Promise&lt;User&gt;</code> tells you what a successful lookup returns.
        With Effect, TypeScript also tells you that the lookup can fail with{" "}
        <code>NotFound</code> and needs a <code>Database</code>.</>
    ),
  },
  {
    question: "Can I use Effect without rewriting my app?",
    illustration: "adoption",
    answer: (
      <>Yes. Keep your existing libraries and wrap one API call with{" "}
        <code>Effect.tryPromise</code>. Add retries, then use <code>Effect.runPromise</code>{" "}
        so the rest of your app can still <code>await</code> the result.</>
    ),
  },
  {
    question: "How much do I need to learn to get started?",
    illustration: "generators",
    answer: (
      <>If you’re comfortable with async/await, you can start with <code>Effect.gen</code>.
        Learn the rest as you need it.</>
    ),
  },
  {
    question: "How much does Effect add to my bundle?",
    illustration: "bundle",
    answer: (
      <>In the <a href={releaseNotes}>Effect 4.0 benchmark</a>, a minimal program
        was 7.1 kB minified and gzipped. Your bundler can remove unused code, so
        the actual size depends on which features you use.</>
    ),
  },
  {
    question: "Will Effect slow down my app?",
    illustration: "runtime",
    answer: (
      <>The runtime adds work to manage cancellation, scheduling, and cleanup.
        Measure latency and memory under your usual load. Keep tight loops in
        plain TypeScript and wrap the whole operation in one Effect.</>
    ),
  },
  {
    question: "How long will Effect be supported?",
    illustration: "support",
    answer: (
      <>The <a href={`${releaseNotes}#long-term-support`}>Effect 4.0 announcement</a>{" "}
        commits to bug and security fixes for 4.x until at least September 2029.
        After 5.0 ships, 4.x gets at least one year of bug fixes and two years
        of security fixes.</>
    ),
  },
] as const;

function Illustration({ name }: { name: keyof typeof illustrations }) {
  const { title, graphic, href, link } = illustrations[name];
  const figure = useRef<HTMLElement>(null);
  const hasBeenVisible = useInView(figure, { amount: 0.3, once: true });
  return (
    <figure ref={figure} id={`faq-${name}`} className="ef-faq-visual" data-in-view={hasBeenVisible || undefined}>
      <figcaption>{title}</figcaption>
      {graphic}
      <a href={href}>{link} <ArrowUpRight size={15} aria-hidden="true" /></a>
    </figure>
  );
}

export function AdoptionFAQ() {
  return (
    <section className="ef-faq" id="faq" aria-labelledby="faq-title">
      <header>
        <div className="ef-label">FAQ</div>
        <h2 id="faq-title">Adopting Effect</h2>
      </header>
      {/* Each figure follows its answer in reading order. On desktop they share one grid area. */}
      <div
        className="ef-faq-content ef-questions"
        style={{ gridTemplateRows: `repeat(${questions.length}, auto)` }}
      >
        {questions.map(({ question, answer, illustration }) => (
          <Fragment key={illustration}>
            <details name="effect-adoption">
              <summary aria-details={`faq-${illustration}`}>
                {question}<Plus size={18} strokeWidth={1.6} aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
            <Illustration name={illustration} />
          </Fragment>
        ))}
        <Illustration name="overview" />
      </div>
      <a className="ef-faq-community" href="https://discord.gg/effect-ts">
        Ask on Discord <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
