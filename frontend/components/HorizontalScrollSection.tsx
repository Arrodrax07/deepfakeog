'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Shield, Brain, Cpu, Database, Network, Fingerprint } from 'lucide-react'

const FEATURES = [
    {
        title: 'Neural Face Mapping',
        desc: 'Advanced biometric analysis of facial micro-expressions to identify synthetic manipulations.',
        icon: Brain,
        color: 'from-purple-500 to-indigo-500'
    },
    {
        title: 'Voiceprint DNA',
        desc: 'Deep audio analysis that detects frequency inconsistencies characteristic of AI cloning.',
        icon: Network,
        color: 'from-cyan-500 to-blue-500'
    },
    {
        title: 'Digital Fingerprint',
        desc: 'Tracing metadata and pixel artifacts back to known generative AI architectures.',
        icon: Fingerprint,
        color: 'from-pink-500 to-purple-500'
    },
    {
        title: 'Real-time Shield',
        desc: 'Immediate detection results processed through our high-concurrency edge network.',
        icon: Shield,
        color: 'from-emerald-500 to-cyan-500'
    }
]

export const HorizontalScrollSection = () => {
    const targetRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: targetRef
    })

    const x = useTransform(scrollYProgress, [0, 1], ['1%', '-65%'])

    return (
        <section ref={targetRef} className="relative h-[150vh] z-20">
            <div className="sticky top-0 h-screen flex items-center overflow-hidden px-4 md:px-20">
                <div className="absolute top-32 left-4 md:left-20">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <div className="w-12 h-1 bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                        <h2 className="text-2xl font-bold uppercase tracking-widest text-slate-300 drop-shadow-md">Core Capabilities</h2>
                    </motion.div>
                </div>

                <motion.div style={{ x }} className="flex gap-12 mt-12 pb-20">
                    {FEATURES.map((feature, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9, rotateY: 20 }}
                            whileInView={{ opacity: 1, scale: 1, rotateY: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.8, delay: i * 0.1 }}
                            className="group relative h-[450px] w-[350px] md:w-[450px] flex-shrink-0 bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 overflow-hidden hover:border-purple-400/50 transition-all shadow-[0_0_30px_rgba(0,0,0,0.5)]"
                            whileHover={{ y: -10, scale: 1.02 }}
                        >
                            {}
                            <div className={`absolute top-0 right-0 w-48 h-48 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-20 blur-[80px] transition-opacity duration-500`} />

                            <div className="relative z-10 space-y-6">
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center p-4 shadow-[0_0_15px_rgba(168,85,247,0.4)]`}>
                                    <feature.icon className="w-full h-full text-white" />
                                </div>

                                <h3 className="text-3xl font-bold text-white group-hover:text-purple-300 transition-colors drop-shadow-[0_0_4px_rgba(168,85,247,0.3)]">
                                    {feature.title}
                                </h3>

                                <p className="text-lg text-slate-300 leading-relaxed group-hover:text-slate-100 transition-colors">
                                    {feature.desc}
                                </p>

                                <div className="pt-8">
                                    <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <motion.div
                                            className={`h-full bg-gradient-to-r ${feature.color} shadow-[0_0_10px_rgba(34,211,238,0.5)]`}
                                            initial={{ width: 0 }}
                                            whileInView={{ width: '100%' }}
                                            transition={{ duration: 1.5, delay: 0.5 }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {}
                            <span className="absolute bottom-4 right-8 text-9xl font-black text-white/[0.07] group-hover:text-white/[0.12] select-none uppercase transition-colors">
                                {String(i + 1).padStart(2, '0')}
                            </span>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}
