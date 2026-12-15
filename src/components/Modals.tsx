import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import QRCode from 'qrcode';
import { Download, ExternalLink, Landmark, QrCode, X } from 'lucide-react';
import type { BioDonate, BioSocial } from '../types';
import { CopyCheckButton } from './lucian/CopyCheckButton';
import { GlassShimmerButton } from './uiverse/UiverseControls';
import { SocialOrLinkIcon } from './BrandIcons';

interface ModalFrameProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalFrame({ open, title, subtitle, onClose, children }: ModalFrameProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-60 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 42, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 42, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 330, damping: 28 }}
            className="liquid-card w-full max-w-[440px] max-h-[88dvh] overflow-y-auto p-5 sm:p-6"
          >
            <div className="w-10 h-1 rounded-full bg-[var(--ux-line-2)] mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[var(--ink-primary)]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng cửa sổ"
                className="liquid-pill w-9 h-9 grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] shrink-0"
              >
                <X size={17} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function DonateModal({
  open,
  donate,
  onClose,
  onNotify,
}: {
  open: boolean;
  donate: BioDonate;
  onClose: () => void;
  onNotify: (kind: 'ok' | 'info' | 'warn' | 'err', title: string, subtitle?: string) => void;
}) {
  const bankId = encodeURIComponent(donate.bankId || 'TCB');
  const accountNo = encodeURIComponent(donate.accountNo || '');
  const accountName = encodeURIComponent(donate.accountName || '');
  const addInfo = encodeURIComponent(donate.note || 'Ung ho aiThss');
  const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?accountName=${accountName}&addInfo=${addInfo}`;

  return (
    <ModalFrame
      open={open}
      title={donate.title || 'Ủng hộ dự án'}
      subtitle={donate.subtitle}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-white p-3.5 flex flex-col items-center justify-center shadow-inner">
          <img
            src={qrUrl}
            alt={`Mã VietQR ${donate.bankName} ${donate.accountNo}`}
            className="w-full max-w-[248px] h-auto rounded-xl"
            loading="lazy"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[var(--ux-surface-2)] border border-[var(--ux-line)] text-sm">
            <span className="inline-flex items-center gap-2 text-[var(--ink-muted)]">
              <Landmark size={15} />
              Ngân hàng
            </span>
            <span className="font-semibold text-[var(--ink-primary)]">
              {donate.bankName} ({donate.bankId})
            </span>
          </div>

          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[var(--ux-surface-2)] border border-[var(--ux-line)] text-sm">
            <span className="text-[var(--ink-muted)]">Chủ tài khoản</span>
            <span className="font-semibold font-mono-num text-[var(--ink-primary)]">
              {donate.accountName}
            </span>
          </div>

          <div>
            <div className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--ink-muted)] mb-1.5 px-1">
              Số tài khoản (Chạm để sao chép)
            </div>
            <CopyCheckButton
              value={donate.accountNo}
              prefix={donate.bankId}
              label="Sao chép số tài khoản"
              onCopied={() =>
                onNotify('ok', 'Đã sao chép số tài khoản', `${donate.bankName} · ${donate.accountNo}`)
              }
            />
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}

export function QrBioModal({
  open,
  url,
  brandName,
  onClose,
  onNotify,
}: {
  open: boolean;
  url: string;
  brandName: string;
  onClose: () => void;
  onNotify: (kind: 'ok' | 'info' | 'warn' | 'err', title: string, subtitle?: string) => void;
}) {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(url, {
      width: 520,
      margin: 2,
      color: { dark: '#0b0d13', light: '#ffffff' },
    })
      .then(setDataUrl)
      .catch(() => {});
  }, [open, url]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `qr-${brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();
    onNotify('ok', 'Đã tải ảnh mã QR Bio', url);
  };

  return (
    <ModalFrame
      open={open}
      title="Quét mã QR mở trang Bio"
      subtitle="Hướng camera điện thoại để truy cập nhanh hồ sơ và hệ sinh thái sản phẩm trên mọi thiết bị."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-2xl bg-white p-4 flex items-center justify-center">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR Code ${url}`} className="w-56 h-56 rounded-lg" />
          ) : (
            <div className="w-56 h-56 grid place-items-center text-slate-400">
              <QrCode size={40} />
            </div>
          )}
        </div>

        <CopyCheckButton
          value={url}
          label="Sao chép đường dẫn Bio"
          onCopied={() => onNotify('ok', 'Đã sao chép liên kết Bio', url)}
        />

        <GlassShimmerButton onClick={handleDownload} className="w-full py-3 text-sm">
          <Download size={16} />
          <span>Tải ảnh mã QR (PNG)</span>
        </GlassShimmerButton>
      </div>
    </ModalFrame>
  );
}

export function ContactModal({
  open,
  socials,
  onClose,
  onNotify,
}: {
  open: boolean;
  socials: BioSocial[];
  onClose: () => void;
  onNotify: (kind: 'ok' | 'info' | 'warn' | 'err', title: string, subtitle?: string) => void;
}) {
  const emailSocial = socials.find((s) => s.url.startsWith('mailto:'));
  const emailAddress = emailSocial ? emailSocial.url.replace(/^mailto:/i, '') : 'duongdanh245@gmail.com';

  return (
    <ModalFrame
      open={open}
      title="Kết nối & Hợp tác trực tiếp"
      subtitle="Chọn kênh thuận tiện nhất để trao đổi về dự án web, app di động, công cụ tự động hóa hoặc hỗ trợ kỹ thuật."
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {socials.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target={item.url.startsWith('mailto:') ? undefined : '_blank'}
            rel={item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
            className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[var(--ux-surface-2)] hover:bg-[var(--ux-surface-3)] border border-[var(--ux-line)] transition no-underline text-[var(--ink-primary)]"
          >
            <span className="w-10 h-10 rounded-xl bg-[var(--ux-accent-soft)] text-[var(--accent)] grid place-items-center shrink-0">
              <SocialOrLinkIcon name={item.icon} size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{item.name}</div>
              <div className="text-xs text-[var(--ink-muted)] truncate">
                {item.handle || item.url}
              </div>
            </div>
            <ExternalLink size={15} className="text-[var(--ink-muted)] shrink-0" />
          </a>
        ))}

        <div className="pt-2">
          <div className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--ink-muted)] mb-1.5 px-1">
            Sao chép nhanh Email làm việc
          </div>
          <CopyCheckButton
            value={emailAddress}
            label="Sao chép email"
            onCopied={() => onNotify('ok', 'Đã sao chép Email', emailAddress)}
          />
        </div>
      </div>
    </ModalFrame>
  );
}
