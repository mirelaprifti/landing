import * as Schema from "effect/Schema";

// One decoder on both sides of the request boundary.
export const Invite = Schema.Struct({
	email: Schema.Trim.pipe(
		Schema.maxLength(254),
		Schema.pattern(/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/),
	),
	scenario: Schema.Literal("outage", "full", "normal"),
});
export type Invite = typeof Invite.Type;
export const decodeInvite = Schema.decodeUnknownEither(Invite);

export type Step = "Invite" | "Permissions" | "Seats" | "Email";
export type Timing = {
	name: Step;
	start: number;
	end?: number;
	failed?: boolean;
};

export type Frame = {
	spans: Timing[];
	mailer?: string;
	retryMs?: number;
	mailError?: "MailUnavailable";
	outcome?: "Sent" | "WorkspaceFull" | "MailUnavailable";
};
