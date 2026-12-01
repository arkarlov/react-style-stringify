import { CSSUnit, CSSUnitMap } from "./types";
import { isUnitlessNumber } from "./unitless";

const DEFAULT_UNIT = "px";

export const isBlankString = (value: unknown): boolean =>
  typeof value === "string" && value.trim() === "";

export const isNonFiniteNumber = (value: unknown): boolean =>
  typeof value === "number" && !Number.isFinite(value);

export const isCSSCompatibleValue = (
  value: unknown,
): value is number | string =>
  typeof value === "number" || typeof value === "string";

export function camelToKebab(str: string) {
  return str.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
}

const isCustomProperty = (property: string) => property.startsWith("--");

const msPrefix = /^ms[A-Z]/;

export function resolvePropertyName(property: string) {
  if (isCustomProperty(property)) {
    return property;
  }

  const kebabCaseProperty = camelToKebab(property);

  return msPrefix.test(property) ? `-${kebabCaseProperty}` : kebabCaseProperty;
}

export function trimCssSelector(selector: string) {
  return selector
    .replace(/\s*([+~>])\s*/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function applyCssUnits<T extends string = string>(
  property: T,
  value: string | number,
  unit: CSSUnit | CSSUnitMap<T> = DEFAULT_UNIT,
) {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new Error(
      "Invalid input: value of 'cssProperties' must be string or number.",
    );
  }

  const isUnitless = isUnitlessNumber(property) || isCustomProperty(property);

  if (typeof value === "string") {
    return value.trim();
  }

  if (value === 0 || isUnitless) {
    return `${value}`;
  }

  const resolvedUnit =
    (typeof unit === "string" ? unit : unit[property]) || DEFAULT_UNIT;

  return `${value}${resolvedUnit}`;
}
