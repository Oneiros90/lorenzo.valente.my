/**
 * Downloads GitHub and Chess.com data (and their images) into public/data, so
 * the published site never sends visitors to third-party servers.
 *
 *   npm run sync
 *
 * public/data is not in git: the deploy workflow runs this before every build,
 * and a fresh clone needs it once. If a source is unreachable the script exits
 * with an error, so the deploy stops and the site already online stays up.
 * Local files from an earlier run are left untouched.
 */
import { createHash } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const OUT = path.resolve('public/data');
const RETRY_WAITS_MS = [5000, 15000, 30000];
const EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg'
};

const nativeFetch = globalThis.fetch;
globalThis.fetch = (input, init = {}) => {
  const headers = new Headers(init.headers);
  headers.set('User-Agent', 'portfolio-site-sync/1.0');
  const token = process.env.GITHUB_TOKEN;
  if (token && new URL(input).origin === 'https://api.github.com') {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return nativeFetch(input, { ...init, headers });
};

/** Saves a remote image in `dir` and returns its public path, or null. */
async function localImage(url, dir, publicDir) {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const ext = EXTENSIONS[res.headers.get('content-type')?.split(';')[0].trim()];
    if (!res.ok || !ext) throw new Error(`${res.status} ${res.headers.get('content-type')}`);
    const name = `${createHash('sha256').update(url).digest('hex').slice(0, 12)}.${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await res.arrayBuffer()));
    return `${publicDir}/${name}`;
  } catch (error) {
    console.warn(`  image skipped: ${url} (${error.message})`);
    return null;
  }
}

async function withRetries(name, task) {
  for (const wait of RETRY_WAITS_MS) {
    try {
      return await task();
    } catch (error) {
      console.warn(`${name}: ${error.message}, retrying in ${wait / 1000}s`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
  return task();
}

/** Builds one source in a temporary folder and swaps it in only on success. */
async function sync(name, load) {
  const tmp = path.join(OUT, `.${name}-tmp`);
  const file = path.join(OUT, `${name}.json`);
  try {
    await rm(tmp, { recursive: true, force: true });
    await mkdir(tmp, { recursive: true });
    const data = await withRetries(name, () =>
      load((url) => localImage(url, tmp, `/data/${name}`))
    );
    await rm(path.join(OUT, name), { recursive: true, force: true });
    await rename(tmp, path.join(OUT, name));
    await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
    console.log(`${name}: updated`);
  } catch (error) {
    await rm(tmp, { recursive: true, force: true });
    console.error(`${name}: not updated (${error.message})`);
    process.exitCode = 1;
  }
}

const vite = await createServer({
  server: { middlewareMode: true, watch: null },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true }
});

try {
  const { fetchGithubUpstream } = await vite.ssrLoadModule('/src/lib/sync/github.ts');
  const { fetchChessUpstream } = await vite.ssrLoadModule('/src/lib/sync/chess.ts');

  const github = sync('github', async (save) => {
    const { profile, projects } = await fetchGithubUpstream();
    if (profile.followers == null || !projects.length) throw new Error('incomplete GitHub data');
    profile.avatar = await save(profile.avatar);
    for (const project of projects) project.imageUrl = await save(project.imageUrl);
    return { profile, projects };
  });

  const chess = sync('chess', async (save) => {
    const chess = await fetchChessUpstream();
    if (chess.followers == null || !chess.lastGameUrl) throw new Error('incomplete Chess.com data');
    chess.avatar = await save(chess.avatar);
    return chess;
  });

  await Promise.all([github, chess]);
} finally {
  await vite.close();
}
