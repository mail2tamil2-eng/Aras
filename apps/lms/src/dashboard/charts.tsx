import * as React from 'react';
import { TrendDownIcon, TrendUpIcon, cn } from '@tamilarasan/aras-ui';

/*
 * TODO(aras): candidate components. Small chart parts for dashboards: LineChart, BarList, SegmentedBar,
 * Sparkline and Delta.
 * Colours come from the `chart-*` tokens only. Series colours carry identity; text stays in text colours.
 */

type SeriesColor = 'chart-1' | 'chart-2';
const STROKE: Record<SeriesColor, string> = { 'chart-1': 'stroke-chart-1', 'chart-2': 'stroke-chart-2' };
const FILL: Record<SeriesColor, string> = { 'chart-1': 'fill-chart-1', 'chart-2': 'fill-chart-2' };
const BG: Record<SeriesColor, string> = { 'chart-1': 'bg-chart-1', 'chart-2': 'bg-chart-2' };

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
  items: { label: React.ReactNode; value: number; key?: string }[];
  format?: (v: number) => string;
  ordered?: boolean;
  label: string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const List = ordered ? 'ol' : 'ul';
  return (
    <List aria-label={label} className="flex flex-col gap-[var(--aras-space-md)]">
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
            <div className="h-full rounded-pill bg-chart-1" style={{ width: `${Math.max((it.value / max) * 100, 2)}%` }} />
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

/** Tiny trend line for a KPI. Decoration only: the number and the delta carry the meaning. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  const w = 96;
  const h = 28;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const pts = values.map((v, i) => [(i / Math.max(values.length - 1, 1)) * w, h - 2 - ((v - min) / span) * (h - 4)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lx, ly] = pts[pts.length - 1]!;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} className={cn('h-7 w-24 overflow-visible', className)}>
      <path d={`${line} L${w},${h} L0,${h} Z`} className="fill-chart-1-subtle opacity-40" />
      <path d={line} className="fill-none stroke-chart-1" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={2.5} className="fill-chart-1" />
    </svg>
  );
}

/**
 * Change against the previous period. Up is good by default; pass `upIsGood={false}` for things like
 * overdue counts. The text says the direction, so colour is not the only cue.
 */
export function Delta({
  now,
  before,
  versus,
  upIsGood = true,
}: {
  now: number;
  before: number;
  /** Read by screen readers, e.g. "the previous 7 days". */
  versus: string;
  upIsGood?: boolean;
}) {
  const change = before ? Math.round(((now - before) / before) * 100) : 0;
  const flat = change === 0;
  const good = flat ? null : change > 0 === upIsGood;
  const Icon = change >= 0 ? TrendUpIcon : TrendDownIcon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-pill px-1.5 text-caption font-semibold tabular-nums',
        good === null
          ? 'bg-surface-sunken text-fg-secondary'
          : good
            ? 'bg-success-bg text-success-fg'
            : 'bg-danger-bg text-danger-fg',
      )}
    >
      {!flat && <Icon aria-hidden="true" className="size-3" />}
      <span aria-hidden="true">{flat ? '0%' : `${change > 0 ? '+' : ''}${change}%`}</span>
      <span className="sr-only">
        {flat ? `No change on ${versus}` : `${change > 0 ? 'Up' : 'Down'} ${Math.abs(change)}% on ${versus}`}
      </span>
    </span>
  );
}
