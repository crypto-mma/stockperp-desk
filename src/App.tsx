import { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { calculateWeekendRisk } from './domain/calculator';
import type { CalculatorInput, CardRatio, Locale } from './domain/types';
import { getCopy } from './i18n/copy';
import { parseUrlState, serializeUrlState } from './state/urlState';
import { InputSidebar } from './components/InputSidebar';
import { VerdictTimelineCard } from './components/VerdictTimelineCard';
import { DeriskCard } from './components/DeriskCard';
import { ProofReceiptCard } from './components/ProofReceiptCard';
import { CARD_DIMENSIONS, ShareCard } from './components/ShareCard';
import { DownloadIcon, LinkIcon } from './components/Icons';

const GITHUB_URL = 'https://github.com/crypto-mma/stockperp-desk';
const LIVE_URL = 'https://crypto-mma.github.io/stockperp-desk/';

export default function App() {
  const initial = useMemo(() => parseUrlState(window.location.search), []);
  const [input, setInput] = useState<CalculatorInput>(initial.input);
  const [locale, setLocale] = useState<Locale>(initial.locale);
  const [ratio, setRatio] = useState<CardRatio>(initial.ratio);
  const [downloading, setDownloading] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const shareCardRef = useRef<HTMLDivElement>(null);

  const result = useMemo(() => calculateWeekendRisk(input), [input]);
  const copy = getCopy(locale);

  useEffect(() => {
    const query = serializeUrlState({ input: result.input, locale, ratio });
    const nextUrl = `${window.location.pathname}${query}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [result.input, locale, ratio]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  async function handleDownloadCard() {
    if (!shareCardRef.current || downloading) return;
    setDownloading(true);
    try {
      await document.fonts?.ready;
      const dims = CARD_DIMENSIONS[ratio];
      const dataUrl = await toPng(shareCardRef.current, {
        pixelRatio: 2,
        width: dims.width,
        height: dims.height,
        backgroundColor: '#0F1115',
        cacheBust: false,
      });
      const slugRatio = ratio === '16:9' ? '16x9' : '4x5';
      const anchor = document.createElement('a');
      anchor.download = `stockperp-${result.input.ticker.toLowerCase()}-${slugRatio}.png`;
      anchor.href = dataUrl;
      anchor.click();
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyShareLink() {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 1500);
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* TopNavBar */}
      <header className="bg-surface-container-lowest w-full border-b border-outline-variant/50">
        <div className="flex justify-between items-center w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-4 gap-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0">
            <span className="text-[20px] sm:text-[22px] leading-[28px] sm:leading-[30px] font-bold text-on-surface tracking-[-0.015em]">
              StockPerp Desk
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[12px] leading-4 font-medium">
              {copy.noWalletPill}
            </span>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface text-[12px] leading-4 font-medium transition-colors"
            >
              {copy.openSourcePill}
            </a>
          </div>

          <div
            className="flex items-center gap-1 bg-surface-container p-1 rounded-lg shrink-0"
            role="group"
            aria-label="Language"
          >
            <button
              id="lang-en"
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => setLocale('en')}
              className={
                locale === 'en'
                  ? 'px-2.5 py-1 rounded text-[12px] leading-4 bg-surface-container-lowest text-primary font-semibold transition-colors cursor-pointer'
                  : 'px-2.5 py-1 rounded text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer'
              }
            >
              EN
            </button>
            <button
              id="lang-ko"
              type="button"
              aria-pressed={locale === 'ko'}
              onClick={() => setLocale('ko')}
              className={
                locale === 'ko'
                  ? 'px-2.5 py-1 rounded text-[12px] leading-4 bg-surface-container-lowest text-primary font-semibold transition-colors cursor-pointer'
                  : 'px-2.5 py-1 rounded text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer'
              }
            >
              KO
            </button>
          </div>
        </div>

        <div className="w-full max-w-[1040px] mx-auto px-4 sm:px-6 pb-4">
          <p className="text-[14px] leading-5 text-on-surface-variant">{copy.subtitle}</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          <InputSidebar input={result.input} locale={locale} onChange={setInput} />

          <section className="flex-1 w-full min-w-0 space-y-5">
            <VerdictTimelineCard result={result} locale={locale} />
            <DeriskCard result={result} locale={locale} />
            <ProofReceiptCard result={result} locale={locale} />

            {/* Bottom Action Row */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div
                  id="ratio-group"
                  className="inline-flex bg-surface-container p-1 rounded-xl self-start sm:self-auto"
                  role="group"
                  aria-label="Share card ratio"
                >
                  {(['16:9', '4:5'] as const).map((item) => {
                    const active = ratio === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        data-ratio={item}
                        aria-pressed={active}
                        onClick={() => setRatio(item)}
                        className={
                          active
                            ? 'px-3 py-2 rounded-lg text-[12px] leading-4 bg-surface-container-lowest text-on-surface font-semibold transition-colors cursor-pointer'
                            : 'px-3 py-2 rounded-lg text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer'
                        }
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>

                <button
                  id="download-btn"
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadCard}
                  className="w-full sm:w-auto sm:flex-1 h-12 px-6 rounded-xl bg-primary-container text-on-primary text-[14px] leading-5 font-semibold hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  <DownloadIcon className="w-5 h-5" />
                  <span>{downloading ? copy.downloadingCard : copy.downloadCard}</span>
                </button>

                <button
                  id="share-btn"
                  type="button"
                  onClick={handleCopyShareLink}
                  className="h-12 px-5 rounded-xl bg-surface-container text-on-surface text-[14px] leading-5 font-semibold hover:bg-surface-container-high active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LinkIcon className="w-5 h-5" />
                  <span id="share-btn-text">
                    {linkCopied ? copy.linkCopied : copy.copyShareLink}
                  </span>
                </button>
              </div>

              <p className="text-[12px] leading-4 font-medium text-on-surface-variant text-center sm:text-left">
                {copy.disclaimer}
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Footer (no dead links) */}
      <footer className="bg-surface w-full mt-6 border-t border-outline-variant/40">
        <div className="flex flex-col sm:flex-row justify-between items-center w-full max-w-[1040px] mx-auto px-4 sm:px-6 py-5 gap-3">
          <span className="text-[13px] leading-5 font-medium text-on-surface-variant">
            {copy.footerTag}
          </span>
          <div className="flex items-center gap-4">
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] leading-5 font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {copy.footerLive}
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[13px] leading-5 font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {copy.footerGithub}
            </a>
          </div>
        </div>
      </footer>

      {/* Offscreen Dark ShareCard for @2x PNG export */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <ShareCard ref={shareCardRef} result={result} locale={locale} ratio={ratio} />
      </div>
    </div>
  );
}
