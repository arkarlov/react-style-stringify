import { describe, it, expect } from "vitest";
import { resolvePropertyName } from "../helpers";

describe("resolvePropertyName", () => {
  it("returns the property name as-is for custom properties", () => {
    expect(resolvePropertyName("--my-custom-property")).toBe(
      "--my-custom-property",
    );
    expect(resolvePropertyName("--MyVar")).toBe("--MyVar");
  });

  it("converts camelCase property names to kebab-case", () => {
    expect(resolvePropertyName("backgroundColor")).toBe("background-color");
    expect(resolvePropertyName("borderTopLeftRadius")).toBe(
      "border-top-left-radius",
    );
    expect(resolvePropertyName("WebkitBorderBeforeWidth")).toBe(
      "-webkit-border-before-width",
    );
  });

  it("returns the property name as-is for already kebab-case properties", () => {
    expect(resolvePropertyName("margin-top")).toBe("margin-top");
    expect(resolvePropertyName("padding-left")).toBe("padding-left");
    expect(resolvePropertyName("-webkit-transform")).toBe("-webkit-transform");
  });

  it("adds a leading dash for the 'ms' vendor prefix and does not treat 'ms' inside a name as a vendor prefix", () => {
    expect(resolvePropertyName("msTransform")).toBe("-ms-transform");
    expect(resolvePropertyName("msFlexGrow")).toBe("-ms-flex-grow");
    expect(resolvePropertyName("transformMs")).toBe("transform-ms");
  });
});
