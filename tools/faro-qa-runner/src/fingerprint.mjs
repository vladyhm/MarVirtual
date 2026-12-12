import { createHash } from 'node:crypto';

export async function fingerprintRuntimeScripts(candidateUrl, observedSources = []) {
  const origin = new URL(candidateUrl).origin;
  const response = await fetch(new URL('/login', origin), { signal: AbortSignal.timeout(10000) });
  if (response.status !== 200) throw new Error('CANDIDATE_LOGIN_HTTP_UNEXPECTED');
  const html = await response.text();
  const sources = [...new Set([
    ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/giu)].map((match) => match[1]),
    ...observedSources,
  ])];
  if (!sources.length || sources.length > 30) throw new Error('CANDIDATE_RUNTIME_ASSETS_INVALID');
  const assets = [];
  let externalScriptsBlocked = 0;
  const assetPaths = new Set();
  const queryVariants = new Map();
  for (const source of sources) {
    const assetUrl = new URL(source, origin);
    if (assetUrl.origin !== origin) { externalScriptsBlocked += 1; continue; }
    assetUrl.hash = '';
    let assetPath = assetUrl.pathname;
    const sourceRootMarker = '/MarVirtualWeb/';
    const sourceRootIndex = assetPath.toLowerCase().indexOf(sourceRootMarker.toLowerCase());
    if (assetPath.startsWith('/@fs/') && sourceRootIndex >= 0) {
      assetPath = `/@fs/${assetPath.slice(sourceRootIndex + sourceRootMarker.length)}`;
    }
    if (assetUrl.search) {
      const variant = (queryVariants.get(assetPath) ?? 0) + 1;
      queryVariants.set(assetPath, variant);
      assetPath += `?variant-${variant}`;
    }
    if (assetPaths.has(assetPath)) continue;
    assetPaths.add(assetPath);
    const asset = await fetch(assetUrl, { signal: AbortSignal.timeout(10000) });
    if (asset.status !== 200) throw new Error('CANDIDATE_RUNTIME_ASSET_HTTP_UNEXPECTED');
    const bytes = Buffer.from(await asset.arrayBuffer());
    if (bytes.length > 8 * 1024 * 1024) throw new Error('CANDIDATE_RUNTIME_ASSET_TOO_LARGE');
    assets.push({ path: assetPath, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() });
  }
  return { assets: assets.sort((a, b) => a.path.localeCompare(b.path)), externalScriptsBlocked };
}
