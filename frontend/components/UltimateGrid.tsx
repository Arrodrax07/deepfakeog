'use client'

import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'

export const UltimateGrid = () => {
    const { scrollYProgress } = useScroll()
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePos({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            })
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    const rotateX = useSpring(useTransform(scrollYProgress, [0, 1], [45, 25]), { stiffness: 50, damping: 30 })
    const tiltX = useSpring(mousePos.y, { stiffness: 100, damping: 50 })
    const tiltY = useSpring(mousePos.x, { stiffness: 100, damping: 50 })

    const [mounted, setMounted] = useState(false)
    useEffect(() => {
        setMounted(true)
    }, [])

    return (
        <div 
            className="fixed inset-0 overflow-hidden pointer-events-none -z-10 bg-slate-950" 
            style={{ perspective: '1200px' }}
            suppressHydrationWarning
        >
            <motion.div
                className="absolute inset-x-[-100%] inset-y-[-100%] w-[300%] h-[300%] opacity-60"
                style={{
                    rotateX,
                    rotateY: tiltY,
                    translateY: tiltX,
                    backgroundSize: '60px 60px',
                    backgroundImage: `linear-gradient(to right, #00A3FF 1px, transparent 1px), linear-gradient(to bottom, #00A3FF 1px, transparent 1px)`
                }}
            >
                {}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
                        backgroundSize: '60px 60px'
                    }}
                />

                {}
                <motion.div
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_rgba(34,211,238,0.8)]"
                    animate={{ top: ['0%', '100%'] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950" />
            </motion.div>

            {}
            <div className="absolute inset-0 border-[20px] border-cyan-500/5 blur-3xl" />

            {}
            {mounted && (
                <div className="absolute inset-0 opacity-50">
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full blur-[1px] shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                            initial={{
                                x: mounted ? Math.random() * 100 + '%' : '50%',
                                y: '-10%',
                                opacity: 0
                            }}
                            animate={{
                                y: '110%',
                                opacity: [0, 1, 1, 0]
                            }}
                            transition={{
                                duration: mounted ? Math.random() * 5 + 3 : 5,
                                repeat: Infinity,
                                delay: mounted ? Math.random() * 5 : 0,
                                ease: 'linear'
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
