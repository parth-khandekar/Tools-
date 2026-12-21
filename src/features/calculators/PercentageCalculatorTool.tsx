import { useState } from 'react';
import {
  computeDiscountAndTax,
  computePercentChange,
  computePercentOf,
  computeWhatPercentOf,
} from './calculatorUtils.ts';

type CalcMode = 'percent-of' | 'what-percent' | 'percent-change' | 'discount-tax';

export default function PercentageCalculatorTool() {
  const [mode, setMode] = useState<CalcMode>('percent-of');

  const [pctValue, setPctValue] = useState('15');
  const [baseValue, setBaseValue] = useState('240');

  const [partVal, setPartVal] = useState('45');
  const [wholeVal, setWholeVal] = useState('180');

  const [fromVal, setFromVal] = useState('120');
  const [toVal, setToVal] = useState('150');

  const [origPrice, setOrigPrice] = useState('100');
  const [discountPct, setDiscountPct] = useState('20');
  const [taxPct, setTaxPct] = useState('8');

  const percentOfResult = computePercentOf(Number(pctValue), Number(baseValue));
  const whatPercentResult = computeWhatPercentOf(Number(partVal), Number(wholeVal));
  const changeResult = computePercentChange(Number(fromVal), Number(toVal));
  const discountResult = computeDiscountAndTax({
    originalPrice: Number(origPrice),
    discountPercent: Number(discountPct),
    taxPercent: Number(taxPct),
  });

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Calculation mode"
        className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit"
      >
        {[
          { id: 'percent-of', label: 'X% of Y' },
          { id: 'what-percent', label: 'X is what % of Y' },
          { id: 'percent-change', label: '% Change' },
          { id: 'discount-tax', label: 'Discount & Tax' },
        ].map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(tab.id as CalcMode)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === 'percent-of' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="calc-pct"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Percentage (%)
              </label>
              <input
                id="calc-pct"
                type="number"
                step="any"
                value={pctValue}
                onChange={(e) => setPctValue(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="calc-base"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Base Value
              </label>
              <input
                id="calc-base"
                type="number"
                step="any"
                value={baseValue}
                onChange={(e) => setBaseValue(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Result</p>
            <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {percentOfResult !== null ? percentOfResult.toLocaleString() : '—'}
            </p>
          </div>
        </div>
      )}

      {mode === 'what-percent' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="calc-part"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Part Value (X)
              </label>
              <input
                id="calc-part"
                type="number"
                step="any"
                value={partVal}
                onChange={(e) => setPartVal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="calc-whole"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Whole Value (Y)
              </label>
              <input
                id="calc-whole"
                type="number"
                step="any"
                value={wholeVal}
                onChange={(e) => setWholeVal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Percentage Share</p>
            <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              {whatPercentResult !== null
                ? `${whatPercentResult.toLocaleString()}%`
                : 'Whole value cannot be 0'}
            </p>
          </div>
        </div>
      )}

      {mode === 'percent-change' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="calc-from"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Original Value
              </label>
              <input
                id="calc-from"
                type="number"
                step="any"
                value={fromVal}
                onChange={(e) => setFromVal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="calc-to"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                New Value
              </label>
              <input
                id="calc-to"
                type="number"
                step="any"
                value={toVal}
                onChange={(e) => setToVal(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Percentage Change</p>
              <p className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                {changeResult
                  ? `${changeResult.changePercent > 0 ? '+' : ''}${changeResult.changePercent}%`
                  : 'Original value cannot be 0'}
              </p>
            </div>
            {changeResult && (
              <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                Difference: {changeResult.difference > 0 ? '+' : ''}
                {changeResult.difference.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      )}

      {mode === 'discount-tax' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="calc-orig-price"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Original Price
              </label>
              <input
                id="calc-orig-price"
                type="number"
                min={0}
                step="any"
                value={origPrice}
                onChange={(e) => setOrigPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="calc-discount"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Discount (%)
              </label>
              <input
                id="calc-discount"
                type="number"
                min={0}
                max={100}
                step="any"
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="calc-tax"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Tax / GST (%)
              </label>
              <input
                id="calc-tax"
                type="number"
                min={0}
                step="any"
                value={taxPct}
                onChange={(e) => setTaxPct(e.target.value)}
                className="w-full px-3.5 py-2.5 text-base font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {discountResult ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'You Save', val: discountResult.discountAmount.toFixed(2) },
                { label: 'Discounted Price', val: discountResult.discountedPrice.toFixed(2) },
                { label: 'Tax Added', val: discountResult.taxAmount.toFixed(2) },
                { label: 'Final Total', val: discountResult.finalPrice.toFixed(2) },
              ].map((cell) => (
                <div
                  key={cell.label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{cell.label}</p>
                  <p className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {cell.val}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-red-600 dark:text-red-400">
              Enter non-negative values with a discount between 0% and 100%.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
