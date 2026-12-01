import { describe, expect, it } from "vitest";
import { applyCssUnits } from "../helpers";
import { type CSSUnitMap } from "../types";

describe("applyCssUnits", () => {
  it("returns string values as-is (trimmed)", () => {
    expect(applyCssUnits("fontSize", "2em")).toBe("2em");
    expect(applyCssUnits("color", "red")).toBe("red");
    expect(applyCssUnits("color", "  red ")).toBe("red");
    expect(applyCssUnits("color", "  10px ")).toBe("10px");
  });

  it('returns "0" as-is (without unit)', () => {
    expect(applyCssUnits("marginTop", 0)).toBe("0");
  });

  it('returns "0" without unit even when a unit is provided', () => {
    expect(applyCssUnits("marginTop", 0, "rem")).toBe("0");
    expect(applyCssUnits("marginTop", 0, { marginTop: "%" })).toBe("0");
  });

  it("applies default px unit to numeric values", () => {
    expect(applyCssUnits("marginTop", 10)).toBe("10px");
  });

  it("applies units to negative numeric values", () => {
    expect(applyCssUnits("marginTop", -10)).toBe("-10px");
    expect(applyCssUnits("marginTop", -1.5, "rem")).toBe("-1.5rem");
  });

  it("keeps negative values unitless for unitless properties", () => {
    expect(applyCssUnits("zIndex", -1)).toBe("-1");
    expect(applyCssUnits("order", -2)).toBe("-2");
  });

  it('treats -0 as "0" (without unit)', () => {
    expect(applyCssUnits("marginTop", -0)).toBe("0");
  });

  it("dosen't apply unit to numeric string values", () => {
    expect(applyCssUnits("marginTop", "10")).toBe("10");
  });

  it("uses custom unit string when provided", () => {
    expect(applyCssUnits("fontSize", 1.5, "em")).toBe("1.5em");
  });

  it("uses unit map when provided", () => {
    const unitMap: CSSUnitMap = {
      fontSize: "rem",
      marginTop: "%",
    };
    expect(applyCssUnits("fontSize", 2, unitMap)).toBe("2rem");
    expect(applyCssUnits("marginTop", 5, unitMap)).toBe("5%");
  });

  it("falls back to default px if unit not found in map", () => {
    expect(applyCssUnits("paddingLeft", 8, {})).toBe("8px");
  });

  it("omits unit for unitless properties", () => {
    expect(applyCssUnits("lineHeight", 1.2)).toBe("1.2");
    expect(applyCssUnits("zIndex", 2)).toBe("2");
    expect(applyCssUnits("flex", 1)).toBe("1");
    expect(applyCssUnits("gridArea", 2)).toBe("2");
    expect(applyCssUnits("lineClamp", 3)).toBe("3");
    expect(applyCssUnits("WebkitFlex", 1)).toBe("1");
    expect(applyCssUnits("msFlexGrow", 1)).toBe("1");
  });

  it("ignores the unit option for unitless properties", () => {
    expect(applyCssUnits("lineHeight", 2, "rem")).toBe("2");
    expect(applyCssUnits("zIndex", 2, { zIndex: "rem" })).toBe("2");
  });

  it("never applies units to CSS custom properties", () => {
    expect(applyCssUnits("--custom-property", 2)).toBe("2");
    expect(applyCssUnits("--custom-property", 2, "rem")).toBe("2");
  });

  it("throws if value is not string or number", () => {
    // @ts-expect-error - testing invalid input
    expect(() => applyCssUnits("fontSize", null)).toThrow(
      "Invalid input: value of 'cssProperties' must be string or number.",
    );
    // @ts-expect-error - testing invalid input
    expect(() => applyCssUnits("fontSize", {})).toThrow(
      "Invalid input: value of 'cssProperties' must be string or number.",
    );
  });
});
