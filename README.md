# The Reading Room

An offline-first personal reading journal built with React, TypeScript and Vite. The catalog is bundled with the application. Reviews are stored separately in the browser’s IndexedDB.

## Run locally

Install Node.js 22, then run

```sh
npm ci
npm run dev
```

Open the address printed in the terminal. For a production preview, run `npm run build` followed by `npm run preview`. The service worker is enabled in production builds on HTTPS or localhost.

## Using the journal

The Reading desk opens the most recently read collection without a completed review. Drafts save as you edit. Choose an overall rating and select **Complete & next** to finish and move to the next collection. Browse or search the Library to revisit a review. A series has one collection review with optional ratings and notes for each volume. Books without a reading date appear after dated collections.

Use **Backups** to download a complete JSON backup, a CSV of completed reviews, or a printable HTML journal. Import a JSON file to restore it. Matching collection IDs are retained by default, and replacement requires an explicit selection. Keep backups outside the browser. Clearing site data can erase the journal, and GitHub Pages does not back it up.

## Architecture

- `src/data` contains the read-only catalog, collections, criticism and metadata manifest. Stable UUIDs identify books, collections and criticism. Source Goodreads IDs and original titles are retained in book provenance.
- `public/covers` contains local artwork. A designed cover is shown when artwork is unavailable. No metadata service is called at runtime. Source links open only when selected.
- `src/services/storage.ts` manages IndexedDB, schema upgrades and optimistic checks against stale writes. Reviews are keyed by collection UUID and contain book UUIDs. A conflicting tab cannot silently overwrite a newer record.
- `src/services/backup.ts` validates and migrates backup files, exports CSV with spreadsheet formula protection, and generates a standalone HTML journal with embedded artwork where available.
- `scripts/build-offline.mjs` versions and precaches the production assets, including covers. After the first successful online load and service-worker installation, the app works offline. Browser storage policies can still evict cached data.
- Hash navigation and relative asset paths work under the repository’s project URL.

## Catalog and research

See [VALIDATION.md](VALIDATION.md) and `validation.json` for counts, decisions and exceptions. The export contained 220 records, of which 198 were marked read. The catalog contains 202 individual works in 159 review collections after merging the duplicate edition of *1984* and expanding the Narnia omnibus, including its overlap with *Prince Caspian*.

The research has limitations. One synopsis and original publication year remain unverified, seven covers are unavailable, and actionable criticism was verified for 49 of 202 books. Criticism is labeled by source and evidence strength. Missing criticism is explicitly shown in the app. Artwork was retrieved from Open Library and checked for valid image dimensions, but every edition match was not visually verified. Review the validation report before publishing.

To update metadata, retain existing UUIDs and append new ones for new works. Keep the manifest’s schema version separate from the IndexedDB version. Review records are never stored in catalog JSON. For a storage schema change, add an IndexedDB upgrade and backup migration, then test both old and new records.

## GitHub Pages

The existing repository uses the `main` branch’s `/docs` directory for Pages. Run

```sh
npm test
npm run prepare:pages
```

Commit the source and generated `docs` together. The generated `docs/.nojekyll` file allows direct static serving. Pages should remain configured for **Deploy from a branch**, **main**, **/docs**. The project URL is `https://petromw.github.io/Book-Reviews/`. The included GitHub workflow validates changes with tests and a build.

The catalog includes reading dates from the export. Publishing it to a public repository makes those dates and book titles public. Personal reviews remain in IndexedDB and are never uploaded by the app.

## Verification

`npm test` checks catalog relationships, local artwork, backup validation, sorting, IndexedDB writes and conflict protection. `npm run build` type-checks and creates the offline production build. See [QA.md](QA.md) for manual checks and remaining platform verification.
