# Style Guide — Words Coach App

## Frontend (`frontend/`)
- Use CSS custom properties defined in `frontend/src/Styles/_tokens.scss` instead of hardcoded hex colors, radii, shadows, or z-index values in component stylesheets.
- Use Sass breakpoint variables from `frontend/src/Styles/_breakpoints.scss` (`$bp-sm`, `$bp-md`) inside `@media` queries (CSS custom properties do not work in media query conditions).
- Keep global styles organized in `frontend/src/Styles/` partials (`_tokens`, `_breakpoints`, `_fonts`, `_reset`, `_layout`, `_utilities`) imported through `Style.scss`.
- Scope component styles carefully; avoid leaking unscoped element selectors from component stylesheets.
- Avoid adding unused dependencies (e.g., CSS frameworks) to `frontend/package.json`.

## Backend (`backend/`)
- Follow Django and Django REST Framework conventions; keep serializers, views, and models cleanly separated under `backend/accounts/` and `backend/api/`.
- Never hardcode secrets, tokens, or production credentials; read them from environment variables / settings.

## Review Focus
- Prioritize correctness, security, accessibility, visual/CSS regressions, and maintainability over formatting nitpicks.
