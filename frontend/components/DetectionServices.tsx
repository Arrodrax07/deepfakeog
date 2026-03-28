'use client'

import { motion } from 'framer-motion'
import { Video, Mic, Image as ImageIcon, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

const services = [
  {
    title: 'AI Video Detection',
    description: 'Advanced temporal analysis and frame-by-frame forensics to identify synthetic facial movements and deepfake artifacts.',
    icon: Video,
    href: '/detect?type=video',
    color: 'cyan',
    delay: 0.1
  },
  {
    title: 'AI Audio Detection',
    description: 'Acoustic fingerprinting and neural voice analysis to detect cloned voices, synthetic speech, and audio manipulations.',
    icon: Mic,
    href: '/detect?type=audio',
    color: 'purple',
    delay: 0.2
  },
  {
    title: 'AI Image Detection',
    description: 'Spatial frequency analysis and GAN artifact detection to uncover AI-generated imagery and pixel-level edits.',
    icon: ImageIcon,
    href: '/detect?type=image',
    color: 'pink',
    delay: 0.3
  }
]

export function DetectionServices() {
  return (
    <section className="relative py-32 px-4 overflow-hidden bg-black">
      {}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20 space-y-4">
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-cyan-400 text-xs font-bold tracking-[0.3em] uppercase"
          >
            Systemic Capabilities
          </motion.p>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold text-white tracking-tight"
          >
            Quad-Expert Detection Suite
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: service.delay, duration: 0.8 }}
              className="group relative"
            >
              <Link href={service.href}>
                <div className="relative h-full p-8 rounded-3xl border border-white/5 bg-gradient-to-b from-white/5 to-transparent backdrop-blur-sm hover:border-white/20 transition-all duration-500 group-hover:-translate-y-2">
                  {}
                  <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-[80px] opacity-20 transition-all duration-500 group-hover:opacity-40 
                    ${service.color === 'cyan' ? 'bg-cyan-500' : service.color === 'purple' ? 'bg-purple-500' : 'bg-pink-500'}`} 
                  />

                  <div className="relative z-10 space-y-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 group-hover:scale-110 transition-transform duration-500`}>
                      <service.icon className={`w-6 h-6 ${service.color === 'cyan' ? 'text-cyan-400' : service.color === 'purple' ? 'text-purple-400' : 'text-pink-400'}`} />
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-white flex items-center justify-between">
                        {service.title}
                        <ArrowUpRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                      </h3>
                      <p className="text-sm text-white/50 leading-relaxed font-medium">
                        {service.description}
                      </p>
                    </div>

                    <div className="pt-4">
                      <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
