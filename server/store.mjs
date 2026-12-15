import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const DEFAULT_DATA_PATH = path.join(ROOT_DIR, 'default-data.json');
export const SCHEMA_VERSION = 2;

export function getDataFilePath() {
  return process.env.DATA_FILE || path.join(ROOT_DIR, 'data', 'bio-data.json');
}

export function loadDefaultData() {
  const raw = fs.readFileSync(DEFAULT_DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Ensures /app/data/bio-data.json exists and conforms to schemaVersion 2.
 * When Dokploy mounts an older v1 volume, backs it up safely to bio-data.v1.bak.json
 * and seeds clean v2 data automatically so legacy sample data is cleared cleanly.
 */
export function ensureDataInitialized() {
  const dataFile = getDataFilePath();
  const dir = path.dirname(dataFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let needsFreshSeed = false;
  if (!fs.existsSync(dataFile)) {
    needsFreshSeed = true;
  } else {
    try {
      const existing = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
      if (!existing || existing.schemaVersion !== SCHEMA_VERSION) {
        const backupFile = path.join(dir, `bio-data.v1.bak.${Date.now()}.json`);
        fs.copyFileSync(dataFile, backupFile);
        console.log(`[store] Legacy v1 data backed up to ${path.basename(backupFile)}; resetting to clean v2 schema.`);
        needsFreshSeed = true;
      }
    } catch {
      needsFreshSeed = true;
    }
  }

  if (needsFreshSeed) {
    const fresh = loadDefaultData();
    fresh.stats = {
      totalViews: 0,
      lastUpdated: new Date().toISOString(),
    };
    saveBioData(fresh);
  }
}

export function getBioData() {
  const dataFile = getDataFilePath();
  if (!fs.existsSync(dataFile)) {
    ensureDataInitialized();
  }
  return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
}

export function saveBioData(data) {
  const dataFile = getDataFilePath();
  const dir = path.dirname(dataFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  data.schemaVersion = SCHEMA_VERSION;
  data.stats = {
    ...(data.stats || { totalViews: 0 }),
    lastUpdated: new Date().toISOString(),
  };
  const tmpFile = `${dataFile}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpFile, dataFile);
  return data;
}

export function resetToDefaultData() {
  const fresh = loadDefaultData();
  fresh.stats = {
    totalViews: 0,
    lastUpdated: new Date().toISOString(),
  };
  return saveBioData(fresh);
}

export function isValidUrlScheme(str, { allowHash = true } = {}) {
  if (!str) return false;
  const s = String(str).trim();
  if (allowHash && s.startsWith('#')) return true;
  if (s.startsWith('/')) return true;
  if (s.startsWith('mailto:') || s.startsWith('tel:')) return true;
  return /^https?:\/\//i.test(s);
}

export function isValidAvatarSource(value) {
  if (!value) return true;
  const s = String(value).trim();
  if (/^https?:\/\//i.test(s)) return true;
  return /^data:image\/(?:jpeg|png|webp|svg\+xml);base64,[a-z0-9+/=]+$/i.test(s) && s.length <= 3_000_000;
}

export function extractYouTubeId(value) {
  if (!value) return '';
  const raw = String(value).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0] || '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    }
    if (!['youtube.com', 'music.youtube.com', 'm.youtube.com'].includes(host)) return '';
    if (url.pathname === '/watch') {
      const id = url.searchParams.get('v') || '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    }
    const parts = url.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts'].includes(parts[0])) {
      const id = parts[1] || '';
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    }
  } catch {
    return '';
  }
  return '';
}
