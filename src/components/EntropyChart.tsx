import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

interface Props {
  blocks: { offset: number; entropy: number }[]
}

export default function EntropyChart({ blocks }: Props) {
  let data = blocks
  if (blocks.length > 120) {
    const step = Math.ceil(blocks.length / 100)
    data = blocks.filter((_, i) => i % step === 0)
  }

  const chartData = data.map((b) => ({
    offset: b.offset,
    entropy: Number(b.entropy.toFixed(3)),
    label: b.offset < 1024 ? `${b.offset}B` : `${(b.offset / 1024).toFixed(0)}K`,
  }))

  return (
    <div className="h-36 -mx-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="entGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fill: '#64748b', fontSize: 10 }}
            interval="preserveStartEnd"
            minTickGap={40}
          />
          <YAxis domain={[0, 8]} tick={{ fill: '#64748b', fontSize: 10 }} width={28} />
          <Tooltip
            contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#94a3b8' }}
            formatter={(v: number) => [v.toFixed(3), 'Entropy']}
            labelFormatter={(_, payload) => {
              const p = payload?.[0]?.payload
              return p ? `Offset ${p.offset}` : ''
            }}
          />
          <Area
            type="monotone"
            dataKey="entropy"
            stroke="#22d3ee"
            strokeWidth={1.5}
            fill="url(#entGrad)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
