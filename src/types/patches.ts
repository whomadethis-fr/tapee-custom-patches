export type ApkFileType = 'APK' | 'APKM' | 'XAPK';

export type FormFactor = 'MOBILE' | 'TV' | 'WEARABLE' | 'AUTOMOTIVE';

export type SupportedAbi = 'ARM64_V8A' | 'ARMEABI_V7A' | 'X86' | 'X86_64';

export type InstructionFilterType =
  | 'fieldAccess'
  | 'string'
  | 'methodCall'
  | 'opcode'
  | 'literal';

export interface AppTarget {
  version: string | null;
  versionCodes: Record<string, number> | null;
  isExperimental: boolean;
  minSdk: number | null;
  description: string | null;
}

export interface CompatibilityEntry {
  id: string;
  constantName: string;
  packageName: string;
  name: string | null;
  description: string | null;
  apkFileType: ApkFileType | null;
  appIconColor: string | null;
  signatures: string[] | null;
  formFactor: FormFactor | null;
  targets: AppTarget[];
}

export interface PatchOption {
  key: string;
  title: string | null;
  description: string | null;
  required: boolean;
  type: string;
  defaultValue: string | boolean | number | null;
  values: Record<string, string | number | boolean> | null;
}

export interface InstructionFilter {
  id: string;
  type: InstructionFilterType;
  opcode?: string;
  definingClass?: string;
  name?: string;
  fieldType?: string;
  stringValue?: string;
  literalValue?: number;
  matchAfterImmediately?: boolean;
}

export interface FingerprintSpec {
  id: string;
  objectName: string;
  definingClass: string;
  name: string;
  accessFlags: string[];
  returnType: string;
  parameters: string[];
  classFingerprintRef?: string;
  filters: InstructionFilter[];
}

export interface ExtensionHook {
  className: string;
  methodSignature: string;
  javaBody: string;
}

export interface PatchDefinition {
  id: string;
  name: string;
  description: string;
  defaultEnabled: boolean;
  category: string | null;
  isInternal: boolean;
  /** null means Universal patch (applies to any app). */
  compatiblePackageIds: string[] | null;
  dependencies: string[];
  extendWith: string | null;
  extensionHook: ExtensionHook | null;
  fingerprint: FingerprintSpec | null;
  smaliPatch: string;
  options: PatchOption[];
}

export interface ProjectConfig {
  name: string;
  description: string;
  group: string;
  version: string;
  branch: string;
  repoSlug: string;
  author: string;
  contact: string;
  website: string;
  license: string;
  includeAppIcons: boolean;
  bundleDownloadUrl: string;
  bundleSignatureUrl: string;
  bundleCreatedAt: string;
}

export interface PatchWorkspaceState {
  config: ProjectConfig;
  compatibilities: CompatibilityEntry[];
  patches: PatchDefinition[];
}
