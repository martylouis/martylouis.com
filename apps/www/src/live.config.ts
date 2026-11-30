/**
 * EmDash live content collections. Boilerplate: every content type is served
 * through this one loader and queried with getEmDashCollection / getEmDashEntry.
 */
import { defineLiveCollection } from "astro:content";
import { emdashLoader } from "emdash/runtime";

export const collections = {
	_emdash: defineLiveCollection({ loader: emdashLoader() }),
};
