# docs/AGENTS.md

Nuxt 4 documentation site (@nuxt/content, @nuxtjs/i18n, Pinia, Vuetify). Root `../AGENTS.md` applies.
Load the `nuxt` skill (plus `vuetify-skilld` / `vue-i18n-skilld` as needed) before changing code here.

## Commands

- `vp run dev:docs` / `vp run build:docs` / `vp run generate` (from the repository root)
- Before finishing (in `docs/`): `vp check`, then `vp run build:docs` from the root

## Rules

- Keep pages and layouts thin; put reusable logic in composables.
- Prefer Nuxt runtime APIs (`useRuntimeConfig`, `useAsyncData`, `useRoute`).
- Keep content in sync across `content/{en,ja,fr,ko,zhHans,zhHant}`; no hard-coded UI text.
- No product-specific logic in the template docs site.
