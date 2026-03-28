'use client'

import { motion } from 'framer-motion'
import { Activity, Zap, ShieldCheck, Target } from 'lucide-react'

const NODES = [
    { icon: Activity, label: 'SCAN RATE', value: '1.2ms', color: 'text-purple-400', top: '15%', left: '10%' },
    { icon: Zap, label: 'LATENCY', value: '45fps', color: 'text-cyan-400', top: '25%', left: '80%' },
    { icon: Target, label: 'PRECISION', value: '99.4%', color: 'text-emerald-400', top: '65%', left: '15%' },
    { icon: ShieldCheck, label: 'SECURE', value: 'AES-256', color: 'text-pink-400', top: '75%', left: '85%' }
]

export const HudNodes = () => {
    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden hidden md:block">
            {NODES.map((node, i) => (
                <motion.div
                    key={i}
                    className="absolute p-3 rounded-xl bg-slate-900/40 backdrop-blur-md border border-white/5 flex items-center gap-3 shadow-xl"
                    style={{ top: node.top, left: node.left }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                        y: [-10, 10, -10]
                    }}
                    transition={{
                        opacity: { delay: i * 0.4 },
                        scale: { delay: i * 0.4 },
                        y: { duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }
                    }}
                >
                    <div className={`p-2 rounded-lg bg-slate-800/50 ${node.color}`}>
                        <node.icon className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] uppercase tracking-tighter text-slate-500 font-bold">{node.label}</p>
                        <p className="text-xs font-mono text-slate-200">{node.value}</p>
                    </div>
                    <div className="absolute -inset-0.5 rounded-xl border border-white/10 opacity-20" />
                </motion.div>
            ))}
        </div>
    )
}
