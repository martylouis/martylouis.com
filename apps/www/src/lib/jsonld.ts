/**
 * Extra structured data on top of what EmDash emits (WebSite on ordinary
 * pages, BlogPosting on articles). Values are serialised by <JsonLd>, which
 * escapes them safely, so builders here only return plain objects.
 */
export type JsonLdNode = Record<string, unknown>;

export function breadcrumbList(items: Array<{ label: string; url: string }>): JsonLdNode | null {
	if (items.length < 2) return null;
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.label,
			item: item.url,
		})),
	};
}

export function organization(input: {
	name: string;
	url: string;
	logo?: string | null;
	sameAs?: string[];
}): JsonLdNode {
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: input.name,
		url: input.url,
		...(input.logo ? { logo: input.logo } : {}),
		...(input.sameAs && input.sameAs.length > 0 ? { sameAs: input.sameAs } : {}),
	};
}

export function faqPage(items: Array<{ question: string; answer: string }>): JsonLdNode | null {
	if (items.length === 0) return null;
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		})),
	};
}

export function service(input: {
	name: string;
	description?: string | null;
	url: string;
	providerName: string;
}): JsonLdNode {
	return {
		"@context": "https://schema.org",
		"@type": "Service",
		name: input.name,
		...(input.description ? { description: input.description } : {}),
		url: input.url,
		provider: { "@type": "Organization", name: input.providerName },
	};
}
