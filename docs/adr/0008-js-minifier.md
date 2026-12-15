# ADR 0008: JavaScript minifier (Terser)

Status: accepted (owner approved on 16 Dec 2026)

## Context
A JavaScript minifier written by hand would risk breaking working code (regular expressions, automatic semicolons, template strings). A parser-based tool is needed.

## Decision
Use `terser` 5.51.4 (BSD-2-Clause), exact version, installed with `--ignore-scripts`. `npm audit` shows 0 vulnerabilities. Its dependencies are `acorn` (MIT), `commander`, `source-map-support` and `@jridgewell/source-map`; only the library code is used in the browser, not the command line.

- Loaded with a dynamic `import()` the first time Minify is pressed on the JavaScript Minifier page (about 1 MB). No other page is affected, and a test checks that nothing large loads before the button is pressed.
- Terser does not use `eval` or `new Function`, so the content security policy is unchanged (no `unsafe-eval`).
- Options exposed: shorten local names (on by default), and ES module mode (also shortens top-level names, which is only safe for modules; exported names are kept). In script mode top-level names are always kept. Comments are removed.
- Input is limited to 2 million characters.

## Consequences
- Results depend on Terser's version; upgrading means re-running the behaviour tests (`web/tests/js-minifier.test.ts`), which run the original and minified code and compare the results.
- The tool does not check that code is correct beyond syntax. Users are told to test before publishing.
