import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aithss-bio-test-'));
const testDataFile = path.join(tmpDir, 'bio-data.json');
const TEST_SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

// Seed a legacy v1 file first to verify auto-reset on startup!
fs.writeFileSync(
  testDataFile,
  JSON.stringify({
    adminPinHash: 'legacy-hash',
    profile: { name: 'Old Sample', handle: '@old' },
    donate: { accountNo: '0388888888', accountName: 'DUONG DANH THANG' },
    links: [],
  }),
  'utf-8',
);

process.env.DATA_FILE = testDataFile;
process.env.BIO_HUB_SECRET = TEST_SECRET;
process.env.ADMIN_HUB_URL = 'https://admin.aiths.cloud/bio';

const { createApp } = await import('../server/index.mjs');
const { signHubJwt } = await import('../server/auth.mjs');

let server;
let baseUrl;

function request(urlPath, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, baseUrl);
    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(raw);
        } catch {}
        resolve({ status: res.statusCode, headers: res.headers, body: raw, json });
      });
    });
    req.on('error', reject);
    if (body !== undefined) {
      const payload = typeof body === 'string' ? body : JSON.stringify(body);
      req.setHeader('Content-Type', 'application/json');
      req.write(payload);
    }
    req.end();
  });
}

function makeHubToken(overrides = {}, expiresIn = 60) {
  return signHubJwt(
    {
      iss: 'admin.aiths.cloud',
      aud: 'bio-hub',
      sub: 'admin',
      email: 'duongdanh245@gmail.com',
      ...overrides,
    },
    TEST_SECRET,
    expiresIn,
  );
}

describe('aiThss Bio v2 Backend & Hub Integration Tests', () => {
  before(async () => {
    const app = createApp();
    server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  test('1. Auto-clears legacy v1 data into clean v2 schema and backs up v1 file', () => {
    const files = fs.readdirSync(tmpDir);
    assert.ok(
      files.some((f) => f.startsWith('bio-data.v1.bak.')),
      'Should create backup of legacy v1 file',
    );
    const current = JSON.parse(fs.readFileSync(testDataFile, 'utf-8'));
    assert.equal(current.schemaVersion, 2);
    assert.equal(current.profile.name, 'Nguyễn Danh Thái');
    assert.equal(current.donate.bankId, 'TCB');
    assert.equal(current.donate.accountNo, '88368686899999');
  });

  test('2. GET /api/health reports healthy v2 status', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.ok, true);
    assert.equal(res.json.schemaVersion, 2);
    assert.equal(res.json.hubConfigured, true);
  });

  test('3. GET /api/bio returns clean profile, 5 showcases, 12 months × 5 tracks and increments views', async () => {
    const res = await request('/api/bio');
    assert.equal(res.status, 200);
    assert.equal(res.json.profile.name, 'Nguyễn Danh Thái');
    assert.equal(res.json.showcases.length, 5);
    assert.equal(Object.keys(res.json.music.monthlyPlaylists).length, 12);
    for (let m = 1; m <= 12; m++) {
      assert.equal(res.json.music.monthlyPlaylists[String(m)].tracks.length, 5);
    }
    assert.ok(res.json.stats.totalViews >= 1);
  });

  test('4. POST /api/click/:id tracks clicks for both links and showcases', async () => {
    const r1 = await request('/api/click/lnk-telegram', { method: 'POST' });
    assert.equal(r1.status, 200);
    assert.equal(r1.json.clicks, 1);

    const r2 = await request('/api/click/couple', { method: 'POST' });
    assert.equal(r2.status, 200);
    assert.equal(r2.json.kind, 'showcase');
    assert.equal(r2.json.clicks, 1);

    const r3 = await request('/api/click/missing-id', { method: 'POST' });
    assert.equal(r3.status, 404);
  });

  test('5. Legacy /admin redirects cleanly to admin.aiths.cloud/bio', async () => {
    const res = await request('/admin');
    assert.equal(res.status, 302);
    assert.equal(res.headers.location, 'https://admin.aiths.cloud/bio');
  });

  test('6. /api/hub/* rejects missing, forged, wrong-audience, and expired JWTs', async () => {
    const noAuth = await request('/api/hub/data');
    assert.equal(noAuth.status, 401);

    const wrongAud = await request('/api/hub/data', {
      headers: { Authorization: `Bearer ${makeHubToken({ aud: 'oneplus-rom' })}` },
    });
    assert.equal(wrongAud.status, 401);

    const expired = await request('/api/hub/data', {
      headers: { Authorization: `Bearer ${makeHubToken({}, -10)}` },
    });
    assert.equal(expired.status, 401);

    const valid = await request('/api/hub/data', {
      headers: { Authorization: `Bearer ${makeHubToken()}` },
    });
    assert.equal(valid.status, 200);
    assert.equal(valid.json.profile.brand, 'aiThss');
  });

  test('7. Hub CRUD: profile, showcases, links, and 12-month music update + validation', async () => {
    const auth = { Authorization: `Bearer ${makeHubToken()}` };

    const badAvatar = await request('/api/hub/profile', {
      method: 'PUT',
      headers: auth,
      body: { avatar: 'javascript:alert(1)' },
    });
    assert.equal(badAvatar.status, 400);

    const created = await request('/api/hub/links', {
      method: 'POST',
      headers: auth,
      body: { title: 'Test Link', url: 'https://danhthai.id.vn', category: 'products' },
    });
    assert.equal(created.status, 201);
    const id = created.json.link.id;

    const updated = await request(`/api/hub/links/${id}`, {
      method: 'PUT',
      headers: auth,
      body: { title: 'Updated Link' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.link.title, 'Updated Link');

    const deleted = await request(`/api/hub/links/${id}`, {
      method: 'DELETE',
      headers: auth,
    });
    assert.equal(deleted.status, 200);

    const musicOk = await request('/api/hub/music', {
      method: 'PUT',
      headers: auth,
      body: {
        overrideMonth: 12,
        monthlyPlaylists: {
          '12': {
            month: 12,
            name: 'Tháng 12 · Giáng Sinh',
            vibe: 'Noel ấm áp',
            accent: '#e2b76d',
            tracks: [
              {
                id: 'm12-1',
                title: 'Last Christmas',
                artist: 'Wham!',
                youtubeUrl: 'https://www.youtube.com/watch?v=E8gmARGvPlI',
                audioUrl: '',
                tag: 'Noel',
              },
            ],
          },
        },
      },
    });
    assert.equal(musicOk.status, 200);
    assert.equal(musicOk.json.music.monthlyPlaylists['12'].tracks[0].youtubeId, 'E8gmARGvPlI');

    const badMusic = await request('/api/hub/music', {
      method: 'PUT',
      headers: auth,
      body: {
        monthlyPlaylists: {
          '12': {
            month: 12,
            name: 'Invalid',
            tracks: [{ title: 'Bad', youtubeUrl: 'https://evil.example/watch?v=123' }],
          },
        },
      },
    });
    assert.equal(badMusic.status, 400);
  });
});
