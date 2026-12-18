import React, { useState } from 'react';
import { ExternalLink, Plus, Smartphone, Trash2, X } from 'lucide-react';
import type {
  ApkFileType,
  AppTarget,
  CompatibilityEntry,
  FormFactor,
} from '../types/patches';

interface CompatibilityViewProps {
  compatibilities: CompatibilityEntry[];
  onSaveCompatibility: (entry: CompatibilityEntry) => void;
  onDeleteCompatibility: (id: string) => void;
}

export const CompatibilityView: React.FC<CompatibilityViewProps> = ({
  compatibilities,
  onSaveCompatibility,
  onDeleteCompatibility,
}) => {
  const [editingEntry, setEditingEntry] = useState<CompatibilityEntry | null>(null);

  const startNew = () => {
    setEditingEntry({
      id: `compat-${Date.now()}`,
      constantName: 'COMPATIBILITY_NEW_APP',
      packageName: 'com.example.target',
      name: 'New Target App',
      description: '',
      apkFileType: 'APK',
      appIconColor: '#2563EB',
      signatures: null,
      formFactor: null,
      targets: [
        {
          version: '1.0.0',
          versionCodes: null,
          isExperimental: false,
          minSdk: 26,
          description: null,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Target Applications &amp; ABI Version Matrix
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure Android package names, APK/APKM bundle types, icon colors, and supported version codes.
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add Target App
        </button>
      </div>

      {compatibilities.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-10 text-center">
          <Smartphone className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
            No compatibility targets defined
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add an Android package compatibility definition to bind patches to specific app releases.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {compatibilities.map((entry) => (
            <div
              key={entry.id}
              className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center text-white text-xs font-semibold"
                      style={{ backgroundColor: entry.appIconColor || '#334155' }}
                    >
                      {(entry.name || entry.packageName).slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {entry.name || entry.packageName}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{entry.packageName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{entry.apkFileType || 'Any package'}</span>
                        {entry.formFactor && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{entry.formFactor}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`https://play.google.com/store/apps/details?id=${encodeURIComponent(entry.packageName)}`}
                      target="_blank"
                      rel="noreferrer"
                      title="Open Play Store listing"
                      aria-label={`Open Play Store for ${entry.packageName}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditingEntry(entry)}
                      className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCompatibility(entry.id)}
                      aria-label={`Delete ${entry.name || entry.packageName}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {entry.description && (
                  <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                    {entry.description}
                  </p>
                )}

                <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                    <span>Supported Targets</span>
                    <span className="font-mono text-[11px]">{entry.constantName}</span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {entry.targets.map((target, idx) => (
                      <div key={idx} className="py-2 flex items-start justify-between gap-4">
                        <div>
                          <span className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                            {target.version ?? 'Any latest'}
                          </span>
                          <span className="mx-1.5 text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span
                            className={
                              target.isExperimental
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }
                          >
                            {target.isExperimental ? 'Experimental' : 'Confirmed'}
                          </span>
                          {target.minSdk && (
                            <>
                              <span className="mx-1.5 text-slate-400" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-500 tabular-nums">
                                minSdk {target.minSdk}
                              </span>
                            </>
                          )}
                          {target.description && (
                            <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                              {target.description}
                            </div>
                          )}
                        </div>

                        {target.versionCodes && (
                          <div className="text-right font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {Object.entries(target.versionCodes).map(([abi, code]) => (
                              <div key={abi}>
                                {abi}: {code}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingEntry && (
        <CompatibilityEditorModal
          initialEntry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={(saved) => {
            onSaveCompatibility(saved);
            setEditingEntry(null);
          }}
        />
      )}
    </div>
  );
};

interface CompatibilityEditorModalProps {
  initialEntry: CompatibilityEntry;
  onClose: () => void;
  onSave: (entry: CompatibilityEntry) => void;
}

const CompatibilityEditorModal: React.FC<CompatibilityEditorModalProps> = ({
  initialEntry,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<CompatibilityEntry>(initialEntry);
  const [signaturesText, setSignaturesText] = useState(
    (initialEntry.signatures ?? []).join(', ')
  );

  const addTarget = () => {
    const next: AppTarget = {
      version: '1.0.0',
      versionCodes: null,
      isExperimental: false,
      minSdk: 26,
      description: null,
    };
    setDraft({ ...draft, targets: [...draft.targets, next] });
  };

  const updateTarget = (idx: number, patch: Partial<AppTarget>) => {
    setDraft({
      ...draft,
      targets: draft.targets.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    });
  };

  const removeTarget = (idx: number) => {
    setDraft({
      ...draft,
      targets: draft.targets.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sigs = signaturesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSave({
      ...draft,
      packageName: draft.packageName.trim(),
      constantName: draft.constantName.trim() || 'COMPATIBILITY_CUSTOM',
      signatures: sigs.length > 0 ? sigs : null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Edit Compatibility Target
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                App Name
              </label>
              <input
                type="text"
                value={draft.name ?? ''}
                onChange={(e) => setDraft({ ...draft, name: e.target.value || null })}
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Android Package Name
              </label>
              <input
                type="text"
                required
                value={draft.packageName}
                onChange={(e) => setDraft({ ...draft, packageName: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                APK File Type
              </label>
              <select
                value={draft.apkFileType ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    apkFileType: (e.target.value || null) as ApkFileType | null,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="">Unspecified</option>
                <option value="APK">APK</option>
                <option value="APKM">APKM</option>
                <option value="XAPK">XAPK</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Form Factor
              </label>
              <select
                value={draft.formFactor ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    formFactor: (e.target.value || null) as FormFactor | null,
                  })
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="">Mobile / All</option>
                <option value="MOBILE">MOBILE</option>
                <option value="TV">TV (Android TV)</option>
                <option value="WEARABLE">WEARABLE (Wear OS)</option>
                <option value="AUTOMOTIVE">AUTOMOTIVE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Icon Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={draft.appIconColor || '#2563EB'}
                  onChange={(e) => setDraft({ ...draft, appIconColor: e.target.value })}
                  className="h-9 w-10 rounded border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={draft.appIconColor ?? ''}
                  onChange={(e) => setDraft({ ...draft, appIconColor: e.target.value || null })}
                  className="w-full h-9 px-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Constant Name
              </label>
              <input
                type="text"
                value={draft.constantName}
                onChange={(e) => setDraft({ ...draft, constantName: e.target.value })}
                className="w-full h-9 px-2.5 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Valid SHA-256 Signatures (comma-separated, optional)
            </label>
            <input
              type="text"
              value={signaturesText}
              onChange={(e) => setSignaturesText(e.target.value)}
              placeholder="e.g. a1b2c3..."
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Version Targets ({draft.targets.length})
              </span>
              <button
                type="button"
                onClick={addTarget}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Version
              </button>
            </div>

            <div className="space-y-3">
              {draft.targets.map((t, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      value={t.version ?? ''}
                      onChange={(e) =>
                        updateTarget(idx, { version: e.target.value.trim() || null })
                      }
                      placeholder="Version (empty = any)"
                      className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <input
                      type="number"
                      value={t.minSdk ?? ''}
                      onChange={(e) =>
                        updateTarget(idx, {
                          minSdk: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      placeholder="minSdk (e.g. 26)"
                      className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={t.isExperimental}
                        onChange={(e) =>
                          updateTarget(idx, { isExperimental: e.target.checked })
                        }
                      />
                      Experimental
                    </label>
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => removeTarget(idx)}
                        aria-label="Remove target version"
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={t.description ?? ''}
                    onChange={(e) =>
                      updateTarget(idx, { description: e.target.value || null })
                    }
                    placeholder="Version-specific note"
                    className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              Save Compatibility
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
