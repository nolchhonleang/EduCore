import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '@/lib/utils'

const COLORS = ['#1d5fd4', '#0d9488', '#0284c7', '#475569', '#3b82f6', '#64748b']

type NamedValue = { name: string; value: number }

function ChartTip({ active, payload, label }: { active?: boolean; payload?: Array<{ name?: string; value?: number | string; color?: string }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      {label && <div className="mb-1 font-semibold text-[var(--text)]">{label}</div>}
      {payload.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2 text-[var(--text-muted)]">
          <span className="h-2 w-2 rounded-full" style={{ background: item.color ?? COLORS[idx % COLORS.length] }} />
          <span>{item.name}</span>
          <span className="ml-auto font-bold tabular-nums text-[var(--text)]">{item.value}</span>
        </div>
      ))}
    </div>
  )
}

export function CompositionBars({ data, className }: { data: NamedValue[]; className?: string }) {
  return (
    <div className={cn('h-56 w-full min-w-0 sm:h-64', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
          <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={72} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(47,116,239,0.06)' }} />
          <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={14}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function OperationsArea({ data, className }: { data: Array<{ name: string; value: number }>; className?: string }) {
  return (
    <div className={cn('h-56 w-full', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="opsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1d5fd4" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#1d5fd4" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
          <Tooltip content={<ChartTip />} />
          <Area type="monotone" dataKey="value" name="Volume" stroke="#1d5fd4" strokeWidth={2.4} fill="url(#opsFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function ShareDonut({ data, className, centerLabel }: { data: NamedValue[]; className?: string; centerLabel?: string }) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  return (
    <div className={cn('relative h-56 w-full', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3} stroke="none">
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)]">{centerLabel ?? 'Total'}</div>
        <div className="font-display text-xl font-bold tabular-nums tracking-[-0.03em]">{total.toLocaleString()}</div>
      </div>
    </div>
  )
}

export function MiniBars({ data, className }: { data: NamedValue[]; className?: string }) {
  return (
    <div className={cn('h-40 w-full', className)}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(15,118,110,0.08)' }} />
          <Bar dataKey="value" radius={[8, 8, 4, 4]} fill="#0d9488" barSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
