import { Router } from 'express';
import { getBioData, saveBioData, SCHEMA_VERSION } from '../store.mjs';

export const publicRouter = Router();

publicRouter.get('/health', (_req, res) => {
  try {
    const data = getBioData();
    res.json({
      ok: true,
      service: 'aithss-bio',
      schemaVersion: data.schemaVersion || SCHEMA_VERSION,
      hubConfigured: (process.env.BIO_HUB_SECRET || '').trim().length >= 32,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

publicRouter.get('/bio', (req, res) => {
  try {
    const data = getBioData();
    const skipCount = req.query.preview === '1';
    if (!skipCount) {
      if (!data.stats) data.stats = { totalViews: 0 };
      data.stats.totalViews = (data.stats.totalViews || 0) + 1;
      saveBioData(data);
    }

    const publicPayload = {
      ...data,
      socials: (data.socials || []).filter((s) => s.active !== false),
      showcases: (data.showcases || []).filter((s) => s.active !== false),
      links: (data.links || []).filter((l) => l.active !== false),
    };
    res.set('Cache-Control', 'no-store');
    res.json(publicPayload);
  } catch (err) {
    console.error('[public] GET /api/bio error:', err);
    res.status(500).json({ error: 'Không thể tải dữ liệu hồ sơ.' });
  }
});

publicRouter.post('/click/:id', (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const data = getBioData();

    const link = (data.links || []).find((l) => l.id === id);
    if (link) {
      link.clicks = (link.clicks || 0) + 1;
      saveBioData(data);
      return res.json({ success: true, id, kind: 'link', clicks: link.clicks });
    }

    const showcase = (data.showcases || []).find((s) => s.id === id || s.slug === id);
    if (showcase) {
      showcase.clicks = (showcase.clicks || 0) + 1;
      saveBioData(data);
      return res.json({ success: true, id: showcase.id, kind: 'showcase', clicks: showcase.clicks });
    }

    return res.status(404).json({ error: 'Không tìm thấy mục liên kết.' });
  } catch (err) {
    console.error('[public] POST /api/click error:', err);
    res.status(500).json({ error: 'Không thể ghi nhận lượt tương tác.' });
  }
});
