import React, { useEffect, useState } from 'react';
import {
  Code2,
  FileCode2,
  Layers,
  Menu,
  Moon,
  Plus,
  Settings,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { CompatibilityView } from './components/CompatibilityView';
import { FingerprintInspectorView } from './components/FingerprintInspectorView';
import { ManifestsView } from './components/ManifestsView';
import { PatchCatalogView } from './components/PatchCatalogView';
import { ProjectConfigView } from './components/ProjectConfigView';
import { SEED_WORKSPACE } from './data/seedData';
import type {
  ApkFileType,
  CompatibilityEntry,
  FormFactor,
  PatchDefinition,
  PatchWorkspaceState,
  ProjectConfig,
} from './types/patches';
import type { JsonPatchList } from './utils/generators';

type ActiveSection =
  | 'catalog'
  | 'compatibility'
  | 'fingerprints'
  | 'manifests'
  | 'settings';

const STORAGE_KEY = 'tapee-custom-patches-workspace-v1';
const THEME_KEY = 'tapee-custom-patches-theme';

function loadWorkspace(): PatchWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_WORKSPACE;
    const parsed = JSON.parse(raw) as PatchWorkspaceState;
    if (!parsed.config || !Array.isArray(parsed.patches) || !Array.isArray(parsed.compatibilities)) {
      return SEED_WORKSPACE;
    }
    return parsed;
  } catch {
    return SEED_WORKSPACE;
  }
}

export function App() {
  const [workspace, setWorkspace] = useState<PatchWorkspaceState>(loadWorkspace);
  const [activeSection, setActiveSection] = useState<ActiveSection>('catalog');
  const [selectedFingerprintPatchId, setSelectedFingerprintPatchId] = useState<string>(
    () => workspace.patches[0]?.id ?? ''
  );
  const [editingPatchId, setEditingPatchId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore quota failures
    }
  }, [workspace]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  const handleSavePatch = (saved: PatchDefinition) => {
    setWorkspace((prev) => {
      const exists = prev.patches.some((p) => p.id === saved.id);
      const nextPatches = exists
        ? prev.patches.map((p) => (p.id === saved.id ? saved : p))
        : [...prev.patches, saved];
      return { ...prev, patches: nextPatches };
    });
  };

  const handleDeletePatch = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      patches: prev.patches
        .filter((p) => p.id !== id)
        .map((p) => ({
          ...p,
          dependencies: p.dependencies.filter((d) => d !== id),
        })),
    }));
  };

  const handleDuplicatePatch = (patch: PatchDefinition) => {
    const copy: PatchDefinition = {
      ...patch,
      id: `patch-${Date.now()}`,
      name: `${patch.name} (Copy)`,
    };
    setWorkspace((prev) => ({ ...prev, patches: [...prev.patches, copy] }));
  };

  const handleSaveCompatibility = (entry: CompatibilityEntry) => {
    setWorkspace((prev) => {
      const exists = prev.compatibilities.some((c) => c.id === entry.id);
      const next = exists
        ? prev.compatibilities.map((c) => (c.id === entry.id ? entry : c))
        : [...prev.compatibilities, entry];
      return { ...prev, compatibilities: next };
    });
  };

  const handleDeleteCompatibility = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      compatibilities: prev.compatibilities.filter((c) => c.id !== id),
      patches: prev.patches.map((p) =>
        p.compatiblePackageIds === null
          ? p
          : {
              ...p,
              compatiblePackageIds: p.compatiblePackageIds.filter((cid) => cid !== id),
            }
      ),
    }));
  };

  const handleUpdateConfig = (nextConfig: ProjectConfig) => {
    setWorkspace((prev) => ({ ...prev, config: nextConfig }));
  };

  const handleResetWorkspace = () => {
    setWorkspace(SEED_WORKSPACE);
    setSelectedFingerprintPatchId(SEED_WORKSPACE.patches[0]?.id ?? '');
  };

  const handleImportPatchesList = (imported: JsonPatchList) => {
    const compatMap = new Map<string, CompatibilityEntry>();
    const importedPatches: PatchDefinition[] = imported.patches.map((jp, idx) => {
      let compatIds: string[] | null = null;
      if (jp.compatiblePackages !== null) {
        compatIds = jp.compatiblePackages.map((cp) => {
          const key = `${cp.packageName}::${cp.formFactor ?? ''}`;
          let existing = compatMap.get(key);
          if (!existing) {
            existing = {
              id: `compat-imp-${compatMap.size + 1}-${Date.now()}`,
              constantName: `COMPAT_${cp.packageName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`,
              packageName: cp.packageName,
              name: cp.name,
              description: cp.description,
              apkFileType: (cp.apkFileType as ApkFileType | null) ?? null,
              appIconColor: cp.appIconColor,
              signatures: cp.signatures,
              formFactor: (cp.formFactor as FormFactor | null) ?? null,
              targets: cp.targets,
            };
            compatMap.set(key, existing);
          }
          return existing.id;
        });
      }

      return {
        id: `patch-imp-${idx}-${Date.now()}`,
        name: jp.name,
        description: jp.description ?? '',
        defaultEnabled: jp.default,
        category: jp.category,
        isInternal: false,
        compatiblePackageIds: compatIds,
        dependencies: [],
        extendWith: null,
        extensionHook: null,
        fingerprint: null,
        smaliPatch: 'return-void',
        options: jp.options.map((o) => ({
          key: o.key,
          title: o.title,
          description: o.description,
          required: o.required,
          type: o.type,
          defaultValue: o.default,
          values: o.values,
        })),
      };
    });

    setWorkspace((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        version: imported.version || prev.config.version,
      },
      compatibilities: Array.from(compatMap.values()),
      patches: importedPatches,
    }));
  };

  const navItems: Array<{
    id: ActiveSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'catalog', label: 'Patch Catalog', icon: Layers },
    { id: 'compatibility', label: 'Target Apps', icon: Smartphone },
    { id: 'fingerprints', label: 'Fingerprints', icon: Code2 },
    { id: 'manifests', label: 'Manifests & Docs', icon: FileCode2 },
    { id: 'settings', label: 'Project Config', icon: Settings },
  ];

  const activeTitle =
    navItems.find((n) => n.id === activeSection)?.label ?? 'Patch Catalog';

  const navigateTo = (section: ActiveSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-14 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              Tapee Custom Patches
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
            <div className="font-medium text-slate-700 dark:text-slate-300 truncate">
              {workspace.config.name}
            </div>
            <div className="font-mono text-[11px] truncate">
              v{workspace.config.version} · {workspace.config.branch}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <span>{isDark ? 'Dark Theme' : 'Light Theme'}</span>
            {isDark ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
              <span className="truncate">{workspace.config.repoSlug}</span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                {activeTitle}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveSection('catalog');
              setEditingPatchId('__new__');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Patch
          </button>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {activeSection === 'catalog' && (
            <PatchCatalogView
              patches={workspace.patches}
              compatibilities={workspace.compatibilities}
              onSavePatch={handleSavePatch}
              onDeletePatch={handleDeletePatch}
              onDuplicatePatch={handleDuplicatePatch}
              onInspectFingerprint={(patchId) => {
                setSelectedFingerprintPatchId(patchId);
                setActiveSection('fingerprints');
              }}
              editingPatchId={editingPatchId}
              onSetEditingPatchId={setEditingPatchId}
            />
          )}

          {activeSection === 'compatibility' && (
            <CompatibilityView
              compatibilities={workspace.compatibilities}
              onSaveCompatibility={handleSaveCompatibility}
              onDeleteCompatibility={handleDeleteCompatibility}
            />
          )}

          {activeSection === 'fingerprints' && (
            <FingerprintInspectorView
              patches={workspace.patches}
              compatibilities={workspace.compatibilities}
              selectedPatchId={selectedFingerprintPatchId}
              onSelectPatchId={setSelectedFingerprintPatchId}
              onSavePatch={handleSavePatch}
            />
          )}

          {activeSection === 'manifests' && (
            <ManifestsView
              config={workspace.config}
              patches={workspace.patches}
              compatibilities={workspace.compatibilities}
              onImportPatchesList={handleImportPatchesList}
            />
          )}

          {activeSection === 'settings' && (
            <ProjectConfigView
              config={workspace.config}
              onUpdateConfig={handleUpdateConfig}
              onResetWorkspace={handleResetWorkspace}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
