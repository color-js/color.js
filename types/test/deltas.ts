import Color from "colorjs.io/src/color";
import deltas from "colorjs.io/src/deltas";
import sRGB from "colorjs.io/src/spaces/srgb";

const c1 = new Color("red");
const c2 = new Color("blue");

// @ts-expect-error
deltas();
// @ts-expect-error
deltas(c1);

deltas(c1, c2); // $ExpectType DeltasReturn
deltas("red", "blue", { space: "oklch", hue: "longer" }); // $ExpectType DeltasReturn
deltas("red", "blue", { space: sRGB }); // $ExpectType DeltasReturn

// @ts-expect-error
c1.deltas();
// @ts-expect-error
c1.deltas(c2, { hue: "abcdef" });

c1.deltas(c2); // $ExpectType DeltasReturn
c1.deltas("blue", { space: "oklch", hue: "longer" }); // $ExpectType DeltasReturn

// @ts-expect-error
Color.deltas("red");

Color.deltas("red", c2); // $ExpectType DeltasReturn
Color.deltas("red", "blue", { space: "oklch" }); // $ExpectType DeltasReturn
