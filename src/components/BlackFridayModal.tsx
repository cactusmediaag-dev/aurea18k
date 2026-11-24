import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { BLACK_FRIDAY } from '@/lib/seasonal';
import { salePath } from '@/lib/promo';
import { useT } from '@/i18n';

const STORAGE_KEY = 'aurea-bf-modal-seen';
const SITE_URL = 'https://aurea18k.com';

const getRemaining = () => {
  const diff = new Date(BLACK_FRIDAY.unlockAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
};

// Black Friday teaser: the whole store at BLACK_FRIDAY.pct off, unlocking
// during Black week. Shows once per browser session; share button spreads
// the word via the native share sheet (clipboard fallback).
const BlackFridayModal = () => {
  const [open, setOpen] = useState(false);
  const [remaining, setRemaining] = useState(getRemaining);
  const t = useT();

  useEffect(() => {
    if (!BLACK_FRIDAY.active) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      return;
    }
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const tick = setInterval(() => setRemaining(getRemaining()), 1000);
    return () => clearInterval(tick);
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* private mode — just close */
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const share = async () => {
    const payload = {
      title: 'Aurea Jewels · Black Friday',
      text: t.bfModal.shareText,
      url: SITE_URL,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
    } catch {
      /* user dismissed the share sheet — fall through to nothing */
      return;
    }
    try {
      await navigator.clipboard.writeText(`${t.bfModal.shareText} ${SITE_URL}`);
      toast.success(t.bfModal.copied, { position: 'top-center' });
    } catch {
      toast.message(SITE_URL, { position: 'top-center' });
    }
  };

  const units = useMemo(() => remaining && ([
    [remaining.days, t.bfModal.days],
    [remaining.hours, t.bfModal.hours],
    [remaining.minutes, t.bfModal.minutes],
    [remaining.seconds, t.bfModal.seconds],
  ] as const), [remaining, t]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center px-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Black Friday · ${BLACK_FRIDAY.pct}% off`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop-blur-[3px]"
        style={{ background: 'hsl(30 20% 3% / 0.78)' }}
        onClick={close}
      />

      {/* Card */}
      <div className="bf-modal-card relative w-full max-w-[460px] overflow-hidden shadow-2xl border border-gold/50">
        {/* Double gold hairline frame */}
        <div className="absolute inset-2 border border-gold/30 pointer-events-none" />
        <div className="absolute inset-3 border border-gold/15 pointer-events-none" />
        <div className="bf-dust" />

        <button
          onClick={close}
          aria-label="Close"
          className="absolute top-4 right-4 z-10 bg-transparent border-none cursor-pointer p-1.5 text-warm-gray hover:text-gold-light transition-colors"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="relative px-9 pt-12 pb-9 text-center max-sm:px-6">
          {/* Ornament */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="block w-12 h-px" style={{ background: 'linear-gradient(to right, transparent, hsl(42 62% 52% / 0.8))' }} />
            <span className="font-serif italic text-gold text-[15px] leading-none">A</span>
            <span className="block w-12 h-px" style={{ background: 'linear-gradient(to left, transparent, hsl(42 62% 52% / 0.8))' }} />
          </div>

          <div className="font-sans text-[11px] tracking-[0.42em] uppercase text-gold-light mb-2">
            Black Friday
          </div>
          <div className="font-sans text-[10px] tracking-[0.3em] uppercase" style={{ color: 'hsl(36 12% 62%)' }}>
            {t.bfModal.label}
          </div>

          {/* Headline */}
          <div className="bf-headline-sheen mt-5">
            <div className="bf-gold-text font-serif font-light leading-none text-[96px] max-sm:text-[76px]">
              {BLACK_FRIDAY.pct}
              <span className="text-[48px] max-sm:text-[40px] align-top">%</span>
            </div>
            <div className="bf-gold-text font-serif italic text-[30px] max-sm:text-[26px] leading-tight -mt-1">
              {t.bfModal.off}
            </div>
          </div>

          <div className="font-serif text-[19px] font-light mt-3" style={{ color: 'hsl(40 35% 92%)' }}>
            {t.bfModal.headline}
          </div>

          <p className="font-sans text-[13px] leading-relaxed mt-3 max-w-[320px] mx-auto" style={{ color: 'hsl(36 12% 70%)' }}>
            {t.bfModal.body}
          </p>

          {/* Countdown */}
          {units ? (
            <div className="mt-6">
              <div className="font-sans text-[9.5px] tracking-[0.3em] uppercase mb-3" style={{ color: 'hsl(36 12% 58%)' }}>
                {t.bfModal.countdownLabel}
              </div>
              <div className="flex items-stretch justify-center gap-2">
                {units.map(([value, label]) => (
                  <div
                    key={label}
                    className="w-[64px] max-sm:w-[58px] py-3 border border-gold/30"
                    style={{ background: 'hsl(32 16% 9% / 0.9)' }}
                  >
                    <div className="font-serif text-[26px] max-sm:text-[22px] leading-none text-gold-light tabular-nums">
                      {String(value).padStart(2, '0')}
                    </div>
                    <div className="font-sans text-[8.5px] tracking-[0.18em] uppercase mt-1.5" style={{ color: 'hsl(36 12% 58%)' }}>
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 font-sans text-[12px] tracking-[0.25em] uppercase text-gold-light">
              {t.bfModal.liveNow}
            </div>
          )}

          {/* Actions: while counting down, sharing is the main CTA; once the
              offer is live, shopping takes over and sharing turns secondary. */}
          <div className="mt-8 flex flex-col gap-3">
            {!units && (
              <Link
                to={salePath}
                onClick={close}
                className="btn-aurea-primary flex items-center justify-center w-full no-underline"
              >
                {t.bfModal.shopNow}
              </Link>
            )}
            <button
              onClick={share}
              className={
                units
                  ? 'btn-aurea-primary flex items-center justify-center gap-2.5 w-full'
                  : 'flex items-center justify-center gap-2.5 w-full bg-transparent cursor-pointer border border-gold/40 text-gold-light font-sans text-[11px] tracking-[0.18em] uppercase py-3.5 hover:border-gold transition-colors'
              }
            >
              <Share2 className="w-4 h-4" strokeWidth={1.8} />
              {t.bfModal.share}
            </button>
            <button
              onClick={close}
              className="bg-transparent border-none cursor-pointer font-sans text-[11px] tracking-[0.15em] uppercase py-1 transition-colors"
              style={{ color: 'hsl(36 12% 62%)' }}
            >
              {units ? t.bfModal.dismiss : t.saleModal.dismiss}
            </button>
          </div>
        </div>

        {/* Bottom band */}
        <div className="relative py-2.5 text-center border-t border-gold/25" style={{ background: 'hsl(30 20% 4%)' }}>
          <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-gold-light">
            Aurea Jewels · 18K Gold Plated
          </span>
        </div>
      </div>
    </div>
  );
};

export default BlackFridayModal;
