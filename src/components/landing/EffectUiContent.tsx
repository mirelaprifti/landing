// Adapted from Effect-TS/website, apps/web/src/content/blog/effect-ui.mdx.
import { TweetEmbed } from "../ui/TweetEmbed";
import { CodeBlock } from "./DocsCode";

function ComponentNode({ name }: { name: string }) {
	return (
		<div className="ep-node">
			<strong>{name}</strong>
			<div>
				{["Model", "update", "view"].map((part) => (
					<span key={part}>{part}</span>
				))}
			</div>
		</div>
	);
}

function ComponentTree() {
	return (
		<figure className="ep-tree ef-panel">
			<figcaption>How Effect UI apps compose</figcaption>
			<div
				className="ep-tree-plot"
				role="img"
				aria-label="App renders Page, which renders Search and Results. Each component has its own Model, update, and view."
			>
				<ComponentNode name="App" />
				<div className="ep-flow">
					<span>props ↓</span>
					<span>events ↑</span>
				</div>
				<ComponentNode name="Page" />
				<div className="ep-flow">
					<span>props ↓</span>
					<span>events ↑</span>
				</div>
				<div className="ep-leaves">
					<ComponentNode name="Search" />
					<ComponentNode name="Results" />
				</div>
			</div>
			<div>Parents pass props down and children emit events up.</div>
		</figure>
	);
}

export function EffectUiContent() {
	return (
		<>
			<p>
				Effect 4.2 includes{" "}
				<a href="https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui">
					Effect UI
				</a>
				. It's a UI library for web, terminal, and native apps, and the first
				major step toward a full-stack Effect framework.
			</p>
			<p>
				Like Effect itself, Effect UI and its UI kit have zero third-party
				runtime dependencies. A typed router, query cache, server rendering,
				DevTools, testing harnesses, and over 45 headless UI components all come
				built in. You don't have to assemble a frontend stack out of half a
				dozen packages.
			</p>
			<p>
				Effect UI continues the work of{" "}
				<a href="https://foldkit.dev/">Foldkit</a>, following our{" "}
				<a href="https://foldkit.dev/blog/foldkit-joins-effect">
					Foldkit Joins Effect
				</a>{" "}
				announcement. There is an interactive overview built with Effect UI at{" "}
				<a href="https://ui.effect.website/">ui.effect.website</a>.
			</p>
			<TweetEmbed
				label="View the announcement on X"
				tweetId="2125993366089273373"
			/>
			<h2 id="why-were-building-effect-ui">Why we're building Effect UI</h2>
			<p>
				Frontend complexity often comes from the way state, side effects, and
				rendering interact. Logic gets spread across components, event handlers,
				hooks, and subscriptions, and a single user action can trigger a chain
				of updates. When those connections are implicit, it's hard to follow
				what caused a change or test the logic on its own.
			</p>
			<p>
				Effect UI makes that flow explicit and testable. State changes go
				through pure functions, and Components can use Commands to request work
				and handle the results as Messages. State and Messages are typed with
				Schema, a log records every Message, and tests run against in-memory
				services. That makes the code easier to trace, test, and review, for
				humans and the coding agents that increasingly write and refactor it.
			</p>
			<p>
				And if you also use Effect on the server, Effect UI lets your whole
				stack follow one programming model. You get the same schemas, error
				handling, dependency injection, and structured concurrency from database
				to browser.
			</p>
			<h2 id="what-an-effect-ui-component-looks-like">
				What an Effect UI Component looks like
			</h2>
			<p>
				A Component is a self-contained piece of UI. It holds its own state,
				called its <strong>Model</strong>, and declares the{" "}
				<strong>Messages</strong> it handles, such as a button click or a
				finished timer. Here is a small counter with buttons to decrement,
				increment, and reset after a delay:
			</p>
			<CodeBlock>{`import { Command, UiSchema } from "effect/ui"
import { Button } from "effect/ui/kit"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"

const CounterMessage = UiSchema.TaggedEnum({
  ClickedAdd: { amount: Schema.Number },
  ClickedResetAfterDelay: {},
  CompletedDelayReset: {},
})

const DelayReset = Command.make("DelayReset", {}, () =>
  Effect.sleep("1 second").pipe(
    Effect.as(CounterMessage.CompletedDelayReset()),
  ),
)

export const Counter = Html.component({
  name: "Counter",
  model: Schema.Struct({ count: Schema.Number }),
  message: CounterMessage,
}).make({
  init: () => ({ count: 0 }),
  update: {
    ClickedAdd: ($, { amount }) =>
      $.evolve({ count: (count) => count + amount }),
    ClickedResetAfterDelay: ($) => $.run(DelayReset.make()),
    CompletedDelayReset: ($) => $.evolve({ count: 0 }),
  },
  view: (h, model) => {
    const isResetting = h.isRunning(DelayReset)
    return h.div(
      h.output(String(model.count)),
      Button(h, {
        onPress: CounterMessage.ClickedAdd({ amount: -1 }),
      }).children("-1"),
      Button(h, {
        onPress: CounterMessage.ClickedAdd({ amount: 1 }),
      }).children("+1"),
      Button(h, {
        props: { disabled: isResetting },
        onPress: CounterMessage.ClickedResetAfterDelay(),
      }).children(isResetting ? "Resetting..." : "Reset in 1s"),
    )
  },
})`}</CodeBlock>
			<p>
				As in the{" "}
				<a href="https://guide.elm-lang.org/architecture/">Elm Architecture</a>,
				a Component's <code>init</code>, <code>update</code>, and{" "}
				<code>view</code> are pure. Your Model and Messages are Effect{" "}
				<code>Schema</code>s, <code>update</code> takes the current Model and a
				Message and returns the next Model, and <code>view</code> renders that
				Model without running side effects.
			</p>
			<p>
				In the counter above, the delayed reset is represented by a{" "}
				<code>Command</code>. Clicking reset makes <code>update</code> return
				that Command alongside the Model. The Effect runtime runs it, and its
				result comes back into <code>update</code> as another Message.
			</p>
			<p>
				You build an app by composing Components like this into a tree. You can
				write, test, and lazy-load any Component on its own, and if one fails,
				the rest of the app keeps running.
			</p>
			<ComponentTree />
			<h2 id="whats-in-the-box">What's in the box</h2>
			<ul>
				<li>
					<strong>Multiple hosts.</strong> The same Component model drives HTML
					with SSR and hydration for the web, terminal UIs through{" "}
					<a href="https://opentui.com/">OpenTUI</a>, and native iOS, Android,
					and macOS views through React Native's{" "}
					<a href="https://reactnative.dev/architecture/fabric-renderer">
						Fabric renderer
					</a>{" "}
					without React. A Component's logic can be shared across hosts, so only
					the view changes per platform.
				</li>
				<li>
					<strong>Incremental adoption.</strong> Export any Component as a Web
					Component, or mount it into any DOM node, to adopt Effect UI in an
					existing app piece by piece.
				</li>
				<li>
					<strong>Data and routing.</strong> Cached and stream-backed queries
					with debouncing and auto-cancellation, plus routes with Schema-typed
					path and search params.
				</li>
				<li>
					<strong>Headless UI kit.</strong> Dialogs, comboboxes, menus, tabs,
					drawers, calendars, date pickers, time fields, sortable lists, and
					virtualized lists and grids with keyboard navigation, focus
					management, and ARIA handled for you.
				</li>
				<li>
					<strong>Testing harnesses.</strong> Test a Component's updates
					directly, supplying each Command's result instead of running it. Run
					property tests and exhaustive concurrency checks over overlapping
					Commands, or drive full multi-step flows against in-memory{" "}
					<code>Layer</code>s without module mocks or real timers.
				</li>
				<li>
					<strong>DevTools for humans and agents.</strong> An in-page inspector
					that shows every Message, what sent it, and what it changed, with an
					element picker and time travel. A workbench previews Components in
					isolation, and an MCP server lets coding agents read the log and drive
					a running app.
				</li>
			</ul>
			<h2 id="toward-full-stack-effect">Toward full-stack Effect</h2>
			<p>
				Effect has long felt more like a toolkit than an application framework.
				You get strong building blocks for servers, databases, queues, and APIs,
				but wiring them into a product is still up to you.
			</p>
			<p>
				Effect UI starts to change that. Our goal is a full-stack Effect
				framework that brings database access, HTTP and RPC APIs, auth,
				background work, observability, and UI together under one coherent
				programming model. Server rendering and prerendering with a shared{" "}
				<a href="https://effect.website/blog/module-of-the-week/http-api/">
					<code>HttpApi</code>
				</a>{" "}
				already work today.
			</p>
			<h2 id="what-people-are-saying-on-x">What people are saying on X</h2>
			<p>
				Since the public preview went live, developers have been porting apps,
				testing it with coding agents, and sharing what they built:
			</p>
			<div className="ep-responses">
				{[
					"2125935419330367895",
					"2126149655323156897",
					"2126246256104321465",
					"2126066257170489448",
					"2126065786804740435",
					"2126350870313046216",
					"2125987247472173303",
				].map((id, index) => (
					<TweetEmbed
						label={`View community post ${index + 1} on X`}
						key={id}
						tweetId={id}
					/>
				))}
			</div>
			<h2 id="try-it-today">Try it today</h2>
			<p>
				Head to <a href="https://ui.effect.website/">ui.effect.website</a> to
				try the live examples. Click the Effect UI button in the bottom-right
				corner to see every Message and Command as you interact with the page.
			</p>
			<p>
				To use the counter above, install{" "}
				<a href="https://www.npmjs.com/package/effect/v/4.2.0">Effect 4.2</a>:
			</p>
			<CodeBlock filename="Terminal">{`npm install effect@^4.2.0`}</CodeBlock>
			<p>
				The core UI library, HTML renderer, and headless UI kit are all in the{" "}
				<code>effect</code> package. Their APIs are still experimental. If you
				run into a problem, open an issue in{" "}
				<a href="https://github.com/Effect-TS/effect/issues">
					Effect-TS/effect
				</a>
				, or share what you build in the{" "}
				<a href="https://discord.gg/effect-ts">Effect Discord</a>.
			</p>
		</>
	);
}
