# ADR 0003: Shared test vectors
Status: accepted (2026-12-15)
Context: Each tool will exist in TypeScript and, later, Dart.
Decision: `tools-spec/vectors/<slug>.json` is the single source of truth for expected behaviour; both implementations must pass it in CI.
Consequences: Small upfront cost per tool; prevents web and mobile drifting apart.
