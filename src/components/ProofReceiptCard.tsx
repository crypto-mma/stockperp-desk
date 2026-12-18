import { useState } from 'react';
import { SNAPSHOT_DATE } from '../domain/markets';
import type { CalculatorOutput, Locale } from '../domain/types';
import { getCopy } from '../i18n/copy';
import { CalendarIcon, ClockIcon, CopyIcon, LayersIcon } from './Icons';

interface ProofReceiptCardProps {
  readonly result: CalculatorOutput;
  readonly locale: Locale;
}

export function ProofReceiptCard({ result, locale }: ProofReceiptCardProps) {
  const [copied, setCopied] = useState(false);
  const copy = getCopy(locale);
  const ca = result.market.corporateAction;

  async function handleCopyHash() {
    try {
      await navigator.clipboard?.writeText(result.proofHash);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-4">
      <div className="border-b border-dashed border-outline-variant pb-3 flex items-center justify-between flex-wrap gap-2">
        <h3
          id="rwa-header"
          className="text-[17px] sm:text-[18px] leading-[25px] sm:leading-[26px] font-semibold text-on-surface"
        >
          {copy.rwaHeaderPrefix} · {result.input.ticker} ·{' '}
          {locale === 'ko' ? `${SNAPSHOT_DATE} 스냅샷` : `Snapshot ${SNAPSHOT_DATE}`}
        </h3>
      </div>

      {/* 3 Corporate Action Rows (neutral icons, no green checkmarks) */}
      <div className="space-y-3 py-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CalendarIcon className="w-[18px] h-[18px] text-primary-container shrink-0" />
            <span className="text-[14px] leading-5 text-on-surface">{copy.dividendRow}</span>
          </div>
          <span className="text-[12px] leading-4 font-medium text-on-surface-variant shrink-0">
            {copy.clearInSnapshot}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <LayersIcon className="w-[18px] h-[18px] text-primary-container shrink-0" />
            <span className="text-[14px] leading-5 text-on-surface">{copy.splitRow}</span>
          </div>
          <span className="text-[12px] leading-4 font-medium text-on-surface-variant shrink-0">
            {copy.clearInSnapshot}
          </span>
        </div>

        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <ClockIcon className="w-[18px] h-[18px] text-on-surface-variant shrink-0" />
            <span className="text-[14px] leading-5 text-on-surface whitespace-nowrap">
              {copy.reduceOnlyRow}
            </span>
          </div>
          {result.venueSpec.fixedMode ? (
            <span
              data-testid="reduce-only-value"
              className="text-[12px] sm:text-[13px] leading-[18px] font-medium text-on-surface-variant text-right min-w-0"
            >
              {copy.reduceOnlyNoneFixedMode}
            </span>
          ) : (
            <div data-testid="reduce-only-value" className="text-right shrink-0">
              <div className="font-mono text-[13px] leading-[18px] font-medium text-on-surface tabular-nums">
                {ca.reduceOnlyWindowEt}
              </div>
              {locale === 'ko' && (
                <div className="text-[11px] leading-4 text-outline">{ca.reduceOnlyWindowKst}</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Proof Hash Receipt Footer */}
      <div className="border-t border-dashed border-outline-variant pt-4 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              id="rwa-hash"
              title={result.proofHash}
              data-full-hash={result.proofHash}
              className="font-mono text-[13px] leading-[18px] font-medium text-on-surface bg-surface-container px-2.5 py-1 rounded-lg truncate"
            >
              {result.proofHashShort}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[12px] leading-4 font-medium shrink-0">
              {copy.previewPill}
            </span>
          </div>

          <button
            id="copy-hash-btn"
            type="button"
            onClick={handleCopyHash}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-[12px] leading-4 font-medium text-on-surface transition-colors cursor-pointer shrink-0"
          >
            <CopyIcon className="w-3.5 h-3.5" />
            <span>{copied ? copy.copiedLabel : copy.copyLabel}</span>
          </button>
        </div>

        <p className="text-[13px] leading-5 text-on-surface-variant">{copy.rwaFootnote}</p>
      </div>
    </div>
  );
}
