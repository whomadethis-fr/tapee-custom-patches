import type {
  CompatibilityEntry,
  PatchDefinition,
  PatchOption,
  ProjectConfig,
} from '../types/patches';

const FORM_FACTOR_LABELS: Record<string, string> = {
  TV: 'Android TV',
  WEARABLE: 'Wear OS',
  AUTOMOTIVE: 'Android Automotive',
};

export interface JsonPatchList {
  NOTE: string;
  version: string;
  patches: Array<{
    name: string;
    description: string | null;
    default: boolean;
    category: string | null;
    compatiblePackages: Array<{
      packageName: string;
      name: string | null;
      description: string | null;
      apkFileType: string | null;
      appIconColor: string | null;
      signatures: string[] | null;
      formFactor: string | null;
      targets: Array<{
        version: string | null;
        versionCodes: Record<string, number> | null;
        isExperimental: boolean;
        minSdk: number | null;
        description: string | null;
      }>;
    }> | null;
    options: Array<{
      key: string;
      title: string | null;
      description: string | null;
      required: boolean;
      type: string;
      default: string | boolean | number | null;
      values: Record<string, string | number | boolean> | null;
    }>;
  }>;
}

export function generatePatchesListJson(
  config: ProjectConfig,
  patches: PatchDefinition[],
  compatibilities: CompatibilityEntry[]
): JsonPatchList {
  const compatById = new Map(compatibilities.map((c) => [c.id, c]));

  const exportedPatches = patches
    .filter((patch) => !patch.isInternal)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((patch) => {
      const compatiblePackages =
        patch.compatiblePackageIds === null
          ? null
          : patch.compatiblePackageIds
              .map((id) => compatById.get(id))
              .filter((c): c is CompatibilityEntry => Boolean(c))
              .map((compat) => ({
                packageName: compat.packageName,
                name: compat.name,
                description: compat.description,
                apkFileType: compat.apkFileType,
                appIconColor: compat.appIconColor
                  ? compat.appIconColor.toUpperCase()
                  : null,
                signatures: compat.signatures,
                formFactor: compat.formFactor,
                targets: compat.targets.map((target) => ({
                  version: target.version,
                  versionCodes: target.versionCodes,
                  isExperimental: target.isExperimental,
                  minSdk: target.minSdk,
                  description: target.description,
                })),
              }));

      return {
        name: patch.name,
        description: patch.description || null,
        default: patch.defaultEnabled,
        category: patch.category,
        compatiblePackages,
        options: patch.options.map((opt) => ({
          key: opt.key,
          title: opt.title,
          description: opt.description,
          required: opt.required,
          type: opt.type,
          default: opt.defaultValue,
          values: opt.values,
        })),
      };
    });

  return {
    NOTE: 'Do NOT manually edit this file. This file is automatically updated when semantic release (release.yml) runs. Manually editing this file can break your releases and break third party tools that use this file. If you are not using semantic release, then on every release regenerate this file by running "./gradlew generatePatchesList" and commit patches-list.json with patches-bundle.json',
    version: config.version,
    patches: exportedPatches,
  };
}

export function generatePatchesBundleJson(config: ProjectConfig) {
  return {
    created_at: config.bundleCreatedAt,
    description: config.description,
    download_url: config.bundleDownloadUrl,
    signature_download_url: config.bundleSignatureUrl,
    version: config.version,
  };
}

export function githubAnchor(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\- ]/g, '')
    .replace(/ /g, '-');
}

function cleanDescription(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

function markdownCell(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, '<br>');
}

function optionsSummary(options: PatchOption[], visible = 3): string {
  const titles = options
    .map((opt) => opt.title || opt.key)
    .filter((t): t is string => Boolean(t));
  if (titles.length === 0) return '';
  const shown = titles.slice(0, visible);
  const remaining = titles.length - shown.length;
  let summary = shown.map((t) => markdownCell(cleanDescription(t))).join(', ');
  if (remaining > 0) {
    summary += `, +${remaining} more`;
  }
  return `<br><sub>Options: ${summary}</sub>`;
}

function versionLabels(targets: Array<{ version: string | null; isExperimental: boolean }>): string[] {
  return targets
    .filter((t) => t.version !== null)
    .map((t) => (t.isExperimental ? `experimental ${t.version}` : (t.version as string)));
}

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function generateReadmeAndPatchesMd(
  config: ProjectConfig,
  patches: PatchDefinition[],
  compatibilities: CompatibilityEntry[]
): { readmeSection: string; patchesMd: string; totalPatches: number; totalApps: number } {
  const patchList = generatePatchesListJson(config, patches, compatibilities);
  const ver = config.version.replace(/^v/, '');
  const repoSlug = config.repoSlug || 'owner/repo';

  interface GroupedApp {
    name: string;
    packageName: string;
    patches: Map<string, JsonPatchList['patches'][number]>;
    targets: JsonPatchList['patches'][number]['compatiblePackages'] extends Array<infer T> | null
      ? T extends { targets: infer U }
        ? U
        : never
      : never;
  }

  const byPkg = new Map<string, GroupedApp>();
  const universal = new Map<string, JsonPatchList['patches'][number]>();

  for (const patch of patchList.patches) {
    if (!patch.compatiblePackages || patch.compatiblePackages.length === 0) {
      if (!universal.has(patch.name)) {
        universal.set(patch.name, patch);
      }
      continue;
    }

    for (const pkg of patch.compatiblePackages) {
      const appName = pkg.name || pkg.packageName;
      const suffix = pkg.formFactor ? FORM_FACTOR_LABELS[pkg.formFactor] : undefined;
      const key = `${pkg.packageName}::${suffix ?? ''}`;
      if (!byPkg.has(key)) {
        byPkg.set(key, {
          name: suffix ? `${appName} (${suffix})` : appName,
          packageName: pkg.packageName,
          patches: new Map(),
          targets: pkg.targets,
        });
      }
      const entry = byPkg.get(key)!;
      if (!entry.patches.has(patch.name)) {
        entry.patches.set(patch.name, patch);
      }
    }
  }

  const sortedPackages = Array.from(byPkg.values()).sort((a, b) =>
    a.name.toLowerCase().localeCompare(b.name.toLowerCase())
  );

  const totalPatches =
    sortedPackages.reduce((acc, entry) => acc + entry.patches.size, 0) + universal.size;
  const totalsText = `**${countLabel(totalPatches, 'patch', 'patches')}** across **${countLabel(sortedPackages.length, 'app', 'apps')}**`;

  const indexRows = sortedPackages.map((entry, idx) => {
    const appAnchor = githubAnchor(`${entry.name} (${entry.packageName})`);
    const appCell = `[**${markdownCell(entry.name)}**](PATCHES.md#${appAnchor})`;
    const labels = versionLabels(entry.targets);
    const versionCell = labels.length > 0 ? labels.map((l) => `\`${l}\``).join(', ') : '—';
    const pkgCell = `[\`${entry.packageName}\`](https://play.google.com/store/apps/details?id=${entry.packageName})`;
    return `| ${idx + 1} | ${appCell} | ${entry.patches.size} | ${versionCell} | ${pkgCell} |`;
  });

  if (universal.size > 0) {
    indexRows.push(
      `| ${sortedPackages.length + 1} | [**Universal**](PATCHES.md#${githubAnchor('Universal')}) | ${universal.size} | — | — |`
    );
  }

  const readmeSection = [
    `> **[v${ver}](https://github.com/${repoSlug}/releases/tag/v${ver})**&nbsp;&nbsp;&middot;&nbsp;&nbsp;\`${config.branch}\`&nbsp;&nbsp;&middot;&nbsp;&nbsp;${totalsText}&nbsp;&nbsp;&middot;&nbsp;&nbsp;[Full details](PATCHES.md)`,
    '',
    '| # | App | Patches | Version | Package |',
    '|---|---|---|---|---|',
    ...indexRows,
  ].join('\n');

  const renderPatchesTable = (list: JsonPatchList['patches']) => {
    const rows = ['| Patch | Details |', '|---|---|'];
    for (const p of list.slice().sort((a, b) => a.name.localeCompare(b.name))) {
      const desc = cleanDescription(p.description);
      const opts = optionsSummary(
        p.options.map((o) => ({ ...o, defaultValue: o.default }))
      );
      rows.push(`| **${markdownCell(p.name)}** | ${markdownCell(desc)}${opts} |`);
    }
    return rows.join('\n');
  };

  const mdSections: string[] = [
    '# Patches',
    '',
    `> Generated from \`patches-list.json\` — **v${ver}** (\`${config.branch}\`) · ${totalsText} · back to [README](README.md)`,
    '',
    '---',
    '',
  ];

  for (const entry of sortedPackages) {
    mdSections.push(`## ${entry.name} (${entry.packageName})`, '');
    const labels = versionLabels(entry.targets);
    if (labels.length > 0) {
      mdSections.push(`**Supported versions:** ${labels.map((l) => `\`${l}\``).join(' ')}`, '');
    }
    mdSections.push(renderPatchesTable(Array.from(entry.patches.values())), '', '---', '');
  }

  if (universal.size > 0) {
    mdSections.push('## Universal', '');
    mdSections.push(renderPatchesTable(Array.from(universal.values())), '');
  }

  return {
    readmeSection,
    patchesMd: mdSections.join('\n').trimEnd() + '\n',
    totalPatches,
    totalApps: sortedPackages.length,
  };
}

export function generateKotlinPatchCode(
  patch: PatchDefinition,
  compatibilities: CompatibilityEntry[]
): string {
  const compatById = new Map(compatibilities.map((c) => [c.id, c]));
  const linkedCompats =
    patch.compatiblePackageIds
      ?.map((id) => compatById.get(id))
      .filter((c): c is CompatibilityEntry => Boolean(c)) ?? [];

  const varName = patch.name
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word, i) =>
      i === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join('');

  if (patch.isInternal) {
    return `package app.template.patches.generated

import app.morphe.patcher.Fingerprint
import app.morphe.patcher.extensions.InstructionExtensions.addInstruction
import app.morphe.patcher.patch.patch

val ${varName || 'internalPatch'} = patch {
    execute {
        Fingerprint(
            ${patch.fingerprint?.classFingerprintRef ? `classFingerprint = ${patch.fingerprint.classFingerprintRef},` : `definingClass = "${patch.fingerprint?.definingClass ?? 'Lcom/example/Target;'}",`}
            name = "${patch.fingerprint?.name ?? 'targetMethod'}",
            parameters = listOf(${(patch.fingerprint?.parameters ?? []).map((p) => `"${p}"`).join(', ')}),
        ).method.addInstruction(
            0,
            """
                ${patch.smaliPatch.split('\n').join('\n                ')}
            """
        )
    }
}`;
  }

  const lines: string[] = [
    `package app.template.patches.generated`,
    ``,
    `import app.morphe.patcher.extensions.InstructionExtensions.addInstructions`,
    `import app.morphe.patcher.patch.patch`,
    ``,
    `@Suppress("unused")`,
    `val ${varName || 'customPatch'} = patch(`,
    `    name = "${patch.name}",`,
    `    description = "${patch.description}",`,
    ...(patch.category ? [`    category = "${patch.category}",`] : []),
    `    default = ${patch.defaultEnabled}`,
    `) {`,
  ];

  for (const compat of linkedCompats) {
    lines.push(`    compatibleWith(${compat.constantName})`);
  }

  if (patch.dependencies.length > 0) {
    lines.push(`    // Dependencies: ${patch.dependencies.join(', ')}`);
  }

  if (patch.extendWith) {
    lines.push(`    extendWith("${patch.extendWith}")`);
  }

  lines.push(
    ``,
    `    execute {`,
    `        ${patch.fingerprint?.objectName ?? 'TargetFingerprint'}.method.addInstructions(`,
    `            0,`,
    `            """`,
    ...patch.smaliPatch.split('\n').map((l) => `                ${l}`),
    `            """`,
    `        )`,
    `    }`,
    `}`
  );

  return lines.join('\n');
}
