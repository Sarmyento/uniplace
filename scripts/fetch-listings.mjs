/**
 * Busca feed XML de listings (P4 CRM) → .cache/listings.xml (nunca é publicado).
 * Sem LISTINGS_FEED_URL: usa data/listings-mock.xml só em desenvolvimento local;
 * em CI/Pages o build falha, para não publicar imóveis de exemplo.
 *
 * Uso: node scripts/fetch-listings.mjs
 * Local: coloque LISTINGS_FEED_URL em `.env` (gitignored).
 */
import { copyFile, mkdir, writeFile, access, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { grafiasDivergentes } from '../src/lib/bairros.mjs';

async function loadDotEnv() {
  try {
    const raw = await readFile(resolve(process.cwd(), '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    /* .env opcional */
  }
}

await loadDotEnv();

const destinationPath = resolve(process.cwd(), '.cache/listings.xml');
const mockPath = resolve(process.cwd(), 'data/listings-mock.xml');
const feedUrl = process.env.LISTINGS_FEED_URL?.trim();

async function ensureOutputDir() {
  await mkdir(dirname(destinationPath), { recursive: true });
}

/** Cloudflare Pages define CF_PAGES=1. */
const isCiOrPages =
  process.env.CF_PAGES === '1' || process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';

async function useMock(reason) {
  if (isCiOrPages) {
    console.error(`[listings] FATAL: ${reason}. Sem mock em CI/Pages.`);
    process.exitCode = 1;
    return;
  }
  await ensureOutputDir();
  try {
    await access(mockPath);
  } catch {
    console.warn(`[listings] ${reason}. Mock ausente (${mockPath}); skip.`);
    return;
  }
  await copyFile(mockPath, destinationPath);
  console.warn(`[listings] ${reason}. Using mock feed at data/listings-mock.xml.`);
}

async function fetchRemoteFeed(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`.trim());
  }

  const xmlContent = await response.text();
  if (!xmlContent.trim()) {
    throw new Error('Empty feed response');
  }

  if (/source="mock-dev"/.test(xmlContent)) {
    throw new Error('Remote feed looks like mock-dev; refusing to publish');
  }

  await ensureOutputDir();
  await writeFile(destinationPath, xmlContent, 'utf8');
  const count = (xmlContent.match(/<listing\b/g) || []).length;
  console.log(`[listings] Feed fetched to .cache/listings.xml (${count} listings).`);

  const bairros = [...xmlContent.matchAll(/<neighborhood>([\s\S]*?)<\/neighborhood>/g)].map((m) => m[1].trim());
  for (const grafias of grafiasDivergentes(bairros)) {
    console.warn(`[listings] Bairro escrito de formas diferentes (corrigir no CRM): ${grafias.join(' | ')}`);
  }
}

async function main() {
  if (!feedUrl) {
    await useMock('LISTINGS_FEED_URL not set');
    return;
  }

  try {
    await fetchRemoteFeed(feedUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    await useMock(`Failed to fetch remote feed (${message})`);
  }
}

main().catch(async (error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[listings] Unexpected error: ${message}`);
  process.exitCode = 1;
});
