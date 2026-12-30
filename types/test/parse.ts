import parse, { parseArgument, parseFunction } from "colorjs.io/src/parse";

// @ts-expect-error
parse();

parse("foo"); // $ExpectType ColorConstructor

parseArgument("none").value; // $ExpectType string | number | null
parseArgument("none").meta.type; // $ExpectType string | undefined

const parsed = parseFunction("rgb(10% none 30)");
if (parsed) {
	parsed.args; // $ExpectType (string | number | null)[]
}
