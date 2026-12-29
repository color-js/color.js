/**
 * @packageDocumentation
 * Defines the class and other types related to creating color spaces.
 * For the builtin color spaces, see the `spaces` module.
 */
import { White } from "./adapt.js";
import { ColorConstructor, Coords, ColorTypes } from "./color.js";
import type FormatClass from "./Format.js";
import type { instance } from "./Format.js";
import type { Matrix3x3 } from "./types.js";
import RGBColorSpace from "./RGBColorSpace.js";

export interface Format {
	/** @default "function" */
	type?: string | undefined;
	/** @default "color" */
	name?: string | undefined;
	id?: string | undefined;
	ids?: string[] | undefined;
	coords?: string[] | undefined;
	space?: ColorSpace | undefined;
	serializeCoords?: ((coords: Coords, precision: number) => [string, string, string]) | undefined;
	/** Whether to adjust the coordinates to fit in the gamut */
	toGamut?: boolean | undefined;
	/** Whether commas should separate arguments for a format */
	commas?: boolean | undefined;
	/** Whether to always have alpha at the end (true), never (false), or auto (undefined) */
	alpha?: boolean | undefined;
	test?: ((str: string) => boolean) | undefined;
	/** Function to parse a string into a color */
	parse?: ((str: string) => ColorConstructor | undefined | null) | undefined;
	/**
	 * Serialize coordinates and an alpha channel into a string.
	 * Must be defined for a format to support serialization
	 */
	serialize?: ((coords: Coords, alpha: number, opts?: Record<string, any>) => string) | undefined;
	[instance]?: FormatClass | undefined;
}

export interface CoordMeta {
	name?: string | undefined;
	type?: string | undefined;
	range?: [number, number] | undefined;
	refRange?: [number, number] | undefined;
}

export interface SpaceOptions {
	/** Id of this space, used in things such as conversions */
	id: string;
	/** The readable name of the space, used in user-facing UI */
	name: string;
	/** The base color space */
	base?: string | ColorSpace | null | undefined;
	/**
	 * Function that converts coords in the base color space to coords in this color space.
	 * Must perform chromatic adaptation if needed
	 */
	fromBase?: ((coords: Coords) => number[]) | undefined;
	/**
	 * Function that converts coords in this color space to coords in the base color space.
	 * Must perform chromatic adaptation if needed
	 */
	toBase?: ((coords: Coords) => number[]) | undefined;
	/**
	 * Object mapping coord ids to coord metadata
	 * @see {@link CoordMeta}
	 */
	coords?: Record<string, CoordMeta> | undefined;
	white?: string | White | undefined;
	/** The ID used by CSS, such as `display-p3` or `--cam16-jmh` */
	cssId?: string | undefined;
	referred?: string | undefined;
	/**
	 * Details about string formats to parse from / serialize to
	 * @see {@link Format}
	 */
	formats?: Record<string, Format> | undefined;
	gamutSpace?: "self" | string | ColorSpace | null | undefined;
	/**
	 * Matrices relevant to this color space, keyed by a descriptive name.
	 * Exposed on the resulting space as {@link ColorSpace.M} so that consumer
	 * code can reuse them instead of duplicating the data.
	 */
	M?: Record<string, Matrix3x3> | undefined;
	/**
	 * Spaces to try if not natively supported, if different from base chain.
	 */
	displaySpaces?: (string | ColorSpace)[] | undefined;
	aliases?: string[] | undefined;
	ε?: number | undefined;
	rgbGamut?: RGBColorSpace | undefined;
	linearGamut?: RGBColorSpace | undefined;
}

export type Ref =
	| string
	| [string | ColorSpace, string]
	| { space: string | ColorSpace; coordId: string };

/** Class for color spaces. Each color space corresponds to a `ColorSpace` instance */
export default class ColorSpace {
	constructor (options: SpaceOptions);

	static DEFAULT_FORMAT: { type: "functions"; name: "color" };

	/**
	 * @throws {TypeError} If no matching color space is found
	 */
	static get (space: ColorSpace | string, ...alternatives: (ColorSpace | string)[]): ColorSpace;

	/**
	 * @throws {TypeError} If no space or an unknown space is provided
	 */
	static resolveCoord (
		ref: Ref,
		workingSpace?: string | ColorSpace,
	): CoordMeta & {
		id: string;
		index: number;
		space: ColorSpace;
	};

	/**
	 * @throws {TypeError} If a space with the provided id already exists
	 */
	static register (space: ColorSpace): ColorSpace;
	static register (id: string, space: ColorSpace): ColorSpace;

	static registry: Record<string, ColorSpace>;

	static get all (): ColorSpace[];

	static findFormat (filters: object | string, spaces?: ColorSpace[]): FormatClass | null;

	/** The ID used by CSS, such as `display-p3` or `--cam16-jmh` */
	get cssId (): string;
	/** The id of this space's hue coordinate, or `null` if the space is not polar */
	get hueId (): string | null;
	/** The index of this space's hue coordinate, or -1 if the space is not polar */
	get hueIndex (): number;
	get isPolar (): boolean;
	get isUnbounded (): boolean;

	name: string;
	id: string;
	aliases?: string[] | undefined;
	base: ColorSpace | null;
	/** This space's ancestors, ordered closest first (immediate base → root), excluding this space */
	bases: ColorSpace[];
	/** This space and its ancestors, ordered from the root to this space */
	readonly path: ColorSpace[];
	/** Spaces to try when serializing for display and this space is not natively supported */
	displaySpaces?: ColorSpace[] | undefined;
	coords: Record<string, CoordMeta>;
	fromBase?(coords: Coords): Coords;
	toBase?(coords: Coords): Coords;
	formats: Record<string, Format>;
	/** Matrices relevant to this color space, keyed by a descriptive name */
	M: Record<string, Matrix3x3>;
	referred?: string | undefined;
	white: White;
	gamutSpace: ColorSpace;
	rgbGamut?: RGBColorSpace | undefined;
	linearGamut?: RGBColorSpace | undefined;

	from (color: ColorTypes): Coords;
	from (space: string | ColorSpace, coords: Coords): Coords;

	getFormat (format?: string | Format | FormatClass): FormatClass | null | undefined;

	getMinCoords (): Coords;

	inGamut (coords: Coords, options?: { epsilon?: number }): boolean;

	to (color: ColorTypes): Coords;
	to (space: string | ColorSpace, coords: Coords): Coords;

	toString (): string;

	equals (space: string | ColorSpace): boolean;
}
