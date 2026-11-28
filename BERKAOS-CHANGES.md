# Berkaos changes to Bigcapital

Fork: `awfasehat/bigcapital`, branch `berkaos-theme`, based on upstream tag **v0.25.48**.
Project plan: `awfasehat/finance-berkaos` → `BIGCAPITAL-BERKAOS.md`. Design tokens: `BERKAOS-DESIGN-TOKENS.md` there.

Rule (revised 27 Nov 2026 by the owner): UI components may be changed so the app looks like the Berkaos Super App. **No changes to app logic, API or database.** Every changed file is listed below and must be checked by hand on each upstream merge.
Copyright and license notices from upstream (AGPL-3.0) are kept (LICENSE, source headers; the fork stays public). The Bigcapital logo footer on the auth pages was removed on 28 Nov 2026 at the owner's request (it is a logo, not a license notice).

## Files changed

| File | Change | Why |
|---|---|---|
| `packages/webapp/src/style/berkaos-theme.scss` | **New.** Light-mode CSS variable overrides (primary blue, white sidebar, table/header colors), sidebar item/icon styling, Sora headings, 8px radius | Berkaos look in one file, so merges stay easy |
| `packages/webapp/src/style/App.scss` | Import `berkaos-theme` at the very end | Theme must load last |
| `packages/webapp/src/style/_variables.scss` | `$blue1/$blue2/$blue3` → Berkaos blues, `'Inter'` first in `$pt-font-family`, checkbox colors use `$blue1` | Compile-time SCSS values cannot be overridden from CSS |
| `packages/webapp/index.html` | Title "Keuangan Berkaos", Berkaos favicons, Google Fonts (Inter + Sora), theme color | Branding |
| `packages/webapp/public/berkaos/*` | **New.** Logo SVG + favicons (copied from the Super App) | Branding assets |
| `packages/webapp/src/components/Icons/BerkaosLogo.tsx` | **New.** `<img>` logo component (the logo has 2 colors, so it cannot be an Icon path) | Logo |
| `packages/webapp/src/containers/Authentication/Authentication.tsx`, `AuthContainer.tsx`, `src/components/Dashboard/BigcapitalLoading.tsx`, `DashboardErrorBoundary.tsx` | Bigcapital logo → `BerkaosLogo` (light mode) | Logo |
| `packages/webapp/src/containers/Dashboard/Sidebar/Sidebar.tsx` | **Rewritten layout** (Super App): logo + collapse button on top, then the menu. `SidebarHead` is no longer rendered (file unchanged). Connected to `withDashboard`/`withDashboardActions` for the collapse state | Super App look |
| `packages/webapp/src/containers/Dashboard/Sidebar/SidebarMenu.tsx` | **Rewritten renderer**: icon tile + title + description, groups always open (owner's choice), icon-only when collapsed, active state from the current route. Menu data/permissions/click actions still come from upstream `useMainSidebarMenu` | Super App look |
| `packages/webapp/src/containers/Dashboard/Sidebar/BerkaosIcons.tsx` | **New.** Outline SVG icons (Super App style) | Super App look |
| `packages/webapp/src/containers/Dashboard/Sidebar/interfaces.ts`, `src/constants/sidebarMenu.tsx` | Optional `icon`, `desc`, `groupKey` fields on menu items; values added to the main items/groups | Icons + descriptions + group ids |
| `packages/webapp/src/containers/Authentication/AuthInsider.tsx`, `Authentication.tsx`, `AuthContainer.tsx` | Bigcapital logo footer hidden (`copyright` default `false`); Berkaos logo centered (flex, the `<img>` is `display:block`) | Owner: logo in the middle, no Bigcapital logo |
| `packages/webapp/src/components/Dashboard/DashboardSplitePane.tsx` | Sidebar 260px default (240-320), 74px when collapsed, new localStorage key `berkaos-dashboard-size` | Room for descriptions, Super App collapsed width |
| `packages/webapp/index.html` (body), `public/preload-theme.js` | Removed the hardcoded `bp4-dark` body class; light mode by default, dark only if `localStorage.theme === 'dark'` | Upstream v0.25.48 always started in dark mode, which hid the Berkaos (light) theme |
| `packages/webapp/src/constants/app.tsx` | `app_name` → "Keuangan Berkaos" (was "Berkaos Finance" until 28 Nov) | Browser tab title suffix |
| `packages/webapp/src/components/Dashboard/DashboardDocumentTitle.tsx` | On the homepage the tab says "Beranda \| Keuangan Berkaos" (the page header still shows the organization name) | Owner request |
| `packages/webapp/src/components/Dashboard/TopbarUser.tsx` | Added "View all workspaces" and "Create workspace" (moved from the old sidebar head menu), so the top-right avatar holds every account/workspace action | Owner: one account menu, top right |
| `packages/webapp/src/components/Dashboard/DashboardTopbar/DashboardTopbar.tsx` | Removed the sidebar hamburger toggle (the sidebar has its own collapse button); avatar kept; "Quick new" wrapped in `.bk-quick-new` for the pink style | Super App page header |
| `packages/webapp/src/ee/workspaces/containers/OrganizationsListDrawer/OrganizationsListDrawerHeader.tsx`, `OrganizationsListDrawerContent.tsx`, `OrganizationsListWorkspaceCell.tsx`, `CreateWorkspaceDrawer/CreateWorkspaceForm.tsx`, `src/ee/workspaces/style/containers/Workspaces/OrganizationsListDrawer.scss` | Hardcoded white (dark-only) colors → Berkaos light colors | Upstream drew these drawers for dark mode only; text was invisible in light mode |
| `packages/webapp/src/containers/Homepage/HomepageContent.tsx` | Renders `BerkaosDashboard` instead of the link sections (section files untouched) | Owner: homepage = statistics |
| `packages/webapp/src/containers/Homepage/BerkaosDashboard.tsx`, `src/style/pages/HomePage/BerkaosDashboard.scss` | **New.** KPI cards (receivables, payables, cash & bank, net profit this month), income vs expenses bars (6 months), overdue invoices (no quick actions: the header has Quick new). Uses existing endpoints only: profit-loss JSON (monthly), receivable/payable aging JSON, banking accounts, invoices `viewSlug=overdue` | Owner: homepage = statistics |
| `packages/webapp/src/lang/id/*` | **New.** Bahasa Indonesia (2.864/2.866 strings), Jurnal.id terms (Tagihan Penjualan, Tagihan Pembelian, Surat Penawaran Harga, Supplier, Daftar Akun, Kas & Bank, ...) | Owner: Indonesian UI |
| `packages/webapp/scripts/berkaos-merge-id.py` | **New.** Merges translation chunks in English key order and checks `{placeholders}`/HTML tags | Keep translations valid after upstream merges |
| `packages/webapp/src/components/AppIntlLoader.tsx` | `id` in supported locales; non-English locales are merged over English (missing keys fall back to English instead of blank); moment `id` locale | Indonesian + safe fallback |
| `packages/webapp/src/constants/languagesOptions.tsx` | "Bahasa Indonesia" option (Preferences, setup, create workspace) | Indonesian |
| `packages/webapp/src/lang/en/index.json` | Added `berkaos.*` keys (sidebar descriptions, dashboard labels) | Berkaos strings are translatable |
| `packages/server/src/modules/Organization/Organization.constants.ts`, `Organization/constants.ts` | `ACCEPTED_LOCALES` + `'id'` | Server must accept the Indonesian organization language. **The server image is now built from the fork.** |
| `packages/server/src/i18n/id/*` | **New.** Indonesian server texts (844 strings, all 48 files): report titles/rows (Laba Rugi, Neraca, Arus Kas, Buku Besar, ...), transaction types, audit log, PDF/mail texts. Same terms as the webapp. Picked automatically from the `Accept-Language` header (= organization language cookie); missing keys fall back to `en` | Owner: reports in Indonesian |
| `packages/server/src/modules/{SaleInvoices,SaleEstimates,SaleReceipts,CreditNotes,PaymentReceived}/constants.ts`, `SaleInvoices/utils.ts`, `SaleReceipts/utils.ts` | Default PDF labels → Indonesian (`Ditagihkan Kepada`, `Jatuh Tempo`, `Sisa Tagihan`, `Diskon`, ...) | The predefined "Standard Template" stores no labels, so these defaults are what its PDFs show |
| `shared/pdf-templates/src/components/{Invoice,Estimate,Receipt,CreditNote,PaymentReceived}PaperTemplate.tsx` | Default label props, big titles (Tagihan, Penawaran, Penjualan Tunai, Nota Kredit, Pembayaran) and payment table headers → Indonesian | Indonesian PDFs |
| `packages/webapp/src/containers/Sales/*/*Customize/constants.ts` (5 files) | Initial label values of the Customize template form → Indonesian | New templates start in Indonesian |
| `packages/server/src/modules/UsersModule/BerkaosAddUser.{controller,service}.ts`, `dtos/BerkaosAddUser.dto.ts` | **New.** `POST /api/berkaos/users`: add a user directly (name, email, password, role), **Admin only**. Reuses upstream `InviteTenantUserService.sendInvite` + `AcceptInviteUserService.acceptInvite` (no new account logic). No invite e-mail: a CLS flag (`berkaosSkipInviteMail`) makes `InviteSendMailNotification.subscriber.ts` skip the mail job (without SMTP the job crashed the whole server, 28 Nov) | Owner: no email/SMTP, add users directly |
| `packages/server/src/modules/UsersModule/Users.module.ts` | Registers the controller + service above (2 lines) | Same |
| `packages/webapp/src/containers/Dialogs/BerkaosAddUserDialog/index.tsx` | **New.** "Tambah Pengguna" dialog (plain `fetch` to the endpoint above, not the typed SDK) | Same |
| `packages/webapp/src/constants/dialogs.ts`, `components/DialogsContainer.tsx`, `containers/Preferences/Users/UsersActions.tsx` | Register the dialog; the primary Users button opens "Tambah Pengguna" instead of "Undang Pengguna" (invite dialog file untouched) | Same |
| `shared/pdf-templates/src/components/BerkaosInvoicePaperTemplate.tsx` | **New.** Invoice PDF in the old Mekari Jurnal layout (Indonesian): kop (name, address, Telp, Email, NPWP, logo), FAKTUR title, PELANGGAN + JATUH TEMPO boxes, bordered item table (NO./KETERANGAN/QTY/HARGA SATUAN/[DISKON]/JUMLAH), totals (TOTAL blue, Sisa Tagihan = LUNAS when 0), PESAN (customer note), DETAIL PEMBAYARAN (terms, `LABEL: value` lines), TERBILANG, signature line | Owner: invoices must look exactly like the Jurnal ones |
| `shared/pdf-templates/src/components/InvoicePaperTemplate.tsx` | Upstream function renamed `InvoicePaperTemplateUpstream`; `InvoicePaperTemplate` re-exported from the Berkaos file (PDF + Customize preview use it) | Same |
| `packages/server/src/modules/SaleInvoices/berkaos-invoice.utils.ts` | **New.** `terbilang`, Indonesian number format (127.800,00), customer box fields | Same |
| `packages/server/src/modules/SaleInvoices/utils.ts` | `transformInvoiceToPdfTemplate` adds Indonesian-formatted amounts, terbilang, customer name/address/phone, `isPaid`, `hasPayment`, line discount column | Same |
| `packages/server/src/modules/PdfTemplate/queries/GetOrganizationBrandingAttributes.service.ts`, `PdfTemplate/types.ts` | Adds `companyAddressLines`, `companyPhone`, `companyEmail` (= Address 2 when it contains `@`), `companyTaxNumber` | Same |
| `packages/server/src/modules/Attachments/GetAttachmentPresignedUrl.ts`, `EE/Workspaces/queries/GetWorkspaces.service.ts`, `PdfTemplate/queries/GetOrganizationBrandingAttributes.service.ts` | Presigned file URLs use `S3_PUBLIC_ENDPOINT` (e.g. https://air.12cabang.com; the proxy routes `/bigcapital/` to Garage) so browsers can open logos/attachments; PDF rendering keeps the internal URL (`{ internal: true }`) | Upstream signed with `http://garage:3900`, unreachable from browsers |
| `packages/webapp/src/constants/preferencesMenu.tsx`, `containers/Sales/Invoices/InvoiceCustomize/InvoiceCustomizeContent.tsx`, `InvoiceCustomizeGeneralFields.tsx`, `InvoiceForm/InvoiceFormFooterLeft.tsx` | Payment gateway UI hidden: Preferences menu "Payment Methods", Customize "Accept payment methods" + "Payment page"/"Email receipt" preview tabs, invoice form "Payment Options" | Owner: no payment gateway (and no e-mail) |
| `packages/webapp/src/components/Items/ItemsSuggest.tsx`, `containers/Drawers/QuickCreateItemDrawer/index.tsx` | Fix: "Buat \"...\"" in the invoice item cell did nothing (the cell's `onItemSelect` overrode the library handler, so `onCreateItemSelect` never ran). Now opens the quick-create item drawer prefilled with the typed name | Upstream bug |
| 16 webapp style files (Details.scss, ItemDrawer.scss, DrawerMainTabs, CommercialDoc, TotalLines, form footers, report tables, dropzones, TagsControl, GeneralForm, ...) | Upstream v0.25.48 lost its `.bp4-dark &` wrappers, so dark values (white text, dark backgrounds) overrode light ones in the same block. Later duplicate declarations moved into `.bp4-dark & {}` (`:global(.bp4-dark) &` in CSS modules) by `packages/webapp/scripts/berkaos-darkfix.py`; Journal + Inventory item details tables and the active-filter button got light values by hand. **After an upstream merge, run `python3 -I packages/webapp/scripts/berkaos-darkfix.py packages/webapp/src` (dry run) to catch new cases.** | Owner: invisible white labels, dark invoice detail |
| `packages/webapp/src/containers/Sales/Invoices/InvoiceForm/BerkaosDpField.tsx` (new), `InvoiceFormFooterLeft.tsx` | "DP %" field above the invoice message: keeps a line `DP 60% sejumlah Rp3.834.000` (recalculated from the total) at the top of the message; empty/0 removes it. New invoices default to 60% | Owner: DP note without typing it by hand |
| `packages/server/src/main.ts` | `process.on('unhandledRejection')` logs instead of exiting (an SMTP `ECONNREFUSED :587` from a mail job killed the server) | Stability without SMTP |
| `packages/server/src/modules/UsersModule/subscribers/InviteSendMailNotification.subscriber.ts` | Skips the invite mail when `berkaosSkipInviteMail` is set in CLS | See Tambah Pengguna row |
| `.github/workflows/berkaos-build.yml` | **New.** Build webapp (and server when it changes) to GHCR, `linux/amd64` | Production images |

## Not changed (yet)
- Dark mode (Berkaos theme applies to light mode only; the new sidebar is always light).
- Setup wizard left panel logo (`SetupLeftSection.tsx`): it uses the white logo on a colored panel. Revisit after seeing it.
- Invoice PDF template: check first whether branding can be set inside the app.
- Emails: server mail texts are translated in `i18n/id`, but the email templates (`shared/email-components`) are not (owner does not use email).
- PDF labels are now Indonesian **regardless of the organization language** (Berkaos only uses Indonesian). Templates already saved via Customize keep their stored labels.
- Use `ghcr.io/awfasehat/bigcapital-server:berkaos`.

## Updating to a new upstream version
1. Back up the production database (all databases + garage volume).
2. `git fetch upstream --tags && git merge vX.Y.Z` on `berkaos-theme`. Conflicts should only be in the files above.
3. Push. GitHub Actions builds `ghcr.io/awfasehat/bigcapital-webapp:berkaos`.
4. Update the server image version in the deploy compose to the same `vX.Y.Z`, redeploy (migrations run automatically).
