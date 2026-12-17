import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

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
        <div className="skeleton-chart" aria-busy="true" />
      ) : data.length === 0 ? (
        <div className="empty-state compact">
          <div className="empty-icon" aria-hidden="true">
            ~
          </div>
          <p>Add readings in this month to visualize your glucose trend.</p>
        </div>
      ) : (
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={data}
              margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="dayLabel"
                tick={{ fontSize: 12, fill: '#475569' }}
                stroke="#cbd5e1"
              />
              <YAxis
                domain={[40, 'auto']}
                tick={{ fontSize: 12, fill: '#475569' }}
                stroke="#cbd5e1"
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine
                y={140}
                stroke="#14b8a6"
                strokeDasharray="4 4"
                label={{
                  value: '140',
                  position: 'right',
                  fill: '#0f766e',
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="average"
                stroke="#0d9488"
                strokeWidth={3}
                dot={{ r: 4, fill: '#0d9488', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
