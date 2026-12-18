import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Upload } from 'lucide-react';
import type {
  CompatibilityEntry,
  PatchDefinition,
  ProjectConfig,
} from '../types/patches';
import {
  generatePatchesBundleJson,
  generatePatchesListJson,
  generateReadmeAndPatchesMd,
  type JsonPatchList,
} from '../utils/generators';

interface ManifestsViewProps {
  config: ProjectConfig;
  patches: PatchDefinition[];
  compatibilities: CompatibilityEntry[];
  onImportPatchesList: (imported: JsonPatchList) => void;
}

type ArtifactTab = 'patches-list' | 'patches-bundle' | 'readme' | 'patches-md';

export const ManifestsView: React.FC<ManifestsViewProps> = ({
  config,
  patches,
  compatibilities,
  onImportPatchesList,
}) => {
  const [activeTab, setActiveTab] = useState<ArtifactTab>('patches-list');
  const [copied, setCopied] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const patchListJson = useMemo(
    () => JSON.stringify(generatePatchesListJson(config, patches, compatibilities), null, 2),
    [config, patches, compatibilities]
  );

  const bundleJson = useMemo(
    () => JSON.stringify(generatePatchesBundleJson(config), null, 2),
    [config]
  );

  const docs = useMemo(
    () => generateReadmeAndPatchesMd(config, patches, compatibilities),
    [config, patches, compatibilities]
  );

  const activeContent = useMemo(() => {
    switch (activeTab) {
      case 'patches-list':
        return { filename: 'patches-list.json', content: patchListJson };
      case 'patches-bundle':
        return { filename: 'patches-bundle.json', content: bundleJson };
      case 'readme':
        return { filename: 'README-patches-section.md', content: docs.readmeSection };
      case 'patches-md':
        return { filename: 'PATCHES.md', content: docs.patchesMd };
    }
  }, [activeTab, patchListJson, bundleJson, docs]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeContent.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeContent.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as JsonPatchList;
      if (!Array.isArray(parsed.patches)) {
        setImportStatus('Invalid patches-list.json: missing "patches" array.');
        return;
      }
      onImportPatchesList(parsed);
      setImportStatus(`Imported ${parsed.patches.length} patches from ${file.name}.`);
    } catch {
      setImportStatus('Could not parse JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Generated Release Manifests &amp; Documentation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live output matching <span className="font-mono">PatchListGenerator.kt</span> and{' '}
            <span className="font-mono">generate_patches_readme.py</span> ({docs.totalPatches}{' '}
            patches across {docs.totalApps} apps).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Import patches-list.json
          </button>

          <a
            href={`https://morphe.software/add-source?github=${encodeURIComponent(config.repoSlug)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            Add Source Link
          </a>
        </div>
      </div>

      {importStatus && (
        <div className="p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 flex items-center justify-between">
          <span>{importStatus}</span>
          <button
            type="button"
            onClick={() => setImportStatus(null)}
            className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
            {(
              [
                ['patches-list', 'patches-list.json'],
                ['patches-bundle', 'patches-bundle.json'],
                ['readme', 'README.md Index'],
                ['patches-md', 'PATCHES.md'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download {activeContent.filename}
            </button>
          </div>
        </div>

        <pre className="p-5 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto leading-relaxed max-h-[60vh] bg-slate-50/60 dark:bg-slate-950/60">
          <code>{activeContent.content}</code>
        </pre>
      </div>
    </div>
  );
};
