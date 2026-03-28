'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import Image from 'next/image'

interface ServiceSectionProps {
  title: string
  subtitle: string
  description: string
  imagePath: string
  features: string[]
  reverse?: boolean
}

export function ServiceSection({ title, subtitle, description, imagePath, features, reverse = false }: ServiceSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  const y = useTransform(scrollYProgress, [0, 1], [100, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0, 1, 1, 0])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.2, 1])

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center py-24 overflow-hidden bg-black">
      <div className="max-w-7xl mx-auto px-4 w-full h-full lg:flex items-center gap-20">
        {}
        <motion.div 
          style={{ opacity }}
          className={`flex-1 space-y-8 z-10 ${reverse ? 'lg:order-2' : ''}`}
        >
          <div className="space-y-4">
            <motion.p 
              className="text-cyan-400 text-xs font-bold tracking-[0.4em] uppercase"
              initial={{ x: -20, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true }}
            >
              {subtitle}
            </motion.p>
            <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight leading-[1.1]">
              {title.split(" ").map((word, i) => (
                <span key={i} className="inline-block mr-4 overflow-hidden">
                  <motion.span
                    initial={{ y: "100%" }}
                    whileInView={{ y: 0 }}
                    transition={{ 
                      duration: 0.8, 
                      delay: i * 0.1,
                      ease: [0.33, 1, 0.68, 1] 
                    }}
                    viewport={{ once: true }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-white/60 text-lg leading-relaxed max-w-xl"
          >
            {description}
          </motion.p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feature, i) => (
              <motion.li 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + (i * 0.1) }}
                viewport={{ once: true }}
                className="flex items-center gap-3 group"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover:scale-150 transition-transform duration-300 shadow-[0_0_8px_rgba(0,163,255,0.8)]" />
                <span className="text-sm font-medium tracking-wide text-white/80 group-hover:text-white transition-colors duration-300">{feature}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {}
        <div className={`flex-1 relative h-[50vh] lg:h-[70vh] w-full rounded-3xl overflow-hidden ${reverse ? 'lg:order-1' : ''}`}>
          <motion.div 
            style={{ y, scale: imageScale }}
            className="relative w-full h-full"
          >
            <Image 
              src={imagePath} 
              alt={title}
              fill
              className="object-cover"
              priority
            />
            {}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
            <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" />
          </motion.div>
        </div>
      </div>

      {}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />
    </section>
  )
}
