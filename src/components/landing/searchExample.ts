// The initial preview and the two local services search the same sample data.
export const query = "auth";
const documents = [
	"Authentication",
	"OAuth setup",
	"Authorizing requests",
	"Tracing",
];
const files = ["auth.ts", "auth.test.ts", "client.ts"];

const lookup = (items: string[], term: string) =>
	items.filter((item) => item.toLowerCase().includes(term));

export const findDocs = (term: string) => lookup(documents, term);
export const findCode = (term: string) => lookup(files, term);
