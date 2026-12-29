/** @import { ColorSpace } from "./types.js" */

/**
 * @typedef {object} Defaults
 * @property {string} gamut_mapping Default gamut mapping method
 * @property {number} precision Default number of significant digits when serializing
 * @property {string} deltaE Default deltaE method
 * @property {boolean} verbose Whether to print warnings
 * @property {(msg: any) => void} warn
 * @property {string | ColorSpace | undefined} [display_space]
 * Fallback space for `display()`. Set when `display.js` is loaded
 * @property {string | undefined} [interpolationSpace]
 * Id of the default interpolation space. Set when `interpolation.js` is loaded
 */

/**
 * Global defaults one may want to configure
 * @type {Defaults}
 */
const defaults = {
	gamut_mapping: "css",
	precision: 5,
	deltaE: "76", // Default deltaE method
	verbose: globalThis?.process?.env?.NODE_ENV?.toLowerCase() !== "test",
	warn: function warn (msg) {
		if (this.verbose) {
			globalThis?.console?.warn?.(msg);
		}
	},
};

export default defaults;
