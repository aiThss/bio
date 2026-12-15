import crypto from 'node:crypto';

function base64UrlEncode(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecodeToBuffer(str) {
  const padded =
    str.replace(/-/g, '+').replace(/_/g, '/') +
    '='.repeat((4 - (str.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

export function signHubJwt(payload, secret, expiresInSeconds = 60) {
  const trimmed = String(secret || '').trim();
  if (trimmed.length < 32) {
    throw new Error('BIO_HUB_SECRET must be at least 32 characters');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
      jti: crypto.randomUUID(),
    }),
  );
  const signingInput = `${header}.${body}`;
  const sig = crypto
    .createHmac('sha256', trimmed)
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(sig)}`;
}

export function verifyHubJwt(token, secret, options = {}) {
  const trimmed = String(secret || '').trim();
  if (trimmed.length < 32) {
    return { valid: false, reason: 'secret_not_configured' };
  }
  if (!token || typeof token !== 'string') {
    return { valid: false, reason: 'missing_token' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, reason: 'malformed_jwt' };
  }
  const [headerSeg, payloadSeg, sigSeg] = parts;

  try {
    const header = JSON.parse(base64UrlDecodeToBuffer(headerSeg).toString('utf-8'));
    if (header.alg !== 'HS256') {
      return { valid: false, reason: 'unsupported_alg' };
    }

    const expectedSig = crypto
      .createHmac('sha256', trimmed)
      .update(`${headerSeg}.${payloadSeg}`)
      .digest();
    const actualSig = base64UrlDecodeToBuffer(sigSeg);
    if (
      expectedSig.length !== actualSig.length ||
      !crypto.timingSafeEqual(expectedSig, actualSig)
    ) {
      return { valid: false, reason: 'invalid_signature' };
    }

    const payload = JSON.parse(base64UrlDecodeToBuffer(payloadSeg).toString('utf-8'));
    const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= now) {
      return { valid: false, reason: 'expired' };
    }
    if (typeof payload.nbf === 'number' && payload.nbf > now + 30) {
      return { valid: false, reason: 'not_yet_valid' };
    }
    const expectedIss = options.iss || 'admin.aiths.cloud';
    const expectedAud = options.aud || 'bio-hub';
    if (payload.iss !== expectedIss) {
      return { valid: false, reason: 'iss_mismatch' };
    }
    if (payload.aud !== expectedAud) {
      return { valid: false, reason: 'aud_mismatch' };
    }

    return { valid: true, payload };
  } catch {
    return { valid: false, reason: 'verify_error' };
  }
}

export function requireHubAuth(req, res, next) {
  const secret = (process.env.BIO_HUB_SECRET || '').trim();
  if (secret.length < 32) {
    return res.status(503).json({
      error: 'BIO_HUB_SECRET chưa được cấu hình trên máy chủ Bio.',
    });
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Thiếu mã xác thực từ admin.aiths.cloud.',
    });
  }

  const token = authHeader.slice(7).trim();
  const result = verifyHubJwt(token, secret);
  if (!result.valid) {
    return res.status(401).json({
      error: `Xác thực quản trị thất bại (${result.reason}).`,
    });
  }

  req.hubUser = result.payload;
  next();
}
