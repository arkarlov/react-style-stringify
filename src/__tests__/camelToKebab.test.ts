import { describe, expect, it } from "vitest";
import { camelToKebab } from "../helpers";

describe("camelToKebab", () => {
  it("converts camelCase to kebab-case", () => {
    expect(camelToKebab("fooBarBaz")).toBe("foo-bar-baz");
    expect(camelToKebab("FooBar")).toBe("-foo-bar");
    expect(camelToKebab("foobarBaz")).toBe("foobar-baz");
  });

  it("returns the same string if there are no uppercase letters", () => {
    expect(camelToKebab("foo")).toBe("foo");
    expect(camelToKebab("-foo")).toBe("-foo");
  });

  it("handles empty string", () => {
    expect(camelToKebab("")).toBe("");
  });

  it("handles single uppercase character", () => {
    expect(camelToKebab("A")).toBe("-a");
  });
});
