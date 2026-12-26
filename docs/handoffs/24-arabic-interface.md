# English and Arabic interface

Kareem Azzam (@kadee99) · lead/unified-app-preview · PR #24 · 20 December 2026

## Ready for review

Home, Workspace, Studio, Block Lab, Account and Server Studio now have an العربية / English button. It changes the page language and reading direction in place. English is the default. The preference uses its own browser key, `codnbots-language-v1`. If storage is unavailable, the current page can still switch.

New lessons start with section titles and prompts in the selected language. Existing content, including samples, teacher edits, AI output and embedded diagrams, stays in its original language. Robot coordinates, commands, permissions and backup formats are unchanged.

## Verification

- Run the demo with `npm ci` and `npm run dev`. Switch languages on Home, refresh and open Account. In demo mode the account page should explain that the service needs configuration.
- Create a lesson in Arabic, type a draft and switch back to English. The draft and lesson should be intact. Repeat with an unsaved program in Block Lab.
- The regression case in `tests/entry_acceptance.py` covers these steps. Local checks used TypeScript, an esbuild bundle, Chromium and the demo server. The repository workflows check the locked dependency versions.

## Integration notes

The shared state and language button live in `src/Language.tsx` and `src/locale.ts`. Add interface translations in `src/arabic.ts` and direction-specific styles in `src/language.css`. Keep role values and stored content out of translation lookups when passing data to application logic.

When integrating theme or navigation changes, preserve the language provider and check the header at 320 and 390 pixels in both languages. Live sign-in still requires an identity provider and database adapter. See [the deployment contract](../account-deployment.md).
