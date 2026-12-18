import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import type { ProjectConfig } from '../types/patches';

interface ProjectConfigViewProps {
  config: ProjectConfig;
  onUpdateConfig: (next: ProjectConfig) => void;
  onResetWorkspace: () => void;
}

export const ProjectConfigView: React.FC<ProjectConfigViewProps> = ({
  config,
  onUpdateConfig,
  onResetWorkspace,
}) => {
  const [draft, setDraft] = useState<ProjectConfig>(config);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Project &amp; Release Bundle Configuration
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Mirrors <span className="font-mono">patches/build.gradle.kts</span>,{' '}
          <span className="font-mono">gradle.properties</span>, and{' '}
          <span className="font-mono">.releaserc</span> metadata used by Morphe Manager and semantic-release.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Patches Bundle Name
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              GitHub Repository (`owner/repo`)
            </label>
            <input
              type="text"
              value={draft.repoSlug}
              onChange={(e) => setDraft({ ...draft, repoSlug: e.target.value })}
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <input
              type="text"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Version (`gradle.properties`)
            </label>
            <input
              type="text"
              value={draft.version}
              onChange={(e) => setDraft({ ...draft, version: e.target.value })}
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Release Branch
            </label>
            <input
              type="text"
              value={draft.branch}
              onChange={(e) => setDraft({ ...draft, branch: e.target.value })}
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Group ID
            </label>
            <input
              type="text"
              value={draft.group}
              onChange={(e) => setDraft({ ...draft, group: e.target.value })}
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Author
            </label>
            <input
              type="text"
              value={draft.author}
              onChange={(e) => setDraft({ ...draft, author: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              License
            </label>
            <input
              type="text"
              value={draft.license}
              onChange={(e) => setDraft({ ...draft, license: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Contact / Website
            </label>
            <input
              type="text"
              value={draft.contact}
              onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
              className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Bundle Release URLs (`patches-bundle.json`)
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Download URL (`.mpp`)
            </label>
            <input
              type="url"
              value={draft.bundleDownloadUrl}
              onChange={(e) => setDraft({ ...draft, bundleDownloadUrl: e.target.value })}
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Signature Download URL (`.asc`, optional)
              </label>
              <input
                type="text"
                value={draft.bundleSignatureUrl}
                onChange={(e) => setDraft({ ...draft, bundleSignatureUrl: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Bundle Created Timestamp (ISO 8601)
              </label>
              <input
                type="text"
                value={draft.bundleCreatedAt}
                onChange={(e) => setDraft({ ...draft, bundleCreatedAt: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset to Template Defaults
          </button>

          <div className="flex items-center gap-3">
            {savedToast && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Configuration saved
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Save Configuration
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
