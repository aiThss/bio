import { Router } from 'express';
import { requireHubAuth } from '../auth.mjs';
import {
  extractYouTubeId,
  getBioData,
  isValidAvatarSource,
  isValidUrlScheme,
  resetToDefaultData,
  saveBioData,
} from '../store.mjs';

export const hubRouter = Router();
hubRouter.use(requireHubAuth);

hubRouter.get('/data', (_req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(getBioData());
  } catch (err) {
    res.status(500).json({ error: `Không thể đọc dữ liệu Bio: ${err.message}` });
  }
});

hubRouter.put('/profile', (req, res) => {
  try {
    const body = req.body || {};
    if (body.avatar !== undefined && !isValidAvatarSource(body.avatar)) {
      return res.status(400).json({
        error: 'Ảnh đại diện phải là URL http(s) hợp lệ hoặc ảnh base64 nhỏ hơn 3 MB.',
      });
    }
    const data = getBioData();
    data.profile = {
      ...data.profile,
      ...body,
      status: body.status
        ? { ...(data.profile?.status || {}), ...body.status }
        : data.profile?.status,
    };
    saveBioData(data);
    res.json({ success: true, profile: data.profile });
  } catch (err) {
    res.status(500).json({ error: `Lỗi cập nhật hồ sơ: ${err.message}` });
  }
});

hubRouter.put('/socials', (req, res) => {
  try {
    const { socials } = req.body || {};
    if (!Array.isArray(socials)) {
      return res.status(400).json({ error: 'socials phải là một danh sách.' });
    }
    for (const item of socials) {
      if (item.url && !isValidUrlScheme(item.url, { allowHash: false })) {
        return res.status(400).json({ error: `URL mạng xã hội không hợp lệ: ${item.name || item.url}` });
      }
    }
    const data = getBioData();
    data.socials = socials;
    saveBioData(data);
    res.json({ success: true, socials: data.socials });
  } catch (err) {
    res.status(500).json({ error: `Lỗi cập nhật mạng xã hội: ${err.message}` });
  }
});

hubRouter.put('/donate', (req, res) => {
  try {
    const data = getBioData();
    data.donate = { ...(data.donate || {}), ...(req.body || {}) };
    saveBioData(data);
    res.json({ success: true, donate: data.donate });
  } catch (err) {
    res.status(500).json({ error: `Lỗi cập nhật VietQR: ${err.message}` });
  }
});

hubRouter.put('/showcases', (req, res) => {
  try {
    const { showcases } = req.body || {};
    if (!Array.isArray(showcases)) {
      return res.status(400).json({ error: 'showcases phải là một danh sách.' });
    }
    const seenSlugs = new Set();
    const cleaned = showcases.map((item, idx) => {
      const slug = String(item.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (!slug) {
        throw new Error(`Dự án #${idx + 1} thiếu slug đường dẫn hợp lệ.`);
      }
      if (seenSlugs.has(slug)) {
        throw new Error(`Slug dự án bị trùng: ${slug}`);
      }
      seenSlugs.add(slug);

      for (const field of ['liveUrl', 'repoUrl', 'downloadUrl']) {
        if (item[field] && !isValidUrlScheme(item[field], { allowHash: false })) {
          throw new Error(`Liên kết ${field} không hợp lệ ở dự án ${item.name || slug}.`);
        }
      }
      return {
        id: item.id || `sc-${slug}`,
        slug,
        name: String(item.name || '').trim() || slug,
        domain: String(item.domain || '').trim(),
        liveUrl: String(item.liveUrl || '').trim(),
        repoUrl: String(item.repoUrl || '').trim(),
        downloadUrl: String(item.downloadUrl || '').trim(),
        badge: String(item.badge || '').trim(),
        status: String(item.status || 'Live').trim(),
        accent: String(item.accent || '#38bdf8').trim(),
        tagline: String(item.tagline || '').trim(),
        summary: String(item.summary || '').trim(),
        highlights: Array.isArray(item.highlights)
          ? item.highlights.map((h) => String(h).trim()).filter(Boolean)
          : [],
        stack: Array.isArray(item.stack)
          ? item.stack.map((t) => String(t).trim()).filter(Boolean)
          : [],
        featured: Boolean(item.featured),
        active: item.active !== false,
        clicks: Number(item.clicks || 0),
      };
    });

    const data = getBioData();
    data.showcases = cleaned;
    saveBioData(data);
    res.json({ success: true, showcases: data.showcases });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

hubRouter.put('/categories', (req, res) => {
  try {
    const { categories } = req.body || {};
    if (!Array.isArray(categories)) {
      return res.status(400).json({ error: 'categories phải là một danh sách.' });
    }
    const data = getBioData();
    data.categories = categories;
    saveBioData(data);
    res.json({ success: true, categories: data.categories });
  } catch (err) {
    res.status(500).json({ error: `Lỗi cập nhật danh mục: ${err.message}` });
  }
});

hubRouter.post('/links', (req, res) => {
  try {
    const { title, url, subtitle, category, badge, badgeColor, icon, featured, active } = req.body || {};
    if (!title || !url) {
      return res.status(400).json({ error: 'Tiêu đề và URL là bắt buộc.' });
    }
    if (!isValidUrlScheme(url)) {
      return res.status(400).json({ error: 'URL không hợp lệ.' });
    }
    const data = getBioData();
    if (!Array.isArray(data.links)) data.links = [];
    const newLink = {
      id: `lnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: String(title).trim(),
      subtitle: String(subtitle || '').trim(),
      url: String(url).trim(),
      category: String(category || 'all').trim(),
      badge: String(badge || '').trim(),
      badgeColor: String(badgeColor || '#38bdf8').trim(),
      icon: String(icon || 'link').trim(),
      featured: Boolean(featured),
      active: active !== false,
      clicks: 0,
    };
    data.links.unshift(newLink);
    saveBioData(data);
    res.status(201).json({ success: true, link: newLink });
  } catch (err) {
    res.status(500).json({ error: `Lỗi tạo liên kết: ${err.message}` });
  }
});

hubRouter.put('/links/:id', (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body || {};
    if (body.url !== undefined && !isValidUrlScheme(body.url)) {
      return res.status(400).json({ error: 'URL không hợp lệ.' });
    }
    const data = getBioData();
    const idx = (data.links || []).findIndex((l) => l.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Không tìm thấy liên kết.' });
    }
    data.links[idx] = { ...data.links[idx], ...body, id };
    saveBioData(data);
    res.json({ success: true, link: data.links[idx] });
  } catch (err) {
    res.status(500).json({ error: `Lỗi cập nhật liên kết: ${err.message}` });
  }
});

hubRouter.delete('/links/:id', (req, res) => {
  try {
    const id = req.params.id;
    const data = getBioData();
    const before = (data.links || []).length;
    data.links = (data.links || []).filter((l) => l.id !== id);
    if (data.links.length === before) {
      return res.status(404).json({ error: 'Không tìm thấy liên kết.' });
    }
    saveBioData(data);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: `Lỗi xóa liên kết: ${err.message}` });
  }
});

hubRouter.put('/links-reorder', (req, res) => {
  try {
    const { linkIds } = req.body || {};
    if (!Array.isArray(linkIds)) {
      return res.status(400).json({ error: 'linkIds phải là danh sách ID.' });
    }
    const data = getBioData();
    const map = new Map((data.links || []).map((l) => [l.id, l]));
    const next = [];
    for (const id of linkIds) {
      if (map.has(id)) {
        next.push(map.get(id));
        map.delete(id);
      }
    }
    for (const rest of map.values()) next.push(rest);
    data.links = next;
    saveBioData(data);
    res.json({ success: true, links: data.links });
  } catch (err) {
    res.status(500).json({ error: `Lỗi sắp xếp liên kết: ${err.message}` });
  }
});

hubRouter.put('/music', (req, res) => {
  try {
    const body = req.body || {};
    const data = getBioData();
    const current = data.music || {
      enabled: true,
      autoDetectMonth: true,
      overrideMonth: null,
      monthlyPlaylists: {},
    };

    const nextMusic = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : current.enabled,
      autoDetectMonth:
        body.autoDetectMonth !== undefined ? Boolean(body.autoDetectMonth) : current.autoDetectMonth,
      overrideMonth:
        body.overrideMonth === null || body.overrideMonth === ''
          ? null
          : body.overrideMonth !== undefined
            ? Math.min(12, Math.max(1, Number(body.overrideMonth) || 12))
            : current.overrideMonth,
      monthlyPlaylists: { ...(current.monthlyPlaylists || {}) },
    };

    if (body.monthlyPlaylists && typeof body.monthlyPlaylists === 'object') {
      for (const [mKey, monthVal] of Object.entries(body.monthlyPlaylists)) {
        const mNum = Number(mKey);
        if (!Number.isInteger(mNum) || mNum < 1 || mNum > 12) continue;
        const tracks = Array.isArray(monthVal.tracks) ? monthVal.tracks : [];
        const sanitizedTracks = tracks.map((t, idx) => {
          const rawYt = String(t.youtubeId || t.youtubeUrl || '').trim();
          const ytId = rawYt ? extractYouTubeId(rawYt) : '';
          if (rawYt && !ytId) {
            throw new Error(`Link/ID YouTube không hợp lệ ở Tháng ${mNum}, bài #${idx + 1}.`);
          }
          const audioUrl = String(t.audioUrl || '').trim();
          if (audioUrl && !/^https?:\/\//i.test(audioUrl)) {
            throw new Error(`Link MP3 không hợp lệ ở Tháng ${mNum}, bài #${idx + 1}.`);
          }
          return {
            id: t.id || `m${mNum}-${idx + 1}`,
            title: String(t.title || '').trim() || `Track ${idx + 1}`,
            artist: String(t.artist || '').trim() || 'Various Artists',
            youtubeId: ytId,
            audioUrl,
            tag: String(t.tag || '').trim(),
          };
        });

        nextMusic.monthlyPlaylists[String(mNum)] = {
          month: mNum,
          name: String(monthVal.name || `Tháng ${mNum}`).trim(),
          vibe: String(monthVal.vibe || '').trim(),
          accent: String(monthVal.accent || '#38bdf8').trim(),
          tracks: sanitizedTracks,
        };
      }
    }

    data.music = nextMusic;
    saveBioData(data);
    res.json({ success: true, music: data.music });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

hubRouter.post('/reset-stats', (_req, res) => {
  try {
    const data = getBioData();
    (data.links || []).forEach((l) => {
      l.clicks = 0;
    });
    (data.showcases || []).forEach((s) => {
      s.clicks = 0;
    });
    data.stats = { totalViews: 0, lastUpdated: new Date().toISOString() };
    saveBioData(data);
    res.json({ success: true, message: 'Đã đặt lại toàn bộ thống kê lượt xem & click.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

hubRouter.post('/reset-default', (_req, res) => {
  try {
    const fresh = resetToDefaultData();
    res.json({ success: true, data: fresh });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

hubRouter.get('/export', (_req, res) => {
  try {
    const data = getBioData();
    res.setHeader('Content-Disposition', 'attachment; filename="aithss-bio-backup.json"');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.send(JSON.stringify(data, null, 2));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

hubRouter.post('/import', (req, res) => {
  try {
    const incoming = req.body;
    if (!incoming || !incoming.profile || !Array.isArray(incoming.links)) {
      return res.status(400).json({ error: 'Tệp sao lưu JSON không đúng cấu trúc.' });
    }
    const saved = saveBioData(incoming);
    res.json({ success: true, data: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
