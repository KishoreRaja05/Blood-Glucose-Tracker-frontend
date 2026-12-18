import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import GlucoseLoader from './GlucoseLoader';

function buildDailyTrendData(readings) {
  const byDate = new Map();

  for (const r of readings) {
    if (!byDate.has(r.date)) {
      byDate.set(r.date, []);
    }
    byDate.get(r.date).push(r.value);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, values]) => {
      const sum = values.reduce((acc, v) => acc + v, 0);
      return {
        date,
        dayLabel: date.slice(5),
        average: Number((sum / values.length).toFixed(1)),
        highest: Math.max(...values),
        lowest: Math.min(...values),
        count: values.length,
      };
    });
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <strong>{point.date}</strong>
      <div>Avg: {point.average} mg/dl</div>
      <div>
        Range: {point.lowest} – {point.highest} mg/dl ({point.count}{' '}
        {point.count === 1 ? 'reading' : 'readings'})
      </div>
    </div>
  );
}

export default function GlucoseChart({ readings, rangeLabel, loading }) {
  const data = buildDailyTrendData(readings);

  return (
    <section
      className="card panel-card chart-card animate-enter"
      style={{ animationDelay: '220ms' }}
    >
      <div className="panel-header">
        <div>
          <h3>Monthly Glucose Trend</h3>
          <p className="muted-text">
            Daily average trend ({rangeLabel || 'Month-to-date'})
          </p>
        </div>
        <span className="count-badge">{data.length} active days</span>
      </div>

      {loading ? (
        <GlucoseLoader label="Preparing your glucose insights..." compact />
      ) : data.length === 0 ? (
        <div className="empty-state compact">
          <div className="empty-icon" aria-hidden="true">
            ~
          </div>
          <p>Add readings in this month to visualize your glucose trend.</p>
        </div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={256}>
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 18, left: -12, bottom: 4 }}
            >
              <defs>
                <linearGradient id="glucoseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8175B7" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#E9DDF5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE5F2" />
              <XAxis
                dataKey="dayLabel"
                tick={{ fontSize: 12, fill: '#77738A' }}
                stroke="#D8D0E8"
              />
              <YAxis
                domain={[40, 'auto']}
                tick={{ fontSize: 12, fill: '#77738A' }}
                stroke="#D8D0E8"
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={140}
                stroke="#8175B7"
                strokeDasharray="4 4"
                label={{
                  value: '140',
                  position: 'right',
                  fill: '#66549B',
                  fontSize: 11,
                }}
              />
              <Area
                type="monotone"
                dataKey="average"
                fill="url(#glucoseAreaGrad)"
                stroke="none"
                isAnimationActive={true}
                animationDuration={750}
              />
              <Line
                type="monotone"
                dataKey="average"
                stroke="#66549B"
                strokeWidth={3}
                dot={{ r: 4, fill: '#8175B7', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 6, fill: '#66549B', stroke: '#ffffff', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={850}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
