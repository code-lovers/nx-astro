import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { workspaceRoot } from '@nx/devkit';
import { startLocalRegistry } from '@nx/js/plugins/jest/local-registry';
import { releasePublish, releaseVersion } from 'nx/release';

const MANIFEST_PATH = join(workspaceRoot, 'packages/nx-astro/package.json');

// releaseVersion writes 0.0.0-e2e into the package.json of the plugin.
// The registry needs it only to publish, so the file gets its version back.
const publishE2eVersion = async () => {
  const manifest = readFileSync(MANIFEST_PATH, 'utf-8');
  try {
    await releaseVersion({
      specifier: '0.0.0-e2e',
      stageChanges: false,
      gitCommit: false,
      gitTag: false,
      firstRelease: true,
      versionActionsOptionsOverrides: { skipLockFileUpdate: true },
    });
    await releasePublish({ tag: 'e2e', firstRelease: true });
  } finally {
    writeFileSync(MANIFEST_PATH, manifest);
  }
};

// Vitest calls the returned function as the teardown after the test run.
export default async () => {
  const stopLocalRegistry = await startLocalRegistry({
    localRegistryTarget: '@code-lovers/source:local-registry',
    storage: './tmp/local-registry/storage',
    verbose: false,
  });
  try {
    await publishE2eVersion();
  } catch (error) {
    stopLocalRegistry();
    throw error;
  }
  return stopLocalRegistry;
};
