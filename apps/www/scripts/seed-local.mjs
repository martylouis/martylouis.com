/**
 * Sets up the local database so the site can be developed and tested without
 * clicking through the setup wizard:
 *
 *   1. starts the dev server (unless one is already answering on the port),
 *   2. applies seed/seed.json with its sample content through EmDash's
 *      dev-only setup bypass, which also creates a "Dev Admin" user,
 *   3. creates the "contact" form the Contact page embeds,
 *   4. stops the dev server it started.
 *
 * Local data lives in this app's .wrangler folder. Delete that folder to start again.
 * None of this exists in production: the bypass route only works under `astro dev`.
 */
import { spawn, spawnSync } from "node:child_process";

import { site } from "../site.config.ts";

const port = String(site.port);
const base = `http://localhost:${port}`;

const contactForm = {
	name: "Contact",
	slug: "contact",
	pages: [
		{
			fields: [
				{
					id: "name",
					type: "text",
					label: "Your name",
					name: "name",
					required: true,
					width: "half",
				},
				{
					id: "email",
					type: "email",
					label: "Email address",
					name: "email",
					required: true,
					width: "half",
				},
				{
					id: "phone",
					type: "tel",
					label: "Phone number",
					name: "phone",
					required: false,
					helpText: "Optional. Only used to reply to this message.",
				},
				{
					id: "message",
					type: "textarea",
					label: "How can we help?",
					name: "message",
					required: true,
				},
			],
		},
	],
	settings: {
		confirmationMessage:
			"Thanks, your message has been sent. We will reply within one working day.",
		submitLabel: "Send message",
		// Switch to "turnstile" in the admin once the Turnstile keys are saved under Forms settings.
		spamProtection: "honeypot",
	},
};

async function isUp() {
	try {
		const response = await fetch(`${base}/_emdash/api/setup/status`, {
			signal: AbortSignal.timeout(5000),
		});
		return response.status < 500;
	} catch {
		return false;
	}
}

async function waitUntilUp(timeoutMs = 120_000) {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		if (await isUp()) return;
		await new Promise((resolve) => setTimeout(resolve, 1000));
	}
	throw new Error(`Dev server did not answer on ${base} within ${timeoutMs / 1000}s`);
}

async function api(path, init = {}) {
	const response = await fetch(`${base}${path}`, { ...init, signal: AbortSignal.timeout(180_000) });
	const text = await response.text();
	let body;
	try {
		body = JSON.parse(text);
	} catch {
		body = text.slice(0, 300);
	}
	return { status: response.status, body };
}

let started;
if (!(await isUp())) {
	console.log(`Starting the dev server on port ${port}...`);
	started = spawn("astro", ["dev", "--port", port], { stdio: "ignore" });
	await waitUntilUp();
}

try {
	const setup = await api("/_emdash/api/setup/dev-bypass?token=1", { method: "POST" });
	const token = setup.body?.data?.token;
	if (setup.status !== 200 || !token) {
		throw new Error(`Setup bypass failed (${setup.status}): ${JSON.stringify(setup.body)}`);
	}
	console.log("Seed applied and Dev Admin user ready.");

	const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
	const formsPath = "/_emdash/api/plugins/emdash-forms";
	const list = await api(`${formsPath}/forms/list`, { method: "POST", headers, body: "{}" });
	const existing = JSON.stringify(list.body).includes('"slug":"contact"');
	if (existing) {
		console.log('The "contact" form already exists.');
	} else {
		const created = await api(`${formsPath}/forms/create`, {
			method: "POST",
			headers,
			body: JSON.stringify(contactForm),
		});
		if (created.status >= 300) {
			throw new Error(
				`Could not create the contact form (${created.status}): ${JSON.stringify(created.body)}`,
			);
		}
		console.log('Created the "contact" form.');
	}

	const home = await api("/");
	if (home.status !== 200) throw new Error(`Home page returned ${home.status} after seeding`);
	console.log("Local site is seeded.");
} finally {
	if (started) {
		spawnSync("astro", ["dev", "stop"], { stdio: "ignore" });
		started.kill();
	}
}
