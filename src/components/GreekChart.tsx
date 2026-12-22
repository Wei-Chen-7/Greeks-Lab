import { lazy, memo, Suspense } from 'react'
import { fmt } from '../lib/format'
import type { LinePlotProps } from './LinePlot'

// Recharts is most of the bundle, so it lives in its own chunk. The import starts
// right away (not on first render), and a failed download only costs the plots.
const linePlot = import('./LinePlot').catch(() => ({ default: PlotUnavailable }))
const LinePlot = lazy(() => linePlot)

function PlotUnavailable() {
  return <p className="text-xs text-term-muted">Chart failed to load. Reload the page to retry.</p>
}

interface GreekChartProps extends LinePlotProps {
  /** The metric's value at the current parameters, shown in the header. */
  currentValue: number
}

function GreekChartImpl({
  metric,
  axis,
  data,
  referenceX,
  strikeMarkers,
  currentValue,
}: GreekChartProps) {
  return (
    <div className="flex flex-col rounded-lg border border-term-border bg-term-panel p-3">
      <div className="mb-1 flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-sm font-semibold tracking-wide text-term-text">{metric.label}</h3>
          <span className="text-[10px] uppercase tracking-wider text-term-faint">{metric.unit}</span>
        </div>
        <span className="font-mono text-sm tabular-nums text-accent">
          {fmt(currentValue, metric.precision)}
        </span>
      </div>
      <div className="h-40 w-full">
        <Suspense fallback={null}>
          <LinePlot
            metric={metric}
            axis={axis}
            data={data}
            referenceX={referenceX}
            strikeMarkers={strikeMarkers}
          />
        </Suspense>
      </div>
    </div>
  )
}

export const GreekChart = memo(GreekChartImpl)
