/**
 * Serves the production build for the Playwright checks and stays in the
 * foreground until it is killed.
 *
 * `astro preview` detaches into the background when it thinks an agent or CI
 * shell is driving it, which makes a test runner believe the server died.
 * This wrapper handles both behaviours and always cleans up after itself.
 */
import { spawn, spawnSync } from "node:child_process";

import { site } from "../site.config.ts";

const port = String(site.port);
// A server left over from an earlier run would keep serving its old build.
spawnSync("astro", ["preview", "stop"], { stdio: "ignore" });

const child = spawn("astro", ["preview", "--port", port], { stdio: "inherit" });

let stopping = false;
function stop() {
	if (stopping) return;
	stopping = true;
	spawnSync("astro", ["preview", "stop"], { stdio: "ignore" });
	child.kill();
	process.exit(0);
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
child.on("exit", (code) => {
	// Exit code 0 means the server moved to the background and is still serving.
	if (code !== 0 && !stopping) process.exit(code ?? 1);
});

setInterval(() => {}, 60_000);
