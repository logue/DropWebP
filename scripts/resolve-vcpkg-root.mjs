import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/**
 * Candidate vcpkg installation directories probed when `VCPKG_ROOT` is unset.
 */
const VCPKG_ROOT_CANDIDATES = [
  join(homedir(), 'vcpkg'),
  join(homedir(), 'Developer', 'vcpkg'),
  process.platform === 'win32' ? 'C:/vcpkg' : '/opt/vcpkg'
];

/**
 * Ensures `VCPKG_ROOT` is set in the given environment.
 *
 * Every native `-sys` crate (logue-jpegli-sys, libavif-sys, ...) probes vcpkg
 * from its own build script, so the variable has to be present in the Cargo
 * process environment rather than being set from one crate's build.rs.
 * An explicitly configured `VCPKG_ROOT` is always kept.
 *
 * @param {NodeJS.ProcessEnv} env Environment object to update in place.
 * @returns {string | undefined} The resolved vcpkg root, or undefined when none was found.
 * @example
 * const env = { ...process.env };
 * resolveVcpkgRoot(env);
 */
export const resolveVcpkgRoot = env => {
  if (env.VCPKG_ROOT) {
    return env.VCPKG_ROOT;
  }

  const found = VCPKG_ROOT_CANDIDATES.find(dir =>
    existsSync(join(dir, process.platform === 'win32' ? 'vcpkg.exe' : 'vcpkg'))
  );

  if (found) {
    env.VCPKG_ROOT = found;
    console.log(`  VCPKG_ROOT=${found} (auto-detected)`);
  } else {
    console.warn('VCPKG_ROOT is not set and no vcpkg installation was found.');
  }

  return found;
};
