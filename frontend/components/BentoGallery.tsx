'use client'

import { motion } from 'framer-motion'
import { User, Mic2, Video, Fingerprint, Globe, Shield } from 'lucide-react'

const ITEMS = [
    {
        title: 'Face Manipulation',
        icon: User,
        className: 'md:col-span-2 md:row-span-2',
        color: 'purple',
        classNames: {
            bg: 'bg-purple-500',
            border: 'border-purple-500/20',
            text: 'text-purple-400',
            glow: 'bg-purple-500'
        },
        desc: 'Detects swaps, attribute manipulation, and head re-enactment.'
    },
    {
        title: 'Voice Cloning',
        icon: Mic2,
        className: 'md:col-span-1 md:row-span-2',
        color: 'cyan',
        classNames: {
            bg: 'bg-cyan-500',
            border: 'border-cyan-500/20',
            text: 'text-cyan-400',
            glow: 'bg-cyan-500'
        },
        desc: 'Analyzes vocal DNA for synthetic reproduction.'
    },
    {
        title: 'Deep Video',
        icon: Video,
        className: 'md:col-span-1 md:row-span-1',
        color: 'emerald',
        classNames: {
            bg: 'bg-emerald-500',
            border: 'border-emerald-500/20',
            text: 'text-emerald-400',
            glow: 'bg-emerald-500'
        },
        desc: 'Temporal consistency checking across frames.'
    },
    {
        title: 'Signal Trace',
        icon: Fingerprint,
        className: 'md:col-span-1 md:row-span-1',
        color: 'orange',
        classNames: {
            bg: 'bg-orange-500',
            border: 'border-orange-500/20',
            text: 'text-orange-400',
            glow: 'bg-orange-500'
        },
        desc: 'Tracing AI model signatures.'
    },
    {
        title: 'Live Shield',
        icon: Shield,
        className: 'md:col-span-1 md:row-span-1',
        color: 'pink',
        classNames: {
            bg: 'bg-pink-500',
            border: 'border-pink-500/20',
            text: 'text-pink-400',
            glow: 'bg-pink-500'
        },
        desc: 'Zero-latency detection for live streams and enterprise communications.'
    },
]

export const BentoGallery = () => {
    return (
        <section className="py-24 px-4 overflow-hidden relative z-20">
            {}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.05),transparent_70%)] pointer-events-none" />

            <div className="max-w-7xl mx-auto relative">
                <div className="text-center mb-16 px-4">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]"
                    >
                        INTELLIGENCE SUITE
                    </motion.h2>
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: 96 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="h-1 bg-gradient-to-r from-purple-500 to-cyan-500 mx-auto rounded-full"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[280px]">
                    {ITEMS.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 40, scale: 0.9 }}
                            whileInView={{ opacity: 1, y: 0, scale: 1 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                            className={`rounded-3xl p-8 flex flex-col justify-end relative overflow-hidden group ${item.className} bg-slate-900/80 border border-white/10 backdrop-blur-xl shadow-2xl`}
                            whileHover={{ y: -5, scale: 0.99, borderColor: 'rgba(168, 85, 247, 0.4)' }}
                        >
                            {}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute inset-0 pointer-events-none"
                            >
                                {}
                                <div className="absolute top-0 left-0 w-full h-[60%] overflow-hidden opacity-30 group-hover:opacity-50 transition-opacity">
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(168,85,247,0.1),transparent_70%)]" />

                                    {}
                                    <motion.div
                                        className={`absolute inset-x-0 h-px ${item.classNames.bg} shadow-[0_0_8px_rgba(168,85,247,0.8)]`}
                                        animate={{ top: ['0%', '100%'] }}
                                        transition={{ duration: 4, repeat: Infinity, ease: 'linear', delay: i * 0.5 }}
                                    />

                                    {}
                                    <div className="absolute inset-0" style={{
                                        backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)`,
                                        backgroundSize: '20px 20px'
                                    }} />

                                    {}
                                    <div className="absolute bottom-4 left-8 flex gap-1 items-end h-8">
                                        {[...Array(8)].map((_, idx) => (
                                            <motion.div
                                                key={idx}
                                                className={`w-1 ${item.classNames.bg} rounded-t-sm`}
                                                animate={{ height: [4, Math.random() * 24 + 4, 4] }}
                                                transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.1 }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                className={`absolute top-8 right-8 p-4 rounded-2xl bg-white/5 border ${item.classNames.border} ${item.classNames.text} shadow-[0_0_20px_rgba(0,0,0,0.3)] z-20`}
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                            >
                                <item.icon className="w-8 h-8" />
                            </motion.div>

                            <div className="space-y-2 relative z-10">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-400 transition-all">
                                    {item.title}
                                </h3>
                                <p className="text-slate-400 text-sm max-w-[240px] leading-relaxed font-medium">
                                    {item.desc}
                                </p>
                            </div>

                            {}
                            <div className={`absolute -bottom-24 -left-24 w-64 h-64 ${item.classNames.glow} opacity-10 blur-[120px] rounded-full group-hover:opacity-30 transition-opacity animate-pulse`} />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
