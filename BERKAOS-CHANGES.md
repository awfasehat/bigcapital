# Berkaos changes to Bigcapital

Fork: `awfasehat/bigcapital`, branch `berkaos-theme`, based on upstream tag **v0.25.48**.
Project plan: `awfasehat/finance-berkaos` → `BIGCAPITAL-BERKAOS.md`. Design tokens: `BERKAOS-DESIGN-TOKENS.md` there.

Rule: change as little as possible, only theme/branding. No changes to app logic, API or database.
Copyright and license notices from upstream (AGPL-3.0) are kept, including the "Bigcapital" copyright line on the auth pages.

## Files changed

| File | Change | Why |
|---|---|---|
| `packages/webapp/src/style/berkaos-theme.scss` | **New.** Light-mode CSS variable overrides (primary blue, white sidebar, table/header colors), sidebar item/icon styling, Sora headings, 8px radius | Berkaos look in one file, so merges stay easy |
| `packages/webapp/src/style/App.scss` | Import `berkaos-theme` at the very end | Theme must load last |
| `packages/webapp/src/style/_variables.scss` | `$blue1/$blue2/$blue3` → Berkaos blues, `'Inter'` first in `$pt-font-family`, checkbox colors use `$blue1` | Compile-time SCSS values cannot be overridden from CSS |
| `packages/webapp/index.html` | Title "Berkaos Finance", Berkaos favicons, Google Fonts (Inter + Sora), theme color | Branding |
| `packages/webapp/public/berkaos/*` | **New.** Logo SVG + favicons (copied from the Super App) | Branding assets |
| `packages/webapp/src/components/Icons/BerkaosLogo.tsx` | **New.** `<img>` logo component (the logo has 2 colors, so it cannot be an Icon path) | Logo |
| `packages/webapp/src/containers/Authentication/Authentication.tsx`, `AuthContainer.tsx`, `src/components/Dashboard/BigcapitalLoading.tsx`, `DashboardErrorBoundary.tsx` | Bigcapital logo → `BerkaosLogo` (light mode) | Logo |
| `packages/webapp/src/containers/Dashboard/Sidebar/interfaces.ts`, `src/constants/sidebarMenu.tsx`, `src/containers/Dashboard/Sidebar/SidebarMenu.tsx` | Optional `icon` field on sidebar items, passed to `MenuItem` (which already supports icons). Icons added to the main menu items. | Owner asked for icons in the menu |
| `packages/webapp/index.html` (body), `public/preload-theme.js` | Removed the hardcoded `bp4-dark` body class; light mode by default, dark only if `localStorage.theme === 'dark'` | Upstream v0.25.48 always started in dark mode, which hid the Berkaos (light) theme |
| `packages/webapp/src/constants/app.tsx` | `app_name` → "Berkaos Finance" | Browser tab title suffix |
| `.github/workflows/berkaos-build.yml` | **New.** Build webapp (and server when it changes) to GHCR, `linux/amd64` | Production images |

## Not changed (yet)
- Dark mode (Berkaos theme applies to light mode only).
- Setup wizard left panel logo (`SetupLeftSection.tsx`): it uses the white logo on a colored panel. Revisit after seeing it.
- Invoice PDF template: check first whether branding can be set inside the app.
- Server: untouched. The official `bigcapitalhq/server:<version>` image is used.

## Updating to a new upstream version
1. Back up the production database (all databases + garage volume).
2. `git fetch upstream --tags && git merge vX.Y.Z` on `berkaos-theme`. Conflicts should only be in the files above.
3. Push. GitHub Actions builds `ghcr.io/awfasehat/bigcapital-webapp:berkaos`.
4. Update the server image version in the deploy compose to the same `vX.Y.Z`, redeploy (migrations run automatically).
