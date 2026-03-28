'use client'

import { motion } from 'framer-motion'

export const CyberWave = () => {
    return (
        <div className="relative w-full h-24 overflow-hidden">
            <svg
                className="absolute bottom-0 w-[200%] h-full"
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
            >
                <motion.path
                    d="M0 30 C 150 100 350 0 500 50 C 650 100 850 0 1000 50 C 1150 100 1350 0 1500 50 V 120 H 0 V 30"
                    className="fill-purple-500/10"
                    animate={{ x: [0, -300, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.path
                    d="M0 50 C 200 110 400 10 600 60 C 800 110 1000 10 1200 60 C 1400 110 1600 10 1800 60 V 120 H 0 V 50"
                    className="fill-cyan-500/10"
                    animate={{ x: [-200, 0, -200] }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
        </div>
    )
}
