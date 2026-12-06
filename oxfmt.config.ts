import base from "@repo/config/oxfmt";

// _legacy holds the old site as a reference during the port. Remove this when the folder goes.
// .agents and skills-lock.json are installed skills. Formatting them would change the lock hashes.
export default {
	...base,
	ignorePatterns: [...base.ignorePatterns, "_legacy/**", ".agents/**", "skills-lock.json"],
};
