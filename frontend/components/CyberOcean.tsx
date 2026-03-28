'use client'

import { motion } from 'framer-motion'

export const CyberOcean = () => {
    return (
        <div className="relative w-full h-48 overflow-hidden z-20">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/5 to-transparent" />
            <svg
                className="absolute bottom-0 w-[400%] h-full opacity-30 blur-[2px]"
                viewBox="0 0 1200 120"
                preserveAspectRatio="none"
            >
                <motion.path
                    d="M0 30 C 150 100 350 0 500 50 C 650 100 850 0 1000 50 C 1150 100 1350 0 1500 50 V 120 H 0 V 30"
                    className="fill-purple-600"
                    animate={{ x: [0, -600, 0] }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.path
                    d="M0 50 C 200 120 400 20 600 70 C 800 120 1000 20 1200 70 C 1400 120 1600 20 1800 70 V 120 H 0 V 50"
                    className="fill-cyan-500"
                    animate={{ x: [-400, 0, -400] }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.path
                    d="M0 20 C 300 80 600 10 900 40 C 1200 80 1500 10 1800 40 V 120 H 0 V 20"
                    className="fill-indigo-700/50"
                    animate={{ x: [-200, -800, -200] }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                />
            </svg>

            {}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(168,85,247,0.1),transparent)]" />
        </div>
    )
}
