import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Layers,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CompatibilityEntry,
  PatchDefinition,
  PatchOption,
} from '../types/patches';

interface PatchCatalogViewProps {
  patches: PatchDefinition[];
  compatibilities: CompatibilityEntry[];
  onSavePatch: (patch: PatchDefinition) => void;
  onDeletePatch: (id: string) => void;
  onDuplicatePatch: (patch: PatchDefinition) => void;
  onInspectFingerprint: (patchId: string) => void;
  editingPatchId: string | null;
  onSetEditingPatchId: (id: string | null) => void;
}

type FilterMode = 'all' | 'default' | 'universal' | 'internal';

export const PatchCatalogView: React.FC<PatchCatalogViewProps> = ({
  patches,
  compatibilities,
  onSavePatch,
  onDeletePatch,
  onDuplicatePatch,
  onInspectFingerprint,
  editingPatchId,
  onSetEditingPatchId,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [selectedAppId, setSelectedAppId] = useState<string>('all');

  const compatById = useMemo(
    () => new Map(compatibilities.map((c) => [c.id, c])),
    [compatibilities]
  );

  const filteredPatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patches.filter((patch) => {
      if (filterMode === 'default' && (!patch.defaultEnabled || patch.isInternal)) {
        return false;
      }
      if (filterMode === 'universal' && patch.compatiblePackageIds !== null) {
        return false;
      }
      if (filterMode === 'internal' && !patch.isInternal) {
        return false;
      }
      if (selectedAppId !== 'all') {
        if (selectedAppId === 'universal') {
          if (patch.compatiblePackageIds !== null) return false;
        } else if (
          !patch.compatiblePackageIds ||
          !patch.compatiblePackageIds.includes(selectedAppId)
        ) {
          return false;
        }
      }
      if (!query) return true;
      const appNames = (patch.compatiblePackageIds ?? [])
        .map((id) => {
          const c = compatById.get(id);
          return c ? `${c.name ?? ''} ${c.packageName}` : '';
        })
        .join(' ')
        .toLowerCase();
      return (
        patch.name.toLowerCase().includes(query) ||
        patch.description.toLowerCase().includes(query) ||
        (patch.category ?? '').toLowerCase().includes(query) ||
        appNames.includes(query)
      );
    });
  }, [patches, filterMode, selectedAppId, search, compatById]);

  const publicCount = patches.filter((p) => !p.isInternal).length;
  const defaultCount = patches.filter((p) => p.defaultEnabled && !p.isInternal).length;
  const universalCount = patches.filter((p) => p.compatiblePackageIds === null && !p.isInternal).length;
  const internalCount = patches.filter((p) => p.isInternal).length;

  const editingPatch = useMemo(() => {
    if (!editingPatchId) return null;
    if (editingPatchId === '__new__') {
      return {
        id: `patch-${Date.now()}`,
        name: '',
        description: '',
        defaultEnabled: true,
        category: null,
        isInternal: false,
        compatiblePackageIds: compatibilities[0] ? [compatibilities[0].id] : null,
        dependencies: [],
        extendWith: null,
        extensionHook: null,
        fingerprint: {
          id: `fp-${Date.now()}`,
          objectName: 'CustomFingerprint',
          definingClass: 'Lcom/example/app/TargetClass;',
          name: 'targetMethod',
          accessFlags: ['PUBLIC'],
          returnType: 'V',
          parameters: [],
          filters: [],
        },
        smaliPatch: 'return-void',
        options: [],
      } satisfies PatchDefinition;
    }
    return patches.find((p) => p.id === editingPatchId) ?? null;
  }, [editingPatchId, patches, compatibilities]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Exported Patches</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {publicCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Enabled by Default</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {defaultCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Universal Scope</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {universalCount}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Internal Dependencies</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            {internalCount}
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800">
            {(
              [
                ['all', 'All'],
                ['default', 'Default'],
                ['universal', 'Universal'],
                ['internal', 'Internal'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMode(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filterMode === key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            aria-label="Filter by target app"
            className="h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          >
            <option value="all">All Target Apps</option>
            <option value="universal">Universal Only</option>
            {compatibilities.map((compat) => (
              <option key={compat.id} value={compat.id}>
                {compat.name || compat.packageName} ({compat.apkFileType || 'Any'})
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patch name, category, package..."
            className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          />
        </div>
      </div>

      {filteredPatches.length === 0 ? (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-10 text-center">
          <Layers className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
            No patches match the current filter
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Adjust your search query or create a new patch definition for your target APK.
          </p>
          <button
            type="button"
            onClick={() => onSetEditingPatchId('__new__')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Create Patch
          </button>
        </div>
      ) : (
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Patch &amp; Description</th>
                  <th className="py-2.5 px-4">Compatible Targets</th>
                  <th className="py-2.5 px-4">State</th>
                  <th className="py-2.5 px-4 text-right">Options</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredPatches.map((patch) => {
                  const targets =
                    patch.compatiblePackageIds === null
                      ? null
                      : patch.compatiblePackageIds
                          .map((id) => compatById.get(id))
                          .filter((c): c is CompatibilityEntry => Boolean(c));

                  return (
                    <tr
                      key={patch.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 align-top max-w-md">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {patch.name}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {patch.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                          <span>{patch.category || 'Uncategorized'}</span>
                          {patch.extendWith && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px]">{patch.extendWith}</span>
                            </>
                          )}
                          {patch.dependencies.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {patch.dependencies.length} dep
                                {patch.dependencies.length === 1 ? '' : 's'}
                              </span>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        {targets === null ? (
                          <div className="text-xs text-slate-700 dark:text-slate-300">
                            Universal · Any Android app
                          </div>
                        ) : targets.length === 0 ? (
                          <div className="text-xs text-amber-700 dark:text-amber-400">
                            No compatibility targets linked
                          </div>
                        ) : (
                          <div className="space-y-1">
                            {targets.map((t) => (
                              <div
                                key={t.id}
                                className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-xs shrink-0 border border-slate-300 dark:border-slate-700"
                                  style={{ backgroundColor: t.appIconColor || '#64748b' }}
                                  aria-hidden="true"
                                />
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                  {t.name || t.packageName}
                                </span>
                                <span aria-hidden="true" className="text-slate-400">
                                  ·
                                </span>
                                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                  {t.packageName}
                                </span>
                                {t.apkFileType && (
                                  <>
                                    <span aria-hidden="true" className="text-slate-400">
                                      ·
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400">
                                      {t.apkFileType}
                                    </span>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        {patch.isInternal ? (
                          <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                            Internal only
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onSavePatch({ ...patch, defaultEnabled: !patch.defaultEnabled })
                            }
                            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              patch.defaultEnabled
                                ? 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-800'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                          >
                            {patch.defaultEnabled ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Default on
                              </>
                            ) : (
                              <>
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                                Opt-in
                              </>
                            )}
                          </button>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top text-right tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {patch.options.length}
                      </td>

                      <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectFingerprint(patch.id)}
                            className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                          >
                            Fingerprint
                          </button>
                          <button
                            type="button"
                            onClick={() => onSetEditingPatchId(patch.id)}
                            title="Edit patch"
                            aria-label={`Edit ${patch.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicatePatch(patch)}
                            title="Duplicate patch"
                            aria-label={`Duplicate ${patch.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePatch(patch.id)}
                            title="Delete patch"
                            aria-label={`Delete ${patch.name}`}
                            className="p-1.5 rounded-md text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingPatch && (
        <PatchEditorModal
          initialPatch={editingPatch}
          compatibilities={compatibilities}
          allPatches={patches}
          onClose={() => onSetEditingPatchId(null)}
          onSave={(saved) => {
            onSavePatch(saved);
            onSetEditingPatchId(null);
          }}
        />
      )}
    </div>
  );
};

interface PatchEditorModalProps {
  initialPatch: PatchDefinition;
  compatibilities: CompatibilityEntry[];
  allPatches: PatchDefinition[];
  onClose: () => void;
  onSave: (patch: PatchDefinition) => void;
}

const PatchEditorModal: React.FC<PatchEditorModalProps> = ({
  initialPatch,
  compatibilities,
  allPatches,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<PatchDefinition>(initialPatch);
  const [error, setError] = useState<string | null>(null);

  const isUniversal = draft.compatiblePackageIds === null;

  const toggleCompat = (id: string) => {
    const current = draft.compatiblePackageIds ?? [];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    setDraft({ ...draft, compatiblePackageIds: next });
  };

  const toggleDependency = (id: string) => {
    const next = draft.dependencies.includes(id)
      ? draft.dependencies.filter((d) => d !== id)
      : [...draft.dependencies, id];
    setDraft({ ...draft, dependencies: next });
  };

  const addOption = () => {
    const nextOpt: PatchOption = {
      key: `option_${draft.options.length + 1}`,
      title: 'Custom Option',
      description: '',
      required: false,
      type: 'kotlin.String',
      defaultValue: '',
      values: null,
    };
    setDraft({ ...draft, options: [...draft.options, nextOpt] });
  };

  const updateOption = (index: number, patchOpt: Partial<PatchOption>) => {
    const next = draft.options.map((o, idx) => (idx === index ? { ...o, ...patchOpt } : o));
    setDraft({ ...draft, options: next });
  };

  const removeOption = (index: number) => {
    setDraft({ ...draft, options: draft.options.filter((_, idx) => idx !== index) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Patch name is required.');
      return;
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      category: draft.category?.trim() ? draft.category.trim() : null,
      extendWith: draft.extendWith?.trim() ? draft.extendWith.trim() : null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patch-editor-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="patch-editor-title"
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {draft.name ? `Edit ${draft.name}` : 'Create Patch Definition'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="p-3 text-xs font-medium rounded-md bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Patch Name
              </label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Hide Sponsor Banners"
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category (optional)
              </label>
              <input
                type="text"
                value={draft.category ?? ''}
                onChange={(e) => setDraft({ ...draft, category: e.target.value || null })}
                placeholder="Ads, Layout, Privacy..."
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder="Describe what bytecode behavior this patch modifies."
              className="w-full p-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.defaultEnabled}
                onChange={(e) => setDraft({ ...draft, defaultEnabled: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Enabled by default in Morphe Manager
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isInternal}
                onChange={(e) => setDraft({ ...draft, isInternal: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              Internal patch (hidden from list)
            </label>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Compatible Packages
              </span>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isUniversal}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      compatiblePackageIds: e.target.checked ? null : [],
                    })
                  }
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Universal patch (null compatiblePackages)
              </label>
            </div>

            {!isUniversal && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {compatibilities.map((c) => {
                  const selected = draft.compatiblePackageIds?.includes(c.id) ?? false;
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        selected
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleCompat(c.id)}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span className="truncate font-medium">{c.name || c.packageName}</span>
                      <span className="font-mono text-[11px] text-slate-400 ml-auto">
                        {c.apkFileType || 'Any'}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Extension Archive (`extendWith`)
              </label>
              <input
                type="text"
                value={draft.extendWith ?? ''}
                onChange={(e) => setDraft({ ...draft, extendWith: e.target.value || null })}
                placeholder="extensions/extension.mpe"
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Patch Dependencies
              </label>
              <div className="flex flex-wrap gap-2">
                {allPatches
                  .filter((p) => p.id !== draft.id)
                  .map((p) => {
                    const active = draft.dependencies.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleDependency(p.id)}
                        className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                {allPatches.filter((p) => p.id !== draft.id).length === 0 && (
                  <span className="text-xs text-slate-400">No other patches available</span>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Patch Options ({draft.options.length})
              </span>
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Option
              </button>
            </div>

            {draft.options.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No configurable runtime options declared for this patch.
              </p>
            ) : (
              <div className="space-y-3">
                {draft.options.map((opt, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={opt.key}
                        onChange={(e) => updateOption(idx, { key: e.target.value })}
                        placeholder="key"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        value={opt.title ?? ''}
                        onChange={(e) => updateOption(idx, { title: e.target.value || null })}
                        placeholder="Display title"
                        className="h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={opt.type}
                          onChange={(e) => updateOption(idx, { type: e.target.value })}
                          className="flex-1 h-8 px-2 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                        >
                          <option value="kotlin.String">kotlin.String</option>
                          <option value="kotlin.Boolean">kotlin.Boolean</option>
                          <option value="kotlin.Int">kotlin.Int</option>
                          <option value="kotlin.collections.List<kotlin.String>">
                            List&lt;String&gt;
                          </option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeOption(idx)}
                          aria-label="Remove option"
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={opt.description ?? ''}
                        onChange={(e) =>
                          updateOption(idx, { description: e.target.value || null })
                        }
                        placeholder="Option description"
                        className="h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        value={opt.defaultValue === null ? '' : String(opt.defaultValue)}
                        onChange={(e) =>
                          updateOption(idx, {
                            defaultValue: e.target.value === '' ? null : e.target.value,
                          })
                        }
                        placeholder="Default value"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Save Patch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
