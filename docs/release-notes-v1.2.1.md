# Output aligned with React DOM & zero dependencies

## v1.2.1 (2026-12-02)

This patch release fixes how `stringifyCSSProperties` (and the generic `stringifyStyleDeclaration` / `stringifyStyleRule` / `stringifyStyleMap`) serialize CSS custom properties, `ms*` vendor prefixes, unitless properties and empty values. The output now matches what React DOM renders for the same `style` object.

The public API and types are unchanged.

## ✅ Fixed

### CSS custom properties (`--*`) are kept as-is

Custom property names are case-sensitive, so they are no longer converted to kebab-case. Numeric values never get a unit, even when a `unit` option is passed.

```tsx
stringifyCSSProperties({
  "--MyVar": "red",
  "--scale": 2,
});
```

**Before**

```tsx
// Output: "---my-var:red;--scale:2px;"
```

**After**

```tsx
// Output: "--MyVar:red;--scale:2;"
```

### `ms*` vendor prefix gets a leading dash

```tsx
stringifyCSSProperties({ msTransform: "none" });
```

**Before**

```tsx
// Output: "ms-transform:none;"
```

**After**

```tsx
// Output: "-ms-transform:none;"
```

Only a leading `ms` followed by a capital letter is treated as a prefix: `transformMs` still becomes `transform-ms`.

### Unitless properties now match React DOM

The list of unitless properties is now the same as React DOM's [`isUnitlessNumber`](https://github.com/facebook/react/blob/main/packages/react-dom-bindings/src/shared/isUnitlessNumber.js) list (synced with `react-dom@19.3.1`). Properties that were missing before, such as `gridArea`, `lineClamp` and the prefixed `Webkit*` / `Moz*` / `ms*` variants, no longer get `px`.

```tsx
stringifyCSSProperties({
  WebkitFlex: 1,
  gridArea: 2,
  lineClamp: 3,
});
```

**Before**

```tsx
// Output: "-webkit-flex:1px;grid-area:2px;line-clamp:3px;"
```

**After**

```tsx
// Output: "-webkit-flex:1;grid-area:2;line-clamp:3;"
```

### Empty and invalid values are skipped

Empty strings, whitespace-only strings and non-finite numbers (`NaN`, `Infinity`, `-Infinity`) no longer produce broken declarations.

```tsx
stringifyCSSProperties({
  fontSize: "",
  margin: "   ",
  padding: NaN,
  color: "red",
});
```

**Before**

```tsx
// Output: "font-size:;margin:   ;padding:NaNpx;color:red;"
```

**After**

```tsx
// Output: "color:red;"
```

String values are also trimmed: `{ color: "  red " }` now gives `"color:red;"`.

### No empty rules in `stringifyStyleMap` / `stringifyStyleRule`

A rule is now left out when none of its declarations survive filtering, not only when the object is empty.

```tsx
stringifyStyleMap({
  header: { color: "teal" },
  main: { margin: undefined },
});
```

**Before**

```tsx
// Output: "header{color:teal;}main{}"
```

**After**

```tsx
// Output: "header{color:teal;}"
```

## 📦 Dependencies

The runtime dependency `@emotion/unitless` has been removed. The package now has **no runtime dependencies**: the unitless property list lives in the package itself.

## 📄 Other

🔄 Added a weekly GitHub Action that compares the unitless list with React DOM's source and opens a tracking issue if they drift apart

🧪 Added tests for custom properties, vendor prefixes, unitless properties, negative numbers, empty and non-finite values

📝 Updated the README: the generic API example, a new badge for the React unitless sync, and the Dependencies section

🛠️ Tooling: moved from npm to pnpm, CI runs on Node 22, development dependencies updated (`vitest` 5, `typescript` 5.9, `@types/react` 19.3)

## 🔗 Related

**Issue**: [stringifyCSSProperties: custom properties (--\*), ms\* prefixes, unitless properties, and empty values differ from React #22](https://github.com/arkarlov/react-style-stringify/issues/22)

Thanks @trackoor for the detailed report! 🙌

---

## :robot: What's Changed

* build(deps-dev): bump vite from 6.3.5 to 7.2.4 by @dependabot in https://github.com/arkarlov/react-style-stringify/pull/15
* build(deps-dev): bump glob from 10.4.5 to 10.5.0 by @dependabot in https://github.com/arkarlov/react-style-stringify/pull/16
* Update packages by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/18
* Upgrade dependencies by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/19
* Update deps by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/20
* Update packages by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/21
* Fix/issue 22 by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/23
* Add react unitless sync check action by @arkarlov in https://github.com/arkarlov/react-style-stringify/pull/25

**Full Changelog**: https://github.com/arkarlov/react-style-stringify/compare/v1.2.0...v1.2.1
