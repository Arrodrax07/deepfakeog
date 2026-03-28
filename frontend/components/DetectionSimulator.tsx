'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { Search, ShieldAlert, Cpu, Activity, Play } from 'lucide-react'

export const DetectionSimulator = () => {
    const containerRef = useRef<HTMLDivElement>(null)
    const isVisible = useInView(containerRef, { amount: 0.5 })
    const [status, setStatus] = useState<'idle' | 'scanning' | 'detected'>('idle')
    const [progress, setProgress] = useState(0)

    useEffect(() => {
        if (isVisible && status === 'idle') {
            setStatus('scanning')
        } else if (!isVisible && status !== 'idle') {
            setStatus('idle')
            setProgress(0)
        }
    }, [isVisible, status])

    useEffect(() => {
        if (status === 'scanning') {
            const timer = setInterval(() => {
                setProgress(p => {
                    if (p >= 100) {
                        clearInterval(timer)
                        setTimeout(() => setStatus('detected'), 800)
                        return 100
                    }
                    return p + 1.2
                })
            }, 40)
            return () => clearInterval(timer)
        }
    }, [status])

    const faceBoxes = [
        { top: '30%', left: '40%', w: '12%', h: '10%', name: 'NEURAL_NODE_01' },
        { top: '45%', left: '55%', w: '10%', h: '12%', name: 'NEURAL_NODE_02' },
        { top: '55%', left: '35%', w: '15%', h: '8%', name: 'TEMPORAL_DRIFT' },
    ]

    return (
        <section ref={containerRef} className="py-24 px-4 relative z-20 my-16">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16 space-y-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        className="inline-block px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-[12px] font-semibold mb-1 tracking-widest"
                    >
                        NEURAL_ANALYSIS_PROTOCOL
                    </motion.div>
                    <h2 className="text-4xl lg:text-5xl font-bold text-white tracking-tight opacity-90 leading-tight">
                        LIVE <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">DETECTION</span> ENGINE
                    </h2>
                    <p className="text-slate-500 text-sm lg:text-base font-bold uppercase tracking-[0.3em] max-w-2xl mx-auto">
                        Real-time neural autocorrelation and feature extraction across distributed GPU clusters.
                    </p>
                </div>

                <div className="relative rounded-[2.5rem] border border-white/5 bg-slate-950/40 p-12 backdrop-blur-2xl shadow-2xl overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                    { }
                    <div className="flex justify-between items-start mb-12 relative z-20">
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <Activity className="h-6 w-6 text-purple-400 opacity-50" />
                                <span className="text-[12px] font-black text-purple-400/60 uppercase tracking-[0.4em]">NEURAL_SYNC: 98.2%</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Cpu className="h-6 w-6 text-cyan-400 opacity-50" />
                                <span className="text-[12px] font-black text-cyan-400/60 uppercase tracking-[0.4em]">BUFFER_LOAD: ACTIVE</span>
                            </div>
                        </div>
                        <div className="text-right space-y-2">
                            <div className="text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">DEEP_GUARD</div>
                            <div className="text-purple-500/30 text-[10px] font-black uppercase tracking-[0.4em]">NODE_ID: 0xFF_72A_CLUSTER_09</div>
                        </div>
                    </div>

                    { }
                    <div className="relative aspect-video rounded-3xl border border-white/10 bg-black overflow-hidden shadow-2xl group/viewport">
                        { }
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(168,85,247,0.05),transparent)] opacity-50" />

                        { }
                        <motion.div
                            className="absolute inset-0 w-full h-full"
                            animate={status === 'scanning' ? {
                                filter: ['grayscale(0.4) brightness(1)', 'grayscale(0) brightness(1.05)', 'grayscale(0.4) brightness(1)'],
                            } : status === 'detected' ? {
                                scale: 1.02,
                                filter: 'grayscale(0) brightness(1.1) saturate(1.2)'
                            } : {
                                filter: 'grayscale(1) brightness(0.4)',
                            }}
                            transition={{ duration: 2, repeat: status === 'scanning' ? Infinity : 0 }}
                        >
                            <img
                                src="/avatar.jpg"
                                alt="Subject"
                                className="w-full h-full object-cover"
                            />
                        </motion.div>

                        { }
                        <AnimatePresence>
                            {status === 'scanning' && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-30 pointer-events-none"
                                >
                                    { }
                                    <motion.div
                                        className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500/40 to-transparent shadow-[0_0_30px_rgba(168,85,247,0.5)]"
                                        animate={{ y: ['0%', '100%'] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                    />

                                    { }
                                    {faceBoxes.map((box, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: [0, 1, 0.4] }}
                                            transition={{ delay: i * 0.5, duration: 2, repeat: Infinity }}
                                            className="absolute border-2 border-dashed border-cyan-400/30"
                                            style={{ top: box.top, left: box.left, width: box.w, height: box.h }}
                                        >
                                            <span className="absolute -top-6 left-0 text-[10px] font-black text-cyan-400 uppercase tracking-widest bg-black/60 px-2 py-1">
                                                {box.name}
                                            </span>
                                        </motion.div>
                                    ))}

                                    { }
                                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-8">
                                        <div className="relative">
                                            <motion.div
                                                className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full"
                                                animate={{ scale: [1, 1.4, 1] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                            />
                                            <div className="flex items-center gap-3 px-6 py-3 rounded-full bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-xl">
                                                <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                                                <span className="text-[14px] font-bold text-cyan-400 tracking-wider">
                                                    ANALYZING NEURAL CORE...
                                                </span>
                                            </div>
                                        </div>

                                        <div className="w-96 space-y-4">
                                            <div className="flex justify-between text-[12px] font-black text-purple-400 uppercase tracking-widest">
                                                <span>NEURAL_INTEGRITY_INDEX</span>
                                                <span className="tabular-nums">{Math.round(progress)}%</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-900/80 rounded-full border border-white/10 overflow-hidden shadow-inner">
                                                <motion.div
                                                    className="h-full bg-gradient-to-r from-purple-500 via-cyan-500 to-purple-500"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        { }
                        <AnimatePresence>
                            {status === 'detected' && (
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.9, opacity: 0 }}
                                    className="absolute inset-0 z-40 flex items-center justify-center p-12 bg-black/60 backdrop-blur-md"
                                >
                                    <div className="w-full max-w-2xl p-16 rounded-[3rem] bg-red-500/10 border border-red-500/30 backdrop-blur-3xl shadow-[0_0_120px_rgba(239,68,68,0.3)] relative overflow-hidden group/result">
                                        <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-100" />

                                        <div className="flex flex-col items-center text-center space-y-12">
                                            <motion.div
                                                initial={{ scale: 0.8 }}
                                                animate={{ scale: [0.8, 1.1, 1] }}
                                                className="p-6 rounded-2xl bg-red-500/20 border border-red-500/40 shadow-[0_0_40px_rgba(239,68,68,0.3)]"
                                            >
                                                <ShieldAlert className="h-14 w-14 text-red-500" />
                                            </motion.div>

                                            <div className="space-y-4">
                                                <h2 className="text-4xl font-bold text-red-500 tracking-tight leading-none">FAILURE</h2>
                                                <p className="text-[15px] text-red-400 font-semibold tracking-wide leading-relaxed max-w-md mx-auto">
                                                    Synthetic anomaly confirmed. Neural identity compromised.
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-8 w-full py-8 border-y border-red-500/20">
                                                <div className="text-left space-y-2">
                                                    <div className="text-[12px] font-bold text-red-400/40 uppercase tracking-widest"> hazard_lvl_core </div>
                                                    <div className="text-2xl font-black text-red-400 tabular-nums"> 0.984 </div>
                                                </div>
                                                <div className="text-right space-y-2">
                                                    <div className="text-[12px] font-bold text-red-400/40 uppercase tracking-widest"> neural_confidence </div>
                                                    <div className="text-2xl font-black text-red-400 tabular-nums"> 99.1% </div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => setStatus('idle')}
                                                className="w-full py-6 rounded-2xl bg-red-500 text-white text-xl font-black uppercase tracking-[0.6em] hover:bg-red-600 transition-all shadow-2xl shadow-red-500/20 active:scale-95 hover:scale-[1.02]"
                                            >
                                                RESET_SCAN_BUFFER
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        { }
                        {status === 'idle' && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-12 z-20">
                                <motion.div
                                    className="p-10 rounded-full bg-slate-900/60 border border-white/10 backdrop-blur-xl mb-8 group-hover/viewport:border-purple-500/30 transition-all duration-500"
                                    whileHover={{ scale: 1.1, rotate: 10 }}
                                >
                                    <Play className="h-12 w-12 text-slate-500 group-hover/viewport:text-purple-400 transition-all" />
                                </motion.div>
                                <h4 className="text-[20px] font-bold text-slate-600 tracking-tight group-hover/viewport:text-slate-400 transition-colors">SYSTEM_STANDBY_READY</h4>
                            </div>
                        )}
                    </div>

                    { }
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 relative z-20">
                        {[
                            { label: 'ATT_BIAS_DRIFT', value: '0.0024ms', color: 'text-purple-400' },
                            { label: 'NEURAL_ACCURACY', value: '99.982%', color: 'text-cyan-400' },
                            { label: 'ISO_BUFFER_VAL', value: 'ISO_800_CAL', color: 'text-white/40' },
                        ].map((m, i) => (
                            <div key={i} className="p-8 rounded-2xl bg-slate-900/20 border border-white/5 backdrop-blur-xl group/metric hover:border-white/10 transition-all">
                                <div className="text-[14px] font-bold text-white/40 tracking-wider mb-4 group-hover/metric:text-white/60 transition-colors">
                                    {m.label}
                                </div>
                                <div className={`text-3xl font-bold tracking-tight tabular-nums ${m.color}`}>
                                    {m.value}
                                </div>
                                <div className="mt-4 w-full h-[2px] bg-white/5 relative overflow-hidden">
                                    <motion.div
                                        className={`absolute inset-y-0 left-0 bg-current opacity-30 ${m.color}`}
                                        initial={{ width: 0 }}
                                        whileInView={{ width: '70.2%' }}
                                        transition={{ duration: 1.5, delay: i * 0.2 }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
