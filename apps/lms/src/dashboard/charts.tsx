import * as React from 'react';
import { cn } from '@tamilarasan/aras-ui';

/*
 * TODO(aras): candidate components. Small chart parts for dashboards: LineChart, BarList and SegmentedBar.
 * Colours come from the `chart-*` tokens only. Series colours carry identity; text stays in text colours.
 */

export type SeriesColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-neutral';
// Full class names so Tailwind can find them.
const STROKE: Record<SeriesColor, string> = {
  'chart-1': 'stroke-chart-1',
  'chart-2': 'stroke-chart-2',
  'chart-3': 'stroke-chart-3',
  'chart-4': 'stroke-chart-4',
  'chart-neutral': 'stroke-chart-neutral',
};
const FILL: Record<SeriesColor, string> = {
  'chart-1': 'fill-chart-1',
  'chart-2': 'fill-chart-2',
  'chart-3': 'fill-chart-3',
  'chart-4': 'fill-chart-4',
  'chart-neutral': 'fill-chart-neutral',
};
export const BG: Record<SeriesColor, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-neutral': 'bg-chart-neutral',
};

function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Round step for about 4 gridlines, and the axis top as a whole number of steps. */
function niceScale(v: number) {
  const raw = Math.max(v, 1) / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((c) => c >= raw)!;
  const max = Math.ceil((v * 1.05) / step) * step;
  return { max, ticks: Array.from({ length: Math.round(max / step) + 1 }, (_, i) => +(i * step).toFixed(2)) };
}

/** A short stroke that mirrors a line series (legend and tooltip key). */
function LineKey({ color }: { color: SeriesColor }) {
  return <span aria-hidden="true" className={cn('inline-block h-0.5 w-3 shrink-0 rounded-pill', BG[color])} />;
}

export interface LineSeries {
  name: string;
  color: SeriesColor;
  values: number[];
}

/**
 * Line chart with one y-axis. Hover or use the arrow keys on the focused chart to read every series
 * at a date. All values are also in the table below the chart.
 */
export function LineChart({
  title,
  labels,
  longLabels,
  series,
  height = 240,
}: {
  /** Used as the chart's accessible name and the table caption. */
  title: string;
  labels: string[];
  /** Full labels for the tooltip and table, e.g. "Mon 14 Dec". */
  longLabels?: string[];
  series: LineSeries[];
  height?: number;
}) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = React.useState<number | null>(null);
  const n = labels.length;
  const { max, ticks } = niceScale(Math.max(...series.flatMap((s) => s.values)));
  const endLabels = width >= 520;
  const pad = { top: 12, right: endLabels ? 96 : 12, bottom: 28, left: 36 };
  const w = Math.max(width - pad.left - pad.right, 10);
  const h = height - pad.top - pad.bottom;
  const x = (i: number) => pad.left + (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => pad.top + h - (v / max) * h;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(w / 56))));
  const long = longLabels ?? labels;

  const path = (vals: number[]) => vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  // End labels: nudge apart when the last points are close.
  const ends = series.map((s) => ({ s, y: y(s.values[n - 1] ?? 0) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i]!.y - ends[i - 1]!.y < 16) ends[i]!.y = ends[i - 1]!.y + 16;

  const onPointer = (e: React.PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    setActive(Math.min(n - 1, Math.max(0, Math.round((px / box.width) * (n - 1)))));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActive((a) =>
        Math.min(n - 1, Math.max(0, (a ?? (e.key === 'ArrowRight' ? -1 : n)) + (e.key === 'ArrowRight' ? 1 : -1))),
      );
    } else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(n - 1);
    else if (e.key === 'Escape') setActive(null);
  };

  const tipLeft = active === null ? 0 : x(active);
  const flip = tipLeft > width - 170;

  return (
    <div className="flex flex-col gap-[var(--aras-space-sm)]">
      <ul className="flex flex-wrap gap-x-[var(--aras-space-md)] gap-y-[var(--aras-space-2xs)]" aria-label="Legend">
        {series.map((s) => (
          <li key={s.name} className="flex items-center gap-[var(--aras-space-xs)] text-small text-fg-secondary">
            <LineKey color={s.color} />
            {s.name}
          </li>
        ))}
      </ul>
      <div ref={wrapRef} className="relative" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            tabIndex={0}
            aria-label={`${title}. Use the left and right arrow keys to read each day. The same data is in the table below.`}
            onKeyDown={onKey}
            onBlur={() => setActive(null)}
            className="block overflow-visible rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} className="stroke-chart-grid" strokeWidth={1} />
                <text
                  x={pad.left - 8}
                  y={y(t)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-fg-secondary text-caption tabular-nums"
                >
                  {t}
                </text>
              </g>
            ))}
            {labels.map((l, i) =>
              i % every === 0 || i === n - 1 ? (
                <text key={i} x={x(i)} y={height - 8} textAnchor="middle" className="fill-fg-secondary text-caption">
                  {l}
                </text>
              ) : null,
            )}
            {active !== null && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={pad.top}
                y2={pad.top + h}
                className="stroke-border-strong"
                strokeWidth={1}
              />
            )}
            {series.map((s) => (
              <path
                key={s.name}
                d={path(s.values)}
                fill="none"
                className={STROKE[s.color]}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {active !== null &&
              series.map((s) => (
                <circle
                  key={s.name}
                  cx={x(active)}
                  cy={y(s.values[active] ?? 0)}
                  r={4.5}
                  className={cn(FILL[s.color], 'stroke-surface')}
                  strokeWidth={2}
                />
              ))}
            {endLabels &&
              ends.map(({ s, y: ly }) => (
                <text key={s.name} x={pad.left + w + 8} y={ly} dy="0.32em" className="fill-fg text-caption font-medium">
                  {s.name}
                </text>
              ))}
            <rect
              x={pad.left}
              y={pad.top}
              width={w}
              height={h}
              fill="transparent"
              onPointerMove={onPointer}
              onPointerLeave={() => setActive(null)}
            />
          </svg>
        )}
        {active !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 min-w-36 rounded-control border border-border bg-surface-raised p-[var(--aras-space-sm)] shadow-dropdown"
            style={{ left: flip ? undefined : tipLeft + 12, right: flip ? width - tipLeft + 12 : undefined, top: pad.top }}
          >
            <p className="mb-[var(--aras-space-2xs)] text-caption text-fg-secondary">{long[active]}</p>
            {series.map((s) => (
              <p key={s.name} className="flex items-center gap-[var(--aras-space-xs)] text-small">
                <LineKey color={s.color} />
                <span className="font-semibold tabular-nums text-fg">{s.values[active]}</span>
                <span className="text-fg-secondary">{s.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      {/* Screen readers hear the focused day without hovering. */}
      <p aria-live="polite" className="sr-only">
        {active !== null ? `${long[active]}: ${series.map((s) => `${s.name} ${s.values[active]}`).join(', ')}` : ''}
      </p>
      <details className="group text-small">
        <summary className="w-fit cursor-pointer rounded-control text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          Show as table
        </summary>
        <div
          className="mt-[var(--aras-space-sm)] max-h-64 overflow-auto rounded-control border border-border"
          tabIndex={0}
          role="region"
          aria-label={`${title} table`}
        >
          <table className="w-full text-small">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-surface-sunken">
              <tr>
                <th
                  scope="col"
                  className="px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-left font-medium text-fg-secondary"
                >
                  Day
                </th>
                {series.map((s) => (
                  <th
                    key={s.name}
                    scope="col"
                    className="px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-right font-medium text-fg-secondary"
                  >
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {long.map((l, i) => (
                <tr key={l}>
                  <th scope="row" className="px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-left font-normal text-fg">
                    {l}
                  </th>
                  {series.map((s) => (
                    <td
                      key={s.name}
                      className="px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-right tabular-nums text-fg"
                    >
                      {s.values[i]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/**
 * Ranked horizontal bars for one measure. The visible value is the text; bars are decoration,
 * so the list reads the same without them.
 */
export function BarList({
  items,
  format = (v) => String(v),
  ordered = false,
  label,
}: {
  items: { label: React.ReactNode; value: number; key?: string; color?: SeriesColor }[];
  format?: (v: number) => string;
  ordered?: boolean;
  label: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const List = ordered ? 'ol' : 'ul';
  return (
    <List aria-label={label} className="flex flex-1 flex-col justify-between gap-[var(--aras-space-md)]">
      {items.map((it, i) => (
        <li key={it.key ?? i} className="flex flex-col gap-[var(--aras-space-2xs)]">
          <div className="flex items-baseline justify-between gap-[var(--aras-space-md)] text-small">
            <span className="flex min-w-0 gap-[var(--aras-space-xs)] text-fg">
              {ordered && <span className="w-4 shrink-0 tabular-nums text-fg-secondary">{i + 1}</span>}
              <span className="truncate">{it.label}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-fg">{format(it.value)}</span>
          </div>
          <div
            aria-hidden="true"
            className={cn('h-2 rounded-pill bg-chart-track', ordered && 'ml-[calc(1rem+var(--aras-space-xs))]')}
          >
            <div
              className={cn('h-full rounded-pill', BG[it.color ?? 'chart-1'])}
              style={{ width: `${Math.max((it.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </List>
  );
}

/** Part-to-whole for ordered states, e.g. Completed / In progress / Not started. */
export function SegmentedBar({
  label,
  parts,
}: {
  label: string;
  parts: { label: string; value: number; tone: 'strong' | 'subtle' | 'track' }[];
}) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const tone = { strong: 'bg-chart-1', subtle: 'bg-chart-1-subtle', track: 'bg-chart-track' };
  return (
    <div className="flex flex-col gap-[var(--aras-space-md)]">
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-pill">
        {parts.map((p) =>
          p.value > 0 ? (
            <div
              key={p.label}
              className={cn('h-full first:rounded-l-pill last:rounded-r-pill', tone[p.tone])}
              style={{ width: `${(p.value / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <dl aria-label={label} className="flex flex-col divide-y divide-border">
        {parts.map((p) => (
          <div
            key={p.label}
            className="flex items-center gap-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-small first:pt-0 last:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-2.5 shrink-0 rounded-pill',
                tone[p.tone],
                p.tone === 'track' && 'ring-1 ring-border-strong ring-inset',
              )}
            />
            <dt className="flex-1 text-fg">{p.label}</dt>
            <dd className="font-semibold tabular-nums text-fg">{p.value.toLocaleString('en-GB')}</dd>
            <dd className="w-10 text-right tabular-nums text-fg-secondary">{Math.round((p.value / total) * 100)}%</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Swatch that matches a series in a legend. */
export function Swatch({ color }: { color: SeriesColor }) {
  return <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-pill', BG[color])} />;
}

export interface Part {
  label: string;
  value: number;
  color: SeriesColor;
}

/**
 * Donut for part-to-whole with up to four parts. The ring is decoration: the legend below it lists
 * every part with its value and share, so nothing is read from colour alone.
 */
export function Donut({
  label,
  parts,
  total,
  centerLabel = 'Total',
  showShare = true,
}: {
  label: string;
  parts: Part[];
  total?: number;
  centerLabel?: string;
  showShare?: boolean;
}) {
  const sum = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = 42;
  const c = 2 * Math.PI * r;
  const gap = parts.length > 1 ? 1.5 : 0;
  let offset = 0;
  return (
    <div className="flex flex-1 flex-col justify-around gap-[var(--aras-space-lg)]">
      <div className="relative mx-auto size-40">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" strokeWidth="14" className="stroke-chart-track" />
          {parts.map((p) => {
            const len = (p.value / sum) * c;
            const el = (
              <circle
                key={p.label}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                strokeWidth="14"
                strokeDasharray={`${Math.max(len - gap, 0)} ${c}`}
                strokeDashoffset={-offset}
                className={STROKE[p.color]}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        {total !== undefined && (
          <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-h3 tabular-nums text-fg">{total.toLocaleString('en-GB')}</span>
            <span className="text-caption text-fg-secondary">{centerLabel}</span>
          </div>
        )}
      </div>
      <dl aria-label={label} className="flex flex-col gap-[var(--aras-space-sm)]">
        {parts.map((p) => (
          <div key={p.label} className="flex items-center gap-[var(--aras-space-sm)] text-small">
            <Swatch color={p.color} />
            <dt className="flex-1 text-fg">{p.label}</dt>
            <dd className="font-semibold tabular-nums text-fg">{p.value.toLocaleString('en-GB')}</dd>
            {showShare && (
              <dd className="w-10 text-right tabular-nums text-fg-secondary">{Math.round((p.value / sum) * 100)}%</dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Vertical bars for a few categories. Each bar has its value on top, so the axis is only a guide. */
export function ColumnChart({ label, items, height = 220 }: { label: string; items: Part[]; height?: number }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const raw = max / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= raw)!;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).reverse();
  return (
    <figure className="flex flex-1 flex-col gap-[var(--aras-space-xs)]">
      <div className="flex flex-1 gap-[var(--aras-space-xs)]" style={{ minHeight: height }} aria-hidden="true">
        <div className="flex flex-col justify-between pb-8 text-caption tabular-nums text-fg-secondary">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
              {t}
            </span>
          ))}
        </div>
        <div className="relative flex flex-1 flex-col">
          <div className="absolute inset-x-0 top-0 bottom-8 flex flex-col justify-between">
            {ticks.map((t) => (
              <span key={t} className="h-px bg-chart-grid" />
            ))}
          </div>
          <div className="relative flex flex-1 items-end justify-around gap-[var(--aras-space-sm)]">
            {items.map((it) => (
              <div key={it.label} className="relative h-full w-full max-w-12">
                <span
                  className={cn('absolute inset-x-0 bottom-0 rounded-t-control', BG[it.color])}
                  style={{ height: `${(it.value / top) * 100}%` }}
                />
                <span
                  className="absolute inset-x-0 mb-1 text-center text-caption font-semibold tabular-nums text-fg"
                  style={{ bottom: `${(it.value / top) * 100}%` }}
                >
                  {it.value.toLocaleString('en-GB')}
                </span>
              </div>
            ))}
          </div>
          <div className="flex h-8 items-start justify-around gap-[var(--aras-space-sm)] pt-1">
            {items.map((it) => (
              <span key={it.label} className="w-full text-center text-caption leading-tight text-fg-secondary">
                {it.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        {label}: {items.map((i) => `${i.label} ${i.value}`).join(', ')}
      </figcaption>
    </figure>
  );
}

/** A single progress ring with the percentage in the middle. Decoration plus visible text. */
export function ProgressRing({ percent, caption, color = 'chart-2' }: { percent: number; caption: string; color?: SeriesColor }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const p = Math.min(100, Math.max(0, percent));
  return (
    <div className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="10" className="stroke-chart-track" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(p / 100) * c} ${c}`}
          className={STROKE[color]}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-h4 tabular-nums text-fg">{Math.round(p)}%</span>
        <span className="text-caption text-fg-secondary">{caption}</span>
      </div>
    </div>
  );
}
