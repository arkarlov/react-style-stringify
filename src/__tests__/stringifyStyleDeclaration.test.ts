import { describe, it, expect } from "vitest";

import { stringifyStyleDeclaration } from "../stringifyStyleDeclaration";

describe("stringifyStyleDeclaration", () => {
  it("converts a basic style declaration to a CSS string", () => {
    expect(
      stringifyStyleDeclaration({
        display: "flex",
        fontSize: 16,
      }),
    ).toBe("display:flex;font-size:16px;");
  });

  it("applies !important when the flag is set", () => {
    expect(
      stringifyStyleDeclaration(
        { color: "red", marginTop: 8 },
        { important: true },
      ),
    ).toBe("color:red!important;margin-top:8px!important;");
  });

  it("does not apply !important when the flag is false", () => {
    expect(
      stringifyStyleDeclaration(
        { color: "red", marginTop: 8 },
        { important: false },
      ),
    ).toBe("color:red;margin-top:8px;");
  });

  it("uses a global unit string when specified", () => {
    expect(stringifyStyleDeclaration({ padding: 10 }, { unit: "rem" })).toBe(
      "padding:10rem;",
    );
  });

  it("uses per-property unit map when provided (with 'px' fallback)", () => {
    expect(
      stringifyStyleDeclaration(
        { fontSize: 2, marginLeft: 5, marginBottom: 10 },
        { unit: { fontSize: "em", marginLeft: "%" } },
      ),
    ).toBe("font-size:2em;margin-left:5%;margin-bottom:10px;");
  });

  it("omits units for unitless properties", () => {
    expect(stringifyStyleDeclaration({ lineHeight: 1.5 })).toBe(
      "line-height:1.5;",
    );
  });

  it("filters out invalid property values (e.g., null, undefined, booleans)", () => {
    expect(
      stringifyStyleDeclaration({
        margin: { top: 10 },
        fontSize: 14,
        color: undefined,
        background: null,
        display: false,
        position: true,
      }),
    ).toBe("font-size:14px;");
  });

  it("skips empty and whitespace-only string values", () => {
    expect(
      stringifyStyleDeclaration({ fontSize: "", margin: "   ", color: "red" }),
    ).toBe("color:red;");
  });

  it("skips non-finite numeric values (NaN, Infinity)", () => {
    expect(
      stringifyStyleDeclaration({
        margin: NaN,
        padding: Infinity,
        top: -Infinity,
        lineHeight: NaN,
        "--gap": Infinity,
        color: "red",
      }),
    ).toBe("color:red;");
  });

  it("keeps negative finite numbers", () => {
    expect(
      stringifyStyleDeclaration({ marginTop: -10, zIndex: -1, "--offset": -5 }),
    ).toBe("margin-top:-10px;z-index:-1;--offset:-5;");
  });

  it("handles custom properties (CSS variables) correctly", () => {
    expect(
      stringifyStyleDeclaration(
        {
          "--var-cebab": "blue",
          "--varCamel": "12",
          "--VarPascal": 2,
          fontSize: 12,
        },
        { unit: "rem" },
      ),
    ).toBe("--var-cebab:blue;--varCamel:12;--VarPascal:2;font-size:12rem;");
  });

  it("throws an error if styleDeclaration is not an object", () => {
    // @ts-expect-error - invalid input
    expect(() => stringifyStyleDeclaration(null)).toThrow(
      "[stringifyStyleDeclaration]: Expected 'styleDeclaration' to be a non-null object, but received null (type:object).",
    );
    // @ts-expect-error - invalid input
    expect(() => stringifyStyleDeclaration(123)).toThrow(
      "[stringifyStyleDeclaration]: Expected 'styleDeclaration' to be a non-null object, but received 123 (type:number).",
    );
  });

  it("returns an empty string for an empty object", () => {
    expect(stringifyStyleDeclaration({})).toBe("");
  });
});
