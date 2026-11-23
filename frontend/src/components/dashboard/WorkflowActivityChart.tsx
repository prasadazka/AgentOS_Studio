"use client";

/**
 * Seven-day workflow-run chart, traced from the Figma export.
 *
 * Geometry is the design's: a 932x260 frame, plot area x 88..856 (7 points,
 * 128px apart), gridlines at y 28/84/140/196, 3px indigo line over a 135deg
 * gradient fill, 6px dots with a 2px white ring. The SVG keeps that viewBox and
 * scales proportionally, so it stays true at any card width.
 */

const FRAME_W = 932;
const FRAME_H = 260;
const PLOT_LEFT = 88;
const STEP = 128;
const BASELINE_Y = 196; // the zero gridline
const TOP_Y = 28; // the max gridline
const GRID_LINES = 4; // 0, 1/3, 2/3, max

export interface ActivityPoint {
  label: string;
  value: number;
}

/** Catmull-Rom through the points, emitted as cubic beziers. */
function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(
      2
    )} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Smallest multiple of 3 that clears the data, so the axis gets whole-number ticks. */
function niceMax(dataMax: number): number {
  return Math.max(3, Math.ceil(dataMax / 3) * 3);
}

export default function WorkflowActivityChart({
  data,
  loading = false,
}: {
  data: ActivityPoint[];
  loading?: boolean;
}) {
  if (loading) {
    return <div className="h-[260px] w-full animate-pulse rounded-lg bg-gray-100" />;
  }

  const isEmpty = data.length > 0 && data.every((d) => d.value === 0);
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const span = BASELINE_Y - TOP_Y;
  const y = (v: number) => BASELINE_Y - (v / max) * span;

  const points = data.map((d, i) => ({
    x: PLOT_LEFT + i * STEP,
    y: y(d.value),
  }));

  const line = smoothPath(points);
  const area =
    points.length > 1
      ? `${line} L${points[points.length - 1].x} ${BASELINE_Y} L${points[0].x} ${BASELINE_Y} Z`
      : "";

  const ticks = Array.from({ length: GRID_LINES }, (_, i) => {
    const value = (max / (GRID_LINES - 1)) * (GRID_LINES - 1 - i);
    return { value, y: TOP_Y + i * (span / (GRID_LINES - 1)) };
  });

  return (
    <svg
      viewBox={`0 0 ${FRAME_W} ${FRAME_H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Workflow runs across the last seven days"
    >
      <defs>
        <linearGradient id="workflow-area" x1="0" y1="0" x2="1" y2="1">
          <stop offset="25%" stopColor="#1C2FBA" stopOpacity="0.149" />
          <stop offset="75%" stopColor="#1C2FBA" stopOpacity="0.0196" />
        </linearGradient>
      </defs>

      {/* Gridlines + y-axis labels */}
      {ticks.map((t) => (
        <g key={t.value}>
          <rect x={PLOT_LEFT - 36} y={t.y} width={852} height={1} fill="#EEF2F6" />
          <text
            x={32}
            y={t.y + 4}
            textAnchor="end"
            className="fill-gray-500 text-[12px]"
          >
            {Math.round(t.value)}
          </text>
        </g>
      ))}

      {points.length > 1 && (
        <>
          <path d={area} fill="url(#workflow-area)" />
          <path
            d={line}
            fill="none"
            stroke="#1C2FBA"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {points.map((p, i) => (
        <circle
          key={data[i].label}
          cx={p.x}
          cy={p.y}
          r={6}
          fill="#1C2FBA"
          stroke="white"
          strokeWidth={2}
        />
      ))}

      {/* X-axis labels */}
      {data.map((d, i) => (
        <text
          key={d.label}
          x={PLOT_LEFT + i * STEP}
          y={245}
          textAnchor="middle"
          className="fill-gray-500 text-[12px]"
        >
          {d.label}
        </text>
      ))}

      {isEmpty && (
        <text
          x={(PLOT_LEFT + (FRAME_W - 76)) / 2}
          y={112}
          textAnchor="middle"
          className="fill-gray-500 text-[14px]"
        >
          No workflow runs in the last seven days.
        </text>
      )}
    </svg>
  );
}
