# Tapee Custom Patches

A React + TypeScript web workspace for managing Morphe-compatible Android patch catalogs, target application compatibility matrices, Dalvik method fingerprints, and release manifests.

## Features

- **Patch Catalog**: Create, edit, duplicate, filter, and toggle default/internal/universal patches along with runtime options and dependencies.
- **Target Apps & Compatibility**: Configure Android package names, APK/APKM/XAPK types, icon colors, form factors (`MOBILE`, `TV`, `WEARABLE`, `AUTOMOTIVE`), SHA-256 signatures, and ABI-specific `versionCodes`.
- **Fingerprint & Bytecode Builder**: Edit Dalvik method fingerprints (`definingClass`, `name`, `accessFlags`, `returnType`, `parameters`, instruction filters), Smali injection payloads, Java extension hooks, and inspect generated Kotlin patch DSL.
- **Manifests & Docs Generator**: Live-generate, preview, copy, and download `patches-list.json`, `patches-bundle.json`, the `README.md` app index table, and `PATCHES.md`, or import an existing `patches-list.json`.
- **Project Configuration**: Manage bundle metadata (`name`, `description`, `version`, `branch`, `repoSlug`, `author`, `license`, release URLs) persisted locally in `localStorage`.

## Development

```bash
npm install
npm run dev
```

The development server runs on port `3000`.

## Build & Typecheck

```bash
npm run lint
npm run build
```

## License

Licensed under the [GNU General Public License v3.0](LICENSE). See [NOTICE](NOTICE) for branding terms.
