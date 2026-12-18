import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, Plus, Trash2 } from 'lucide-react';
import type {
  CompatibilityEntry,
  InstructionFilter,
  InstructionFilterType,
  PatchDefinition,
} from '../types/patches';
import { generateKotlinPatchCode } from '../utils/generators';

interface FingerprintInspectorViewProps {
  patches: PatchDefinition[];
  compatibilities: CompatibilityEntry[];
  selectedPatchId: string;
  onSelectPatchId: (id: string) => void;
  onSavePatch: (patch: PatchDefinition) => void;
}

const ACCESS_FLAG_OPTIONS = ['PUBLIC', 'PRIVATE', 'PROTECTED', 'STATIC', 'FINAL'];

export const FingerprintInspectorView: React.FC<FingerprintInspectorViewProps> = ({
  patches,
  compatibilities,
  selectedPatchId,
  onSelectPatchId,
  onSavePatch,
}) => {
  const [copiedKotlin, setCopiedKotlin] = useState(false);

  const activePatch = useMemo(
    () => patches.find((p) => p.id === selectedPatchId) ?? patches[0] ?? null,
    [patches, selectedPatchId]
  );

  if (!activePatch) {
    return (
      <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-10 text-center">
        <Code2 className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100">
          No patches available
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Create a patch in the catalog to configure its Dalvik fingerprint and Smali injection.
        </p>
      </div>
    );
  }

  const fp = activePatch.fingerprint ?? {
    id: `fp-${activePatch.id}`,
    objectName: 'TargetFingerprint',
    definingClass: 'Lcom/example/Target;',
    name: 'targetMethod',
    accessFlags: ['PUBLIC'],
    returnType: 'V',
    parameters: [],
    filters: [],
  };

  const updateFingerprint = (nextFp: typeof fp) => {
    onSavePatch({ ...activePatch, fingerprint: nextFp });
  };

  const addFilter = (type: InstructionFilterType) => {
    const newFilter: InstructionFilter = {
      id: `filter-${Date.now()}`,
      type,
      opcode: type === 'opcode' ? 'MOVE_RESULT' : type === 'fieldAccess' ? 'IGET' : undefined,
      definingClass:
        type === 'fieldAccess' ? 'this' : type === 'methodCall' ? 'Ljava/lang/String;' : undefined,
      name: type === 'methodCall' ? 'equals' : undefined,
      fieldType: type === 'fieldAccess' ? 'Ljava/util/Map;' : undefined,
      stringValue: type === 'string' ? 'showBannerAds' : undefined,
      literalValue: type === 'literal' ? 1337 : undefined,
      matchAfterImmediately: false,
    };
    updateFingerprint({ ...fp, filters: [...fp.filters, newFilter] });
  };

  const updateFilter = (id: string, patch: Partial<InstructionFilter>) => {
    updateFingerprint({
      ...fp,
      filters: fp.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  };

  const removeFilter = (id: string) => {
    updateFingerprint({
      ...fp,
      filters: fp.filters.filter((f) => f.id !== id),
    });
  };

  const kotlinPreview = generateKotlinPatchCode(activePatch, compatibilities);

  const copyKotlin = async () => {
    try {
      await navigator.clipboard.writeText(kotlinPreview);
      setCopiedKotlin(true);
      setTimeout(() => setCopiedKotlin(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Fingerprint &amp; Bytecode Hook Builder
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Match target Dalvik methods via instruction filters, Smali injection, and Java extension hooks.
            </p>
          </div>
          <select
            value={activePatch.id}
            onChange={(e) => onSelectPatchId(e.target.value)}
            aria-label="Select patch to inspect"
            className="h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            {patches.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.isInternal ? '(Internal)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Method Signature &amp; Access Flags
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Fingerprint Object Name
              </label>
              <input
                type="text"
                value={fp.objectName}
                onChange={(e) => updateFingerprint({ ...fp, objectName: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Defining Class Descriptor
              </label>
              <input
                type="text"
                value={fp.definingClass}
                onChange={(e) => updateFingerprint({ ...fp, definingClass: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Method Name
              </label>
              <input
                type="text"
                value={fp.name}
                onChange={(e) => updateFingerprint({ ...fp, name: e.target.value })}
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Return Type (Dalvik)
              </label>
              <input
                type="text"
                value={fp.returnType}
                onChange={(e) => updateFingerprint({ ...fp, returnType: e.target.value })}
                placeholder="Z, V, I, Ljava/lang/String;"
                className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
              Parameters (comma-separated Dalvik descriptors)
            </label>
            <input
              type="text"
              value={fp.parameters.join(', ')}
              onChange={(e) =>
                updateFingerprint({
                  ...fp,
                  parameters: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full h-9 px-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <span className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5">
              Access Flags
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCESS_FLAG_OPTIONS.map((flag) => {
                const active = fp.accessFlags.includes(flag);
                return (
                  <button
                    key={flag}
                    type="button"
                    onClick={() =>
                      updateFingerprint({
                        ...fp,
                        accessFlags: active
                          ? fp.accessFlags.filter((f) => f !== flag)
                          : [...fp.accessFlags, flag],
                      })
                    }
                    className={`px-2.5 py-1 font-mono text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {flag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Instruction Filters ({fp.filters.length})
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['fieldAccess', 'string', 'methodCall', 'opcode', 'literal'] as const).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addFilter(type)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    {type}
                  </button>
                )
              )}
            </div>
          </div>

          {fp.filters.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No instruction filters configured. Matching relies solely on class, method name, and parameters.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
              {fp.filters.map((f, index) => (
                <div key={f.id} className="p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                      {index + 1}. {f.type}
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <input
                          type="checkbox"
                          checked={Boolean(f.matchAfterImmediately)}
                          onChange={(e) =>
                            updateFilter(f.id, { matchAfterImmediately: e.target.checked })
                          }
                        />
                        MatchAfterImmediately
                      </label>
                      <button
                        type="button"
                        onClick={() => removeFilter(f.id)}
                        aria-label="Remove instruction filter"
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(f.type === 'fieldAccess' || f.type === 'opcode') && (
                      <input
                        type="text"
                        value={f.opcode ?? ''}
                        onChange={(e) => updateFilter(f.id, { opcode: e.target.value })}
                        placeholder="Opcode (e.g. IGET, IF_EQ)"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    )}
                    {(f.type === 'fieldAccess' || f.type === 'methodCall') && (
                      <input
                        type="text"
                        value={f.definingClass ?? ''}
                        onChange={(e) => updateFilter(f.id, { definingClass: e.target.value })}
                        placeholder="Defining class"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    )}
                    {f.type === 'fieldAccess' && (
                      <input
                        type="text"
                        value={f.fieldType ?? ''}
                        onChange={(e) => updateFilter(f.id, { fieldType: e.target.value })}
                        placeholder="Field type (e.g. Ljava/util/Map;)"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    )}
                    {f.type === 'methodCall' && (
                      <input
                        type="text"
                        value={f.name ?? ''}
                        onChange={(e) => updateFilter(f.id, { name: e.target.value })}
                        placeholder="Method name (e.g. equals)"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    )}
                    {f.type === 'string' && (
                      <input
                        type="text"
                        value={f.stringValue ?? ''}
                        onChange={(e) => updateFilter(f.id, { stringValue: e.target.value })}
                        placeholder="String constant"
                        className="sm:col-span-3 h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    )}
                    {f.type === 'literal' && (
                      <input
                        type="number"
                        value={f.literalValue ?? 0}
                        onChange={(e) =>
                          updateFilter(f.id, { literalValue: Number(e.target.value) })
                        }
                        placeholder="Numeric literal"
                        className="h-8 px-2.5 font-mono text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Smali Instruction Injection
          </h3>
          <textarea
            rows={4}
            value={activePatch.smaliPatch}
            onChange={(e) => onSavePatch({ ...activePatch, smaliPatch: e.target.value })}
            className="w-full p-3 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="xl:col-span-5 space-y-6">
        <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Generated Morphe Kotlin DSL
            </span>
            <button
              type="button"
              onClick={copyKotlin}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {copiedKotlin ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Kotlin
                </>
              )}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto leading-relaxed bg-slate-50/70 dark:bg-slate-950/70">
            <code>{kotlinPreview}</code>
          </pre>
        </div>

        {activePatch.extensionHook && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Java Extension Hook
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {activePatch.extensionHook.className}
              </span>
            </div>
            <textarea
              rows={10}
              value={activePatch.extensionHook.javaBody}
              onChange={(e) =>
                onSavePatch({
                  ...activePatch,
                  extensionHook: {
                    ...activePatch.extensionHook!,
                    javaBody: e.target.value,
                  },
                })
              }
              className="w-full p-4 font-mono text-xs bg-slate-50/70 dark:bg-slate-950/70 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
