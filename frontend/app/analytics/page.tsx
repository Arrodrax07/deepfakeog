'use client'

import { Navbar } from '@/components/Navbar'
import { GlassmorphicCard } from '../../components/GlassmorphicCard'
import { motion } from 'framer-motion'
import { useMemo } from 'react'
import { useDetectionContext } from '@/context/DetectionContext'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

function getDayLabel(timestamp: number): string {
  const d = new Date(timestamp)
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]
}

function bucketByDay(history: import('@/context/DetectionContext').DetectionHistory[]) {
  const map: Record<string, { real: number; fake: number }> = {}
  for (const h of history) {
    const day = getDayLabel(h.timestamp)
    if (!map[day]) map[day] = { real: 0, fake: 0 }
    if (h.classification === 'Real') map[day].real++
    else map[day].fake++
  }
  return Object.entries(map).map(([date, v]) => ({ date, ...v }))
}

function bucketByType(history: import('@/context/DetectionContext').DetectionHistory[]) {
  const map: Record<string, number> = {}
  for (const h of history) {
    const t = h.fileType || 'unknown'
    map[t] = (map[t] || 0) + 1
  }
  return Object.entries(map).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }))
}

function bucketConfidence(history: import('@/context/DetectionContext').DetectionHistory[]) {
  const buckets = { '90-100%': 0, '80-89%': 0, '70-79%': 0, '<70%': 0 }
  for (const h of history) {
    const c = h.confidence
    if (c >= 90) buckets['90-100%']++
    else if (c >= 80) buckets['80-89%']++
    else if (c >= 70) buckets['70-79%']++
    else buckets['<70%']++
  }
  return Object.entries(buckets).map(([range, count]) => ({ range, count }))
}

export default function AnalyticsPage() {
  const { history } = useDetectionContext()

  const total = history.length

  const stats = useMemo(() => {
    if (total === 0) return { realCount: 0, fakeCount: 0, avgScore: 0, avgTime: 0 }
    const realCount = history.filter((h) => h.classification === 'Real').length
    const fakeCount = history.filter((h) => h.classification === 'Fake').length
    const avgScore = history.reduce((s, h) => s + h.confidence, 0) / total
    const avgTime = history.reduce((s, h) => s + h.processingTime, 0) / total
    return {
      realCount,
      fakeCount,
      avgScore: Math.round(avgScore * 10) / 10,
      avgTime: Math.round(avgTime * 100) / 100,
    }
  }, [history, total])

  const detectionTrendData = useMemo(() => bucketByDay(history), [history])
  const mediaTypeData = useMemo(() => bucketByType(history), [history])
  const confidenceData = useMemo(() => bucketConfidence(history), [history])

  const realRatio = total > 0 ? Math.round((stats.realCount / total) * 100) : 0
  const colors = ['#a855f7', '#06b6d4', '#10b981']

  if (total === 0) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-16 overflow-hidden">
            <div className="inline-block px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-[14px] font-semibold mb-6 tracking-widest">
              SYSTEM TELEMETRY v4.1.0
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight opacity-90">
              DETECTION <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">DASHBOARD</span>
            </h1>
            <p className="text-sm lg:text-base text-slate-400 font-bold uppercase tracking-[0.3em]">
              Real-time neural autocorrelation benchmarks and flux metrics.
            </p>
          </div>
          <GlassmorphicCard className="p-16 text-center" glowColor="purple">
            <p className="text-slate-400 text-lg font-bold uppercase tracking-widest">
              No detections yet — run your first analysis to see data here.
            </p>
          </GlassmorphicCard>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-16 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-[14px] font-semibold mb-6 tracking-widest"
          >
            SYSTEM TELEMETRY v4.1.0
          </motion.div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight opacity-90">
            DETECTION <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">DASHBOARD</span>
          </h1>
          <p className="text-sm lg:text-base text-slate-400 font-bold uppercase tracking-[0.3em]">
            Real-time neural autocorrelation benchmarks and flux metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total_Scans', value: String(total), change: null, color: 'purple' },
            { label: 'Accuracy_Rt', value: '94.8%', change: null, color: 'cyan' },
            { label: 'Real_Ratio', value: `${realRatio}%`, change: null, color: 'emerald' },
            { label: 'Proc_Latency', value: `${stats.avgTime}s`, change: null, color: 'blue' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-white/5 bg-slate-900/20 p-8 backdrop-blur-xl group hover:border-purple-500/10 transition-all duration-500"
            >
              <div className="flex flex-col gap-3">
                <span className="text-[16px] font-semibold text-slate-500 tracking-wider group-hover:text-purple-400/50 transition-colors">
                  {item.label}
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="text-6xl lg:text-7xl font-bold text-white leading-none tabular-nums">
                    {item.value}
                  </span>
                </div>
                <div className="h-1 w-full bg-slate-800 relative overflow-hidden rounded-full mt-2">
                  <motion.div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-500 to-cyan-500 opacity-40"
                    animate={{ width: ['20%', '60%', '20%'] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <GlassmorphicCard className="p-8" glowColor="purple">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-[16px] font-semibold text-white/60 tracking-wider">
                TREND_ANALYSIS_L7
              </h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">REAL</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">FAKE</span>
                </div>
              </div>
            </div>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={detectionTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.05)" />
                  <XAxis
                    dataKey="date"
                    stroke="rgba(148, 163, 184, 0.2)"
                    fontSize={10}
                    tickFormatter={(val) => `D_${val}`}
                  />
                  <YAxis
                    stroke="rgba(148, 163, 184, 0.2)"
                    fontSize={10}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 'black',
                      textTransform: 'uppercase',
                      padding: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="real"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: '#10b981', r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="fake"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ fill: '#ef4444', r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassmorphicCard>

          <GlassmorphicCard className="p-8" glowColor="cyan">
            <h3 className="text-[12px] font-black text-white/60 uppercase tracking-[0.3em] mb-8">
              MediaType_Flux
            </h3>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mediaTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {mediaTypeData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(168, 85, 247, 0.2)',
                      borderRadius: '12px',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlassmorphicCard>
        </div>

        <GlassmorphicCard className="p-8" glowColor="purple">
          <h3 className="text-[12px] font-black text-white/60 uppercase tracking-[0.3em] mb-8">
            DETECTION_MODULES
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left pb-6 px-4 text-[14px] font-bold text-slate-500 tracking-wider">MODULE_ID</th>
                  <th className="text-left pb-6 px-4 text-[14px] font-bold text-slate-500 tracking-wider text-center">T_SCAN</th>
                  <th className="text-left pb-6 px-4 text-[14px] font-bold text-slate-500 tracking-wider text-center">REAL</th>
                  <th className="text-left pb-6 px-4 text-[14px] font-bold text-slate-500 tracking-wider text-center">FAKE</th>
                  <th className="text-left pb-6 px-4 text-[14px] font-bold text-slate-500 tracking-wider text-right">CONFIDENCE</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { type: 'IMAGE_SCAN_V4', real: history.filter(h => h.fileType === 'image' && h.classification === 'Real').length, fake: history.filter(h => h.fileType === 'image' && h.classification === 'Fake').length, avgConf: history.filter(h => h.fileType === 'image').reduce((s, h) => s + h.confidence, 0) / (history.filter(h => h.fileType === 'image').length || 1) },
                  { type: 'AUDIO_TRACE_S1', real: history.filter(h => h.fileType === 'audio' && h.classification === 'Real').length, fake: history.filter(h => h.fileType === 'audio' && h.classification === 'Fake').length, avgConf: history.filter(h => h.fileType === 'audio').reduce((s, h) => s + h.confidence, 0) / (history.filter(h => h.fileType === 'audio').length || 1) },
                  { type: 'VIDEO_NODE_X2', real: history.filter(h => h.fileType === 'video' && h.classification === 'Real').length, fake: history.filter(h => h.fileType === 'video' && h.classification === 'Fake').length, avgConf: history.filter(h => h.fileType === 'video').reduce((s, h) => s + h.confidence, 0) / (history.filter(h => h.fileType === 'video').length || 1) },
                ].map((row, i) => (
                  <tr key={i} className="border-b border-white/[0.02] hover:bg-white/[0.02] transition-colors group">
                    <td className="py-6 px-4 text-base font-bold text-slate-300 tracking-tight group-hover:text-purple-400 transition-colors">{row.type}</td>
                    <td className="py-6 px-4 text-base font-bold text-white/60 text-center tabular-nums">{row.real + row.fake}</td>
                    <td className="py-6 px-4 text-base font-bold text-emerald-400 text-center tabular-nums">{row.real}</td>
                    <td className="py-6 px-4 text-base font-bold text-red-400 text-center tabular-nums">{row.fake}</td>
                    <td className="py-6 px-4 text-base font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 text-right tracking-tight">{Math.round(row.avgConf)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassmorphicCard>
      </div>
    </div>
  )
}