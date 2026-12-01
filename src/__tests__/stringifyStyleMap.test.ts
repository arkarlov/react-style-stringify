import { describe, expect, it } from "vitest";

import { stringifyStyleMap } from "../stringify-react-styles";

describe("stringifyStyleMap", () => {
  const cssProperties = { color: "teal" };

  it("returns empty string for empty object input", () => {
    expect(stringifyStyleMap({})).toBe("");
  });

  it("throws error for string input", () => {
    //@ts-ignore
    expect(() => stringifyStyleMap("")).toThrow(
      "[stringifyStyleMap]: Expected 'styleMap' to be a non-null object, but received  (type:string).",
    );
  });

  it("throws error for 'null' input", () => {
    //@ts-ignore
    expect(() => stringifyStyleMap(null)).toThrow(
      "[stringifyStyleMap]: Expected 'styleMap' to be a non-null object, but received null (type:object).",
    );
  });

  it("injects the '!important' statement for each style property", () => {
    const expected =
      "#root{color:teal!important;}.footer{color:teal!important;}";
    const actual = stringifyStyleMap(
      {
        "#root": cssProperties,
        ".footer": cssProperties,
      },
      true,
    );

    expect(actual).toBe(expected);
  });

  it("does not inject '!important' when the flag is false", () => {
    expect(stringifyStyleMap({ "#root": cssProperties }, false)).toBe(
      "#root{color:teal;}",
    );
  });

  it("passes the options object through", () => {
    expect(
      stringifyStyleMap(
        {
          ".class-1": { paddingBlock: 20 },
          ".class-2": { top: 100 },
        },
        { important: true, unit: { paddingBlock: "vh" } },
      ),
    ).toBe(
      ".class-1{padding-block:20vh!important;}.class-2{top:100px!important;}",
    );
  });
});
