import { useLayoutEffect, useRef, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';

/** Recharts' ResponsiveContainer often measures width 0 inside nested flex/grid; measure explicitly. */
function useChartWidth(heightPx = 260) {
  const ref = useRef(null);
  const [dims, setDims] = useState({ width: 0, height: heightPx });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      setDims({ width: w > 0 ? w : 0, height: heightPx });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [heightPx]);

  return [ref, dims];
}

export function ScoreTrendChart({ data }) {
  const [wrapRef, { width, height }] = useChartWidth(260);

  const chart = (
    <LineChart
      width={width}
      height={height}
      data={data}
      margin={{ top: 14, right: 14, left: 6, bottom: 8 }}
    >
      <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'rgba(0,0,0,0.08)' }} />
      <YAxis
        yAxisId="score"
        orientation="left"
        tick={{ fontSize: 11 }}
        tickLine={false}
        axisLine={{ stroke: 'rgba(0,0,0,0.08)' }}
        width={40}
      />
      <YAxis
        yAxisId="pct"
        orientation="right"
        domain={[0, 100]}
        tick={{ fontSize: 11 }}
        tickLine={false}
        axisLine={{ stroke: 'rgba(0,0,0,0.08)' }}
        width={36}
        tickFormatter={(v) => `${v}%`}
      />
      <Tooltip
        formatter={(value, name) =>
          String(name).toLowerCase().includes('accuracy') ? [`${value}%`, 'Accuracy'] : [value, 'Score']
        }
      />
      <Line
        yAxisId="score"
        type="linear"
        dataKey="score"
        name="Score"
        stroke="#6366F1"
        strokeWidth={2.5}
        dot={{ fill: '#6366F1', r: 4 }}
        activeDot={{ r: 6 }}
        connectNulls
        isAnimationActive={false}
      />
      <Line
        yAxisId="pct"
        type="linear"
        dataKey="accuracy"
        name="Accuracy"
        stroke="#8B5CF6"
        strokeWidth={2}
        strokeDasharray="5 5"
        dot={{ fill: '#8B5CF6', r: 3 }}
        connectNulls
        isAnimationActive={false}
      />
    </LineChart>
  );

  return (
    <div ref={wrapRef} className="w-full min-w-0 h-[260px]" aria-label="Score trend chart">
      {width > 40 ? chart : <div className="h-full w-full rounded-xl bg-canvas/80" aria-hidden />}
    </div>
  );
}

export function CategoryMasteryChart({ data }) {
  const [wrapRef, { width, height }] = useChartWidth(260);
  const rows = (data || []).map((d) => ({
    ...d,
    accuracy: Number(d.accuracy) || 0,
    categoryName: d.categoryName?.length > 14 ? `${d.categoryName.slice(0, 13)}…` : d.categoryName,
  }));

  const chart = (
    <BarChart width={width} height={height} data={rows} margin={{ top: 10, right: 10, left: 4, bottom: 4 }}>
      <CartesianGrid stroke="rgba(0,0,0,0.06)" vertical={false} />
      <XAxis dataKey="categoryName" tick={{ fontSize: 10 }} tickLine={false} interval={0} angle={-18} textAnchor="end" height={52} />
      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} width={36} />
      <Tooltip formatter={(v) => [`${v}%`, 'Accuracy']} />
      <Bar dataKey="accuracy" fill="#8B5CF6" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false} />
    </BarChart>
  );

  return (
    <div ref={wrapRef} className="w-full min-w-0 h-[260px]" aria-label="Category mastery chart">
      {width > 40 ? chart : <div className="h-full w-full rounded-xl bg-canvas/80" aria-hidden />}
    </div>
  );
}
