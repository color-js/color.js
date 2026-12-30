/// <reference lib="dom" />
/**
 * @packageDocumentation
 * Defines and re-exports many types for use throughout the library.
 */

// muliply-matricies.js
export type Matrix3x3 = [
	[number, number, number],
	[number, number, number],
	[number, number, number],
];
export type Vector3 = [number, number, number];

// contrast/
export type * from "./contrast/index.js";

// deltaE/
import type { Methods } from "./deltaE/index.js";
export type * from "./deltaE/index.js";

// adapt.js
export type White = [number, number, number];

// CATs.js
export interface CAT {
	id: string;
	toCone_M: number[][];
	fromCone_M: number[][];
}

// color.js
// Since color.js is one of the few files to have a `.d.ts` (due to its complexity),
// its types are defined in that file and just re-exported here
import type { Coords, PlainColorObject } from "./color.js";
export type * from "./color.js";

// display.js
export type Display = string & { color: PlainColorObject };

export interface DisplayOptions extends SerializeOptions {
	/** Color space to convert to if the color is not natively supported */
	space?: string | ColorSpace | undefined;
	/**
	 * Function used to test whether a serialization is supported, defaulting to `CSS.supports`.
	 * If absent (e.g. in Node), the color's own serialization is returned without a fallback.
	 */
	supports?: ((property: string, value: string) => boolean) | undefined;
}

// interpolation.js
/**
 * A function that maps a number to an interpolated color.
 * The function API returns plain color objects, while the methods on `Color` return `Color` instances.
 * `rangeArgs.colors` always contains plain color objects.
 */
export type Range<C extends PlainColorObject = PlainColorObject> = ((percentage: number) => C) & {
	rangeArgs: { colors: [PlainColorObject, PlainColorObject]; options: Record<string, any> };
};

export interface RangeOptions {
	/**
	 * The interpolation space.
	 * Colors do not need to be in this space; they will be converted for interpolation
	 * @see {@link <https://colorjs.io/docs/interpolation#ranges>}
	 */
	space?: string | ColorSpace | undefined;
	outputSpace?: string | ColorSpace | undefined;
	/**
	 * Used to customize the progression and make in nonlinear
	 * @example
	 * let r = new Color("lch(50 50 0)").range("lch(90 50 20)");
	 * Color.range(r, { progression: p => p ** 3 });
	 */
	progression?: ((percentage: number) => number) | undefined;
	premultiplied?: boolean | undefined;
	/**
	 * Inspired by the
	 * {@link https://drafts.csswg.org/css-color-5/#hue-adjuster hue-adjuster in CSS Color 5}.
	 */
	hue?: "longer" | "shorter" | "increasing" | "decreasing" | "raw" | undefined;
}

export type MixOptions = RangeOptions;

export interface StepsOptions extends RangeOptions {
	/** max deltaE between consecutive steps */
	maxDeltaE?: number | undefined;
	/** @see {@link Methods} */
	deltaEMethod?: Methods | undefined;
	/** The minimum number of steps */
	steps?: number | undefined;
	/** The maximum number of steps */
	maxSteps?: number | undefined;
}

// parse.js
/** Metadata for a parsed argument */
export interface ArgumentMeta {
	/** The raw argument string */
	raw: string;
	/** The type of the argument, e.g. "<number>", "<angle>", "<percentage>". Absent for `none` */
	type?: string | undefined;
	/** The unit of the argument, if present e.g. "%", "deg" */
	unit?: string | undefined;
	/** The number value of the argument, for arguments that have a unit */
	unitless?: number | undefined;
}

import FormatClass from "./Format.js";

/** Metadata stored on Color objects */
export interface ParseMeta {
	format?: FormatClass | undefined;
	formatId?: string;
	types?: (string | undefined)[];
	commas?: boolean;
	alphaType?: "<number>" | "<percentage>" | undefined;
}

export interface ParseOptions {
	/** Object to hold information about the parsing (format, types, etc.) */
	meta?: ParseMeta | undefined;
	/** Alias for {@link meta} */
	parseMeta?: ParseOptions["meta"];
}

export interface ParseFunctionReturn {
	name: string;
	/** Parsed arguments: numbers, `null` for `none`, or strings for identifiers */
	args: (string | number | null)[];
	argMeta: ArgumentMeta[];
	lastAlpha: boolean;
	rawName: string;
	rawArgs: string;
	commas: boolean;
}

// rgbspace.js
export interface RGBOptions extends SpaceOptions {
	toXYZ_M?: Matrix3x3 | undefined;
	fromXYZ_M?: Matrix3x3 | undefined;
}

// serialize.js
export interface SerializeOptions {
	/** Significant digits */
	precision?: number | undefined;
	/**
	 * Output format id.
	 * Defaults to the parsed format if available (and can serialize),
	 * or the color space default otherwise
	 * @default "default"
	 */
	format?: string | Format | undefined;
	/**
	 * Whether or not to collapse colors to three- or four-digit hex when possible
	 * @default true
	 */
	collapse?: boolean | undefined;
	/**
	 * Adjust coordinates to fit in gamut first
	 * @default true
	 */
	inGamut?: boolean | undefined;
	/** Coordinate format to override the default */
	coords?: (string | undefined)[];
	/** Alpha format */
	alpha?:
		| "<number>"
		| "<percentage>"
		| boolean
		| {
				type?: "<number>" | "<percentage>" | undefined;
				include?: boolean | undefined;
		  }
		| undefined;
	/**
	 * Force commas as a separator
	 * @default false
	 */
	commas?: boolean | undefined;
}

// space.js
import type ColorSpace from "./ColorSpace.js";
import type { Format, Ref, SpaceOptions } from "./ColorSpace.js";
export type { ColorSpace };
export type * from "./ColorSpace.js";

// toGamut.js
export interface ToGamutOptions {
	/**
	 * How to force into gamut.
	 *
	 * If `"clip"`, coordinates are just clipped to their reference range.\
	 * If `"css"`, coordinates are reduced according to the CSS 4 Gamut Mapping Algorithm.\
	 * If `"raytrace"`, coordinates are reduced according to the CSS Ray Trace Gamut Mapping Algorithm.\
	 * If in the form `[colorSpaceId].[coordName]`, that coordinate is reduced
	 * until the color is in gamut. Please note that this may produce nonsensical
	 * results for certain coordinates (e.g. hue) or infinite loops
	 * if reducing the coordinate never brings the color in gamut
	 * @default "css"
	 */
	method?: "css" | "clip" | "raytrace" | (string & {}) | undefined;
	/** The color whose space is being mapped to. Defaults to the current space */
	space?: string | ColorSpace | undefined;
	deltaEMethod?: Methods | "" | undefined;
	/** The "just noticeable difference" to target */
	jnd?: number | undefined;
	/**
	 * Used to configure SDR black and clamping.
	 * `channel` indicates the `space.channel` to use for determining when to clamp.
	 * `min` indicates the lower limit for black clamping and `max` indicates the upper
	 * limit for white clamping
	 */
	blackWhiteClamp?: { channel: Ref; min: number; max: number } | undefined;
}

export type OKCoeff = [
	[
		// Red
		[number, number], // Limit
		[number, number, number, number, number], // `Kn` coefficients
	],
	[
		// Green
		[number, number], // Limit
		[number, number, number, number, number], // `Kn` coefficients
	],
	[
		// Blue
		[number, number], // Limit
		[number, number, number, number, number], // `Kn` coefficients
	],
];

export interface DeltasReturn {
	space: ColorSpace;
	coords: [number, number, number];
	alpha: number;
}

// tryColor.js
export interface TryColorOptions extends ParseOptions {
	/**
	 * CSS property to use for DOM resolution
	 * Defaults to `"background-color"`.
	 * Why not use `color` as the default? Because then `currentColor` would resolve to the parent color.
	 **/
	cssProperty?: string;
	/** DOM element to use for CSS resolution */
	element?: Element;
	/** Object to hold error metadata if resolution fails */
	errorMeta?: Record<any, any>;
}

// cam16.js
export type LightnessOrBrightness = { J: number; Q?: never } | { J?: never; Q: number };
export type ChromaOrColorfulnessOrSaturation =
	| { C: number; M?: never; s?: never }
	| { C?: never; M: number; s?: never }
	| { C?: never; M?: never; s: number };
export type HueOrHueQuadrature = { h: number; H?: never } | { h?: never; H: number };
export type Cam16Input = LightnessOrBrightness &
	ChromaOrColorfulnessOrSaturation &
	HueOrHueQuadrature;

export interface Cam16Object {
	J: number;
	C: number;
	h: number;
	s: number;
	Q: number;
	M: number;
	H: number;
}

export interface Cam16Environment {
	discounting: boolean;
	refWhite: [number, number, number];
	surround: "dark" | "dim" | "average";
	la: number;
	yb: number;
	c: number;
	nc: number;
	fl: number;
	flRoot: number;
	n: number;
	z: number;
	nbb: number;
	ncb: number;
	dRgb: [number, number, number];
	dRgbInv: [number, number, number];
	aW: number;
}
