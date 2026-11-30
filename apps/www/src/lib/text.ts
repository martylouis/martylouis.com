const PARAGRAPH_BREAK = /\n\s*\n/;
const LINE_BREAK = /\r?\n/;
const WHITESPACE = /\s+/;

/** Splits plain text into paragraphs at blank lines, dropping empty ones. */
export function toParagraphs(text: string | null | undefined): string[] {
	return (text ?? "")
		.split(PARAGRAPH_BREAK)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
}

/** Splits plain text into one item per line, dropping empty ones. */
export function toLines(text: string | null | undefined): string[] {
	return (text ?? "")
		.split(LINE_BREAK)
		.map((line) => line.trim())
		.filter(Boolean);
}

/** "Dana Whitfield" becomes "DW". Used where a person has no photo. */
export function getInitials(name: string): string {
	const letters = name
		.trim()
		.split(WHITESPACE)
		.map((word) => [...word][0] ?? "");
	const ends = letters.length > 1 ? [letters[0], letters.at(-1)] : letters;
	return ends.join("").toUpperCase();
}

export function formatDate(date: Date | null | undefined, lang: string): string {
	if (!date) return "";
	return new Intl.DateTimeFormat(lang, { year: "numeric", month: "long", day: "numeric" }).format(
		date,
	);
}
