import type { PatchWorkspaceState } from '../types/patches';

export const SEED_WORKSPACE: PatchWorkspaceState = {
  config: {
    name: 'Tapee Custom Patches',
    description: 'Patches for apps I like',
    group: 'app.template',
    version: '1.0.0',
    branch: 'main',
    repoSlug: 'whomadethis-fr/tapee-custom-patches',
    author: 'Awesome dev',
    contact: 'na',
    website: 'na',
    license: 'GPLv3',
    includeAppIcons: false,
    bundleDownloadUrl:
      'https://github.com/whomadethis-fr/tapee-custom-patches/releases/download/v1.0.0/patches-1.0.0.mpp',
    bundleSignatureUrl: '',
    bundleCreatedAt: '2026-12-17T17:30:00Z',
  },
  compatibilities: [
    {
      id: 'compat-xyz-apk',
      constantName: 'COMPATIBILITY_EXAMPLE',
      packageName: 'com.example.app',
      name: 'XYZ app',
      description: 'Standard APK target definition for XYZ app.',
      apkFileType: 'APK',
      appIconColor: '#FF0045',
      signatures: null,
      formFactor: null,
      targets: [
        {
          version: '2.0.0',
          versionCodes: null,
          isExperimental: false,
          minSdk: null,
          description: 'Confirmed working release on APKMirror/UpToDown',
        },
        {
          version: '1.0.2',
          versionCodes: null,
          isExperimental: false,
          minSdk: null,
          description: 'Baseline supported version',
        },
      ],
    },
    {
      id: 'compat-xyz-apkm',
      constantName: 'COMPATIBILITY_EXAMPLE_2',
      packageName: 'com.example.app',
      name: 'XYZ app (Split Bundle)',
      description: 'APKM target with experimental wildcard version support.',
      apkFileType: 'APKM',
      appIconColor: '#00FF45',
      signatures: null,
      formFactor: null,
      targets: [
        {
          version: null,
          versionCodes: null,
          isExperimental: true,
          minSdk: null,
          description: 'Any future version supported experimentally',
        },
        {
          version: '1.0.2',
          versionCodes: null,
          isExperimental: false,
          minSdk: null,
          description: 'Confirmed 100% working',
        },
      ],
    },
    {
      id: 'compat-xyz-abi',
      constantName: 'COMPATIBILITY_EXAMPLE_3',
      packageName: 'com.example.app',
      name: 'XYZ app (ABI Restricted)',
      description: 'Version code restricted target for multi-architecture APKM releases.',
      apkFileType: 'APKM',
      appIconColor: '#00FF45',
      signatures: null,
      formFactor: null,
      targets: [
        {
          version: '1.0.5',
          versionCodes: {
            ARM64_V8A: 584009457,
            ARMEABI_V7A: 584119423,
          },
          isExperimental: false,
          minSdk: 26,
          description: 'Requires exact ABI version code match',
        },
      ],
    },
  ],
  patches: [
    {
      id: 'patch-example',
      name: 'Example Patch',
      description: 'Example patch to start with.',
      defaultEnabled: true,
      category: null,
      isInternal: false,
      compatiblePackageIds: ['compat-xyz-apk'],
      dependencies: ['patch-internal'],
      extendWith: 'extensions/extension.mpe',
      extensionHook: {
        className: 'app.template.extension.ExamplePatch',
        methodSignature: 'public static boolean showAds()',
        javaBody: `package app.template.extension;

@SuppressWarnings("unused")
public class ExamplePatch {

    public static boolean showAds() {
        // Complex Java logic goes here.
        // Simple patches that override with fixed values do not need to use or call extension code.
        return false;
    }
}`,
      },
      fingerprint: {
        id: 'fp-ad-loader',
        objectName: 'AdLoaderFingerprint',
        definingClass: 'Lcom/some/app/ads/AdsLoader;',
        name: 'showAds',
        accessFlags: ['PUBLIC', 'FINAL'],
        returnType: 'Z',
        parameters: ['Ljava/lang/String;', 'I', 'L'],
        filters: [
          {
            id: 'f-1',
            type: 'fieldAccess',
            opcode: 'IGET',
            definingClass: 'this',
            fieldType: 'Ljava/util/Map;',
          },
          {
            id: 'f-2',
            type: 'string',
            stringValue: 'showBannerAds',
          },
          {
            id: 'f-3',
            type: 'methodCall',
            definingClass: 'Ljava/lang/String;',
            name: 'equals',
          },
          {
            id: 'f-4',
            type: 'opcode',
            opcode: 'MOVE_RESULT',
            matchAfterImmediately: true,
          },
          {
            id: 'f-5',
            type: 'literal',
            literalValue: 1337,
          },
          {
            id: 'f-6',
            type: 'opcode',
            opcode: 'IF_EQ',
          },
        ],
      },
      smaliPatch: `invoke-static {}, Lapp/template/extension/ExamplePatch;->showAds()Z
move-result v0
return v0`,
      options: [],
    },
    {
      id: 'patch-internal',
      name: 'Internal Ad Loader Override',
      description:
        'Internal patch that is not shown in Morphe Manager or CLI patch list, but is required for dependent patches to function.',
      defaultEnabled: true,
      category: 'Internal',
      isInternal: true,
      compatiblePackageIds: null,
      dependencies: [],
      extendWith: null,
      extensionHook: null,
      fingerprint: {
        id: 'fp-internal-unrelated',
        objectName: 'UnrelatedMethodFingerprint',
        definingClass: 'Lcom/some/app/ads/AdsLoader;',
        name: 'unrelatedMethod',
        accessFlags: [],
        returnType: 'V',
        parameters: ['Ljava/lang/String;'],
        classFingerprintRef: 'AdLoaderFingerprint',
        filters: [],
      },
      smaliPatch: `const-string p1, "dummy.value.overide"`,
      options: [],
    },
  ],
};
