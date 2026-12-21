# Taste

## Architecture

- Wants exactly one canonical set of routes per feature: no duplicate alias pages or legacy-redirect shim routes (e.g. keeping both `/login`+`/sign-in` or `/register`+`/sign-up`). When renaming a route, delete the old page and update all links/redirects/guards instead of keeping both. Confidence: 0.85

## Tooling

- Uses the native MongoDB driver rather than Mongoose; Mongoose is explicitly disallowed. Confidence: 0.6
