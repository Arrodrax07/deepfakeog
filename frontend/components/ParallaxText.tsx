'use client'

import { useRef } from 'react'
import { motion, useScroll, useSpring, useTransform, useVelocity, useAnimationFrame, useMotionValue } from 'framer-motion'

interface ParallaxProps {
    children: string
    baseVelocity: number
}

const wrap = (min: number, max: number, v: number) => {
    const rangeSize = max - min;
    return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

function ParallaxItem({ children, baseVelocity = 100 }: ParallaxProps) {
    const baseX = useMotionValue(0)
    const { scrollY } = useScroll()
    const scrollVelocity = useVelocity(scrollY)
    const smoothVelocity = useSpring(scrollVelocity, {
        damping: 50,
        stiffness: 400
    })
    const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
        clamp: false
    })

    const x = useTransform(baseX, (v) => `${wrap(-20, -45, v)}%`)

    const directionFactor = useRef<number>(1)
    useAnimationFrame((t, delta) => {
        let moveBy = directionFactor.current * baseVelocity * (delta / 1000)

        if (velocityFactor.get() < 0) {
            directionFactor.current = -1
        } else if (velocityFactor.get() > 0) {
            directionFactor.current = 1
        }

        moveBy += directionFactor.current * moveBy * velocityFactor.get()

        baseX.set(baseX.get() + moveBy)
    })

    return (
        <div className="overflow-hidden tracking-[-2px] leading-[0.8] m-0 whitespace-nowrap flex flex-nowrap py-12">
            <motion.div className="font-bold uppercase text-6xl md:text-8xl flex flex-nowrap whitespace-nowrap" style={{ x }}>
                <span className="block mr-12 text-slate-800/50 stroke-purple-500/20 stroke-2" style={{ WebkitTextStroke: '1px rgba(168, 85, 247, 0.2)' }}>{children} </span>
                <span className="block mr-12 text-slate-800/50 stroke-purple-500/20 stroke-2" style={{ WebkitTextStroke: '1px rgba(168, 85, 247, 0.2)' }}>{children} </span>
                <span className="block mr-12 text-slate-800/50 stroke-purple-500/20 stroke-2" style={{ WebkitTextStroke: '1px rgba(168, 85, 247, 0.2)' }}>{children} </span>
                <span className="block mr-12 text-slate-800/50 stroke-purple-500/20 stroke-2" style={{ WebkitTextStroke: '1px rgba(168, 85, 247, 0.2)' }}>{children} </span>
            </motion.div>
        </div>
    )
}

export const ParallaxText = () => {
    return (
        <section className="relative z-10 border-y border-purple-500/10 bg-slate-950/50 backdrop-blur-sm -skew-y-2 my-12 overflow-hidden">
            <ParallaxItem baseVelocity={-2}>Deepfake Detection • AI Security • Verification •</ParallaxItem>
            <ParallaxItem baseVelocity={2}>Neural Network analysis • Real-time Protection •</ParallaxItem>
        </section>
    )
}
