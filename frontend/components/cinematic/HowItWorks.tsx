'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { UploadCloud, Cpu, ShieldCheck } from 'lucide-react'

export function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  })

  // Progress of the connecting line
  const lineProgress = useTransform(scrollYProgress, [0, 0.8], ["0%", "100%"])

  const steps = [
    {
       title: "Ingest & Format",
       desc: "Securely upload media. Our system normalizes frames, audio channels, and pixel data for multi-modal analysis.",
       icon: UploadCloud,
       delay: 0.1
    },
    {
       title: "Neural Processing",
       desc: "The payload passes through ensemble models: EfficientNet for frames, Wav2Vec for audio, and CLIP for semantic matching.",
       icon: Cpu,
       delay: 0.4
    },
    {
       title: "Consolidated Verdict",
       desc: "Results are fused using a dynamic weighting algorithm to deliver a single, verifiable authenticity score.",
       icon: ShieldCheck,
       delay: 0.7
    }
  ]

  return (
    <section 
      ref={containerRef} 
      className="relative w-full min-h-screen bg-transparent py-32 flex flex-col items-center justify-center overflow-hidden"
    >
       {/* Background Grid */}
       <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik00MCAwaC00MHY0MGg0MHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTQwIDBoLTQwdjQwaDQweiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz4KPC9zdmc+')] [mask-image:linear-gradient(to_bottom,transparent,black,transparent)]" />
       
       <div className="relative z-10 w-full max-w-6xl mx-auto px-4">
         
         <motion.div
           className="text-center mb-20"
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
         >
           <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight mb-4">
             The Detection Pipeline
           </h2>
           <p className="text-white/40 text-lg max-w-2xl mx-auto">
             How our ensemble architecture evaluates structural integrity in real-time.
           </p>
         </motion.div>

         <div className="relative flex flex-col md:flex-row justify-between items-center md:items-start gap-12 md:gap-4 pt-10">
           
           {/* Animated Connecting Line (Desktop) */}
           <div className="hidden md:block absolute top-[4.5rem] left-[10%] w-[80%] h-1 bg-white/5 rounded-full overflow-hidden">
             <motion.div 
               className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)]"
               style={{ width: lineProgress }}
             />
           </div>

           {/* Animated Connecting Line (Mobile) */}
           <div className="md:hidden absolute top-[10%] bottom-[10%] left-1/2 -translate-x-1/2 w-1 bg-white/5 rounded-full overflow-hidden">
             <motion.div 
               className="w-full bg-gradient-to-b from-cyan-400 via-blue-500 to-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)]"
               style={{ height: lineProgress }}
             />
           </div>

           {/* Steps */}
           {steps.map((step, idx) => (
             <motion.div 
               key={idx}
               className="relative z-10 flex flex-col items-center text-center max-w-xs"
               initial={{ opacity: 0, scale: 0.8 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true, margin: "-100px" }}
               transition={{ duration: 0.6, delay: step.delay }}
             >
               {/* Icon Hexagon/Node */}
               <motion.div 
                 className="w-24 h-24 rounded-2xl bg-black border border-white/20 shadow-2xl flex items-center justify-center mb-6 relative group overflow-hidden"
                 whileHover={{ scale: 1.05, borderColor: "rgba(34,211,238,0.5)" }}
               >
                 {/* Node background glowing pulse depending on scroll progress approximation */}
                 <div className="absolute inset-0 bg-cyan-400/5 group-hover:bg-cyan-400/20 transition-colors" />
                 
                 <step.icon className="w-10 h-10 text-cyan-400 relative z-10 group-hover:shadow-[0_0_20px_rgba(34,211,238,1)] transition-all" />

                 {/* Decorative corners */}
                 <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-white/20" />
                 <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-white/20" />
                 <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-white/20" />
                 <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-white/20" />
               </motion.div>
               
               <h3 className="text-xl font-semibold text-white mb-3">
                 <span className="text-sm font-mono text-cyan-400 mr-2">0{idx + 1}</span>
                 {step.title}
               </h3>
               <p className="text-white/40 text-sm leading-relaxed">
                 {step.desc}
               </p>
             </motion.div>
           ))}

         </div>
       </div>

       {/* Floating neural network particles */}
       {Array.from({ length: 15 }).map((_, i) => (
         <motion.div
           key={i}
           className="absolute w-1 h-1 bg-cyan-400/30 rounded-full blur-[1px]"
           initial={{ 
             x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000), 
             y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000) 
           }}
           animate={{ 
             y: [null, Math.random() * -100 - 50],
             opacity: [0, 1, 0]
           }}
           transition={{ 
             duration: 5 + Math.random() * 5, 
             repeat: Infinity, 
             delay: Math.random() * 5 
           }}
         />
       ))}

    </section>
  )
}
