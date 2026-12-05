import base from "@repo/config/oxfmt";

// _legacy holds the old site as a reference during the port. Remove this when the folder goes.
export default { ...base, ignorePatterns: [...base.ignorePatterns, "_legacy/**"] };
