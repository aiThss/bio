// Verify YouTube video IDs via YouTube oEmbed API (existence + embeddability)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, '..', 'default-data.json');

export async function verifyYouTubeId(id) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'aiThss-Bio-Verifier/2.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { id, ok: false, status: res.status };
    const json = await res.json();
    return {
      id,
      ok: Boolean(json?.title && json?.html),
      status: res.status,
      oembedTitle: json?.title || '',
      author: json?.author_name || '',
    };
  } catch (err) {
    return { id, ok: false, status: 0, error: err.message };
  }
}

async function main() {
  if (!fs.existsSync(dataPath)) {
    console.error('default-data.json not found');
    process.exit(1);
  }
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const playlists = data.music?.monthlyPlaylists || {};
  const tasks = [];
  for (let m = 1; m <= 12; m++) {
    const month = playlists[String(m)];
    if (!month || !Array.isArray(month.tracks) || month.tracks.length < 5) {
      console.error(`Month ${m} missing 5 tracks!`);
      process.exit(1);
    }
    for (const track of month.tracks) {
      if (track.youtubeId) {
        tasks.push({ month: m, track });
      }
    }
  }

  let failed = 0;
  const concurrency = 10;
  for (let i = 0; i < tasks.length; i += concurrency) {
    const batch = tasks.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async ({ month, track }) => ({
        month,
        track,
        result: await verifyYouTubeId(track.youtubeId),
      })),
    );
    for (const { month, track, result } of results) {
      if (!result.ok) {
        failed++;
        console.log(`FAIL [T${month}] ${track.title} (${track.youtubeId}) -> HTTP ${result.status} ${result.error || ''}`);
      } else {
        console.log(`OK   [T${month}] ${track.title} (${track.youtubeId}) -> ${result.oembedTitle}`);
      }
    }
  }

  console.log(`\nSummary: ${tasks.length - failed}/${tasks.length} tracks verified.`);
  if (failed > 0) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
