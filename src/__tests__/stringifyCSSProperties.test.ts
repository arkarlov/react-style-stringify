import { describe, it, expect } from "vitest";

import { stringifyCSSProperties } from "../stringify-react-styles";

describe("stringifyCSSProperties", () => {
  it("returns empty string for empty object input", () => {
    expect(stringifyCSSProperties({})).toBe("");
  });

  it("throws error for string input", () => {
    //@ts-ignore
    expect(() => stringifyCSSProperties("")).toThrow(
      "[stringifyCSSProperties]: Expected 'cssProperties' to be a non-null object, but received  (type:string).",
    );
  });

  it("throws error for 'null' input", () => {
    //@ts-ignore
    expect(() => stringifyCSSProperties(null)).toThrow(
      "[stringifyCSSProperties]: Expected 'cssProperties' to be a non-null object, but received null (type:object).",
    );
  });

  it("injects the '!important' statement for each style property", () => {
    const expected =
      "color:teal!important;margin:20rem!important;padding:5px 10px!important;";
    const actual = stringifyCSSProperties(
      {
        color: "teal",
        margin: "20rem",
        padding: "5px 10px",
      },
      true,
    );

    expect(actual).toBe(expected);
  });

  it("does not inject '!important' when the flag is false", () => {
    expect(stringifyCSSProperties({ color: "teal" }, false)).toBe(
      "color:teal;",
    );
  });

  it("passes the options object through", () => {
    expect(
      stringifyCSSProperties(
        { paddingBlock: 20, top: 100 },
        { important: true, unit: { paddingBlock: "vh" } },
      ),
    ).toBe("padding-block:20vh!important;top:100px!important;");
  });

  it("matches React output for custom properties, ms prefix, unitless props and empty values", () => {
    expect(
      stringifyCSSProperties({
        // @ts-expect-error CSS custom properties are not included in the standard CSSProperties typings.
        "--custom-property": "red",
        "--scale": 2,
        msTransform: "none",
        WebkitFlex: 1,
        gridArea: 2,
        lineClamp: 3,
        fontSize: "",
      }),
    ).toBe(
      "--custom-property:red;--scale:2;-ms-transform:none;-webkit-flex:1;grid-area:2;line-clamp:3;",
    );
  });
});
