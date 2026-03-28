'use client'

import { motion, useMotionTemplate, useMotionValue } from 'framer-motion'
import { ShieldAlert, Zap, Layers, RefreshCw } from 'lucide-react'
import { MouseEvent } from 'react'

function FeatureCard({ feat }: { feat: any }) {
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // This creates the "spotlight" border and background effect beloved by modern tech sites
  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect()
    mouseX.set(clientX - left)
    mouseY.set(clientY - top)
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="group relative flex h-80 flex-col justify-between overflow-hidden rounded-2xl bg-[#0a0a0a] border border-white/5 p-8 transition-transform duration-500 hover:scale-[1.02]"
    >
      {/* Interactive Spotlight background leak */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              600px circle at ${mouseX}px ${mouseY}px,
              rgba(34, 211, 238, 0.1),
              transparent 40%
            )
          `,
        }}
      />
      {/* Interactive Spotlight Border */}
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition duration-300 group-hover:opacity-100"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              300px circle at ${mouseX}px ${mouseY}px,
              rgba(255, 255, 255, 0.3),
              transparent 40%
            )
          `,
        }}
      />
      
      <div className="absolute inset-[1px] rounded-2xl bg-[#0a0a0a] z-0 pointer-events-none" />

      <div className="relative z-10">
        <feat.icon className="w-8 h-8 text-white/40 group-hover:text-cyan-400 transition-colors duration-500 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0)] group-hover:drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
        <h3 className="text-xl font-semibold text-white mb-2">{feat.title}</h3>
        <p className="text-white/40 text-sm leading-relaxed">{feat.desc}</p>
      </div>

      <div className="relative z-10 flex items-end justify-between mt-auto">
          <div className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20 group-hover:to-cyan-400 transition-all duration-500">
            {feat.metric}
          </div>
          <div className="w-8 h-px bg-white/20 group-hover:bg-cyan-400 transition-colors duration-500 shadow-[0_0_10px_rgba(34,211,238,0)] group-hover:shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
      </div>
    </div>
  )
}

export function Features() {

  const featuresList = [
    {
      title: "99.8% Accuracy",
      desc: "Trained on over 100M+ real and synthetic media samples across diverse datasets.",
      metric: "99.8%",
      icon: ShieldAlert,
    },
    {
      title: "Real-time Inference",
      desc: "Optimized ONNX pipelines deliver frame-by-frame analysis with near-zero latency.",
      metric: "<15ms",
      icon: Zap,
    },
    {
      title: "Multi-modal AI",
      desc: "Simultaneous cross-referencing between visual anomalies and acoustic artifacts.",
      metric: "3-Tier",
      icon: Layers,
    },
    {
      title: "Continuous Learning",
      desc: "Model weights adapt to novel generative techniques daily without human intervention.",
      metric: "24/7",
      icon: RefreshCw,
    }
  ]

  return (
    <section className="relative w-full py-32 bg-transparent overflow-hidden flex flex-col items-center z-10">
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
        
        <motion.div
           className="text-center mb-24"
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold tracking-tighter text-white mb-6">
            Institutional Grade Precision.
          </h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">
            Engineered for high-stakes environments where authenticity cannot be compromised.
          </p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {featuresList.map((feat, i) => (
             <motion.div 
               key={i}
               initial={{ opacity: 0, y: 30 }}
               whileInView={{ opacity: 1, y: 0 }}
               transition={{ type: "spring", stiffness: 300, damping: 24, delay: i * 0.1 }}
               viewport={{ once: true }}
             >
               <FeatureCard feat={feat} />
             </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  )
}
