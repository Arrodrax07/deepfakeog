'use client'

import { motion } from 'framer-motion'
import { Shield, Lock, Cpu } from 'lucide-react'

export const CyberShield = () => {
    return (
        <div className="relative flex items-center justify-center w-64 h-64 lg:w-80 lg:h-80">
            {}
            <motion.div
                className="absolute inset-0 border-2 border-dashed border-purple-500/30 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            />

            {}
            <motion.div
                className="absolute inset-4 opacity-20"
                style={{
                    backgroundImage: `radial-gradient(circle at center, transparent 0, #0f172a 100%), url("data:image/svg+xml,%3Csvg width='24' height='42' viewBox='0 0 24 42' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10.5L12 3.5L24 10.5V24.5L12 31.5L0 24.5V10.5Z' fill='none' stroke='%23a855f7' stroke-width='1'/%3E%3C/svg%3E")`,
                    backgroundSize: '24px 42px',
                }}
                animate={{
                    backgroundPosition: ['0px 0px', '24px 42px'],
                    scale: [1, 1.05, 1]
                }}
                transition={{
                    backgroundPosition: { duration: 10, repeat: Infinity, ease: 'linear' },
                    scale: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                }}
            />

            {}
            <motion.div
                className="relative z-10 p-8 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-purple-500/30 shadow-2xl shadow-purple-500/20"
                animate={{
                    y: [-10, 10, -10],
                    rotateY: [0, 15, 0, -15, 0],
                    rotateX: [0, -10, 0, 10, 0]
                }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            >
                <div className="relative">
                    <Shield className="w-24 h-24 lg:w-32 lg:h-32 text-purple-400 opacity-80" strokeWidth={1} />

                    {}
                    <motion.div
                        className="absolute inset-0 flex items-center justify-center"
                        animate={{ opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <Lock className="w-8 h-8 lg:w-10 lg:h-10 text-cyan-400" />
                    </motion.div>

                    {}
                    {[0, 120, 240].map((angle, i) => (
                        <motion.div
                            key={i}
                            className="absolute top-1/2 left-1/2 w-3 h-3 bg-purple-500 rounded-full blur-[2px]"
                            animate={{
                                x: [Math.cos(angle * Math.PI / 180) * 60, Math.cos((angle + 360) * Math.PI / 180) * 60],
                                y: [Math.sin(angle * Math.PI / 180) * 60, Math.sin((angle + 360) * Math.PI / 180) * 60],
                            }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                        />
                    ))}
                </div>
            </motion.div>

            {}
            <div className="absolute inset-0 bg-purple-600/10 blur-[100px] rounded-full -z-10 animate-pulse" />
            <div className="absolute inset-0 bg-cyan-600/5 blur-[80px] rounded-full -z-10 animate-pulse delay-700" />
        </div>
    )
}
