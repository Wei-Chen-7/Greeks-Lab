import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AxisMeta, MetricMeta } from '../lib/metrics'
import { chartColors } from '../lib/theme'
import { fmt, fmtTick } from '../lib/format'
import type { SeriesPoint } from '../lib/types'

export interface LinePlotProps {
  metric: MetricMeta
  axis: AxisMeta
  data: SeriesPoint[]
  /** Where to draw the vertical reference line (current axis value). */
  referenceX: number
  /** Strike(s) to mark with faint vertical lines (only meaningful on the spot axis). */
  strikeMarkers?: number[]
}

interface TooltipPayload {
  value: number
  payload: SeriesPoint
}

function ChartTooltip({
  active,
  payload,
  axis,
  metric,
}: {
  active?: boolean
  payload?: TooltipPayload[]
  axis: AxisMeta
  metric: MetricMeta
}) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0].payload
  return (
    <div className="rounded-md border border-term-border bg-term-bg/95 px-2.5 py-1.5 text-xs shadow-lg">
      <div className="text-term-muted">
        {axis.short}: <span className="text-term-text">{axis.format(point.x)}</span>
      </div>
      <div className="text-term-muted">
        {metric.label}:{' '}
        <span className="font-mono text-accent">{fmt(payload[0].value, metric.precision)}</span>
      </div>
    </div>
  )
}

/** The Recharts plot itself. Loaded lazily by GreekChart: this is the only user of Recharts. */
export default function LinePlot({
  metric,
  axis,
  data,
  referenceX,
  strikeMarkers = [],
}: LinePlotProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 6, right: 10, bottom: 2, left: -6 }}>
        <CartesianGrid stroke={chartColors.grid} strokeDasharray="2 4" />
        <XAxis
          dataKey="x"
          type="number"
          domain={['dataMin', 'dataMax']}
          tickFormatter={axis.format}
          stroke={chartColors.axis}
          tick={{ fill: chartColors.tick, fontSize: 10 }}
          tickCount={6}
          tickLine={false}
        />
        <YAxis
          stroke={chartColors.axis}
          tick={{ fill: chartColors.tick, fontSize: 10 }}
          tickFormatter={fmtTick}
          width={48}
          tickLine={false}
        />
        <Tooltip
          content={<ChartTooltip axis={axis} metric={metric} />}
          isAnimationActive={false}
          cursor={{ stroke: chartColors.axis, strokeDasharray: '3 3' }}
        />
        <ReferenceLine y={0} stroke={chartColors.zeroLine} strokeWidth={1} />
        {strikeMarkers.map((k) => (
          <ReferenceLine
            key={k}
            x={k}
            stroke={chartColors.strike}
            strokeDasharray="2 3"
            strokeWidth={1}
          />
        ))}
        <ReferenceLine
          x={referenceX}
          stroke={chartColors.reference}
          strokeDasharray="4 3"
          strokeWidth={1.5}
        />
        <Line
          type="monotone"
          dataKey={metric.key}
          stroke={chartColors.accent}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
