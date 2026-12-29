import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";

export function ContactForm({ defaultPartner }: { defaultPartner?: string }) {
	const [submitted, setSubmitted] = useState(false);

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const data = new FormData(e.currentTarget);

		// Send to Formspree or similar — replace with your endpoint
		fetch("https://formspree.io/f/xpwzgkby", {
			method: "POST",
			body: data,
			headers: { Accept: "application/json" },
		}).then((res) => {
			if (res.ok) setSubmitted(true);
		});
	};

	if (submitted) {
		return (
			<div className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] p-8 text-center md:p-12">
				<Icon name="check" className="mb-4 text-4xl text-emerald-400" />
				<h3 className="mb-2 text-xl font-bold text-zinc-900 dark:text-white">
					Request received
				</h3>
				<p className="text-sm text-zinc-600 dark:text-zinc-400">
					We'll review your details and put you in touch with the right
					implementation partner.
				</p>
			</div>
		);
	}

	return (
		<form
			onSubmit={handleSubmit}
			className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-[var(--ef-panel)] p-6 md:p-8"
		>
			<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
				<div>
					<label
						htmlFor="name"
						className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
					>
						Your name
					</label>
					<input
						type="text"
						id="name"
						name="name"
						required
						className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-600 dark:placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600 dark:focus:border-zinc-500"
						placeholder="Jane Doe"
					/>
				</div>
				<div>
					<label
						htmlFor="email"
						className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
					>
						Work email
					</label>
					<input
						type="email"
						id="email"
						name="email"
						required
						className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-600 dark:placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600 dark:focus:border-zinc-500"
						placeholder="jane@company.com"
					/>
				</div>
				<div className="md:col-span-2">
					<label
						htmlFor="company"
						className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
					>
						Company
					</label>
					<input
						type="text"
						id="company"
						name="company"
						required
						className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-600 dark:placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600 dark:focus:border-zinc-500"
						placeholder="Acme Inc."
					/>
				</div>
				<div className="md:col-span-2">
					<label
						htmlFor="message"
						className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
					>
						How can we help?
					</label>
					<textarea
						id="message"
						name="message"
						rows={4}
						required
						className="w-full resize-none rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-600 dark:placeholder-zinc-500 outline-none transition-colors focus:border-zinc-600 dark:focus:border-zinc-500"
						placeholder="Briefly describe your project or training needs — team size, timeline, and what you're looking for..."
					/>
				</div>
			</div>
			<div className="mt-6">
				<Button
					type="submit"
					variant="primary"
					size="md"
					className="cursor-pointer"
				>
					Get in touch
				</Button>
			</div>
		</form>
	);
}
