import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';

function within(root, value) {
  const base = resolve(root);
  const target = resolve(root, value);
  return target === base || target.startsWith(`${base}${sep}`);
}

async function sha256(path) {
  return new Promise((resolveHash, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(path);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', () => reject(new Error('CANDIDATE_FILE_UNAVAILABLE')));
    stream.on('end', () => resolveHash(hash.digest('hex').toUpperCase()));
  });
}

export async function verifyCandidate(suite, candidate, repoRoot) {
  const manifestPath = resolve(repoRoot, candidate.manifestPath);
  const archivePath = resolve(repoRoot, candidate.archivePath);
  if (!within(repoRoot, manifestPath) || !within(repoRoot, archivePath)) throw new Error('CANDIDATE_ARTIFACT_PATH_INVALID');
  if (await sha256(manifestPath) !== candidate.manifestSha256 || await sha256(archivePath) !== candidate.sha256) {
    throw new Error('CANDIDATE_ARTIFACT_SHA_MISMATCH');
  }
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.task !== candidate.task || manifest.state !== candidate.state || manifest.state !== 'ISOLATED_TESTED_NOT_APPLIED') {
    throw new Error('CANDIDATE_MANIFEST_STATE_MISMATCH');
  }
  if (!candidate.sourceRoot || resolve(manifest.isolatedRoot).toLowerCase() !== resolve(candidate.sourceRoot).toLowerCase()) {
    throw new Error('CANDIDATE_SOURCE_ROOT_MISMATCH');
  }
  const candidateRoot = dirname(manifest.isolatedRoot);
  for (const file of manifest.files ?? []) {
    const sourcePath = resolve(candidateRoot, file.path);
    if (!within(candidateRoot, sourcePath) || await sha256(sourcePath) !== file.candidateSha256) {
      throw new Error('CANDIDATE_SOURCE_SHA_MISMATCH');
    }
  }
  if (!Array.isArray(manifest.files) || manifest.files.length !== candidate.expectedSourceFiles) {
    throw new Error('CANDIDATE_SOURCE_MANIFEST_INVALID');
  }
  return { manifestSha256: candidate.manifestSha256, artifactSha256: candidate.sha256, sourceFilesVerified: manifest.files.length };
}
