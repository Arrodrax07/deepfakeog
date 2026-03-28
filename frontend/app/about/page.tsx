'use client'

import { Navbar } from '@/components/Navbar'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { CheckCircle, Brain, Zap, Shield } from 'lucide-react'
import { GlassmorphicCard } from '@/components/GlassmorphicCard'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-24">
        {}
        <div className="space-y-6 mb-20 overflow-hidden text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 rounded-full border border-purple-500/20 bg-purple-500/5 text-purple-400 text-[14px] font-semibold mb-1 tracking-widest"
          >
            MODULE_MANIFEST 
          </motion.div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight opacity-90 leading-tight">
            ADVANCED <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">TECHNOLOGY</span>
          </h1>
          <p className="text-base lg:text-lg text-slate-400 font-medium tracking-tight max-w-3xl mx-auto leading-relaxed">
            DeepGuard leverages cutting-edge cross-frame neural autocorrelation to identify synthetic anomalies with laboratory precision. Our mission is to safeguard neural identity integrity.
          </p>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          {[
            {
              icon: Brain,
              title: 'NEURAL_MODELS',
              description: 'State-of-the-art deep learning architectures trained on multi-million synthetic datasets.',
            },
            {
              icon: Zap,
              title: 'REALTIME_TR',
              description: 'Seconds-scale analysis on optimized backends with direct GPU acceleration.',
            },
            {
              icon: Shield,
              title: 'MULTI_F_SYNC',
              description: 'Cross-media formatting and validation for video, audio, and static imagery.',
            },
            {
              icon: CheckCircle,
              title: 'HI_ACC_CORE',
              description: '95%+ detection rate with minimal drift across varied lighting and noise conditions.',
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-white/5 bg-slate-900/20 p-8 backdrop-blur-xl hover:border-purple-500/20 transition-all duration-500 group"
            >
              <item.icon className="h-8 w-8 text-purple-400/50 mb-6 group-hover:text-purple-400 transition-colors" />
              <h3 className="text-2xl font-bold text-white tracking-tight mb-4 leading-none">
                {item.title}
              </h3>
              <p className="text-lg text-slate-500 font-medium leading-relaxed tracking-tight">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>

        {}
        <section className="mb-24">
          <h2 className="text-[12px] font-black text-white/40 uppercase tracking-[0.6em] mb-12 text-center">
            OPERATION_PROTOCOL
          </h2>

          <div className="space-y-12 max-w-4xl mx-auto">
            {[
              {
                step: '01',
                title: 'IN_GESTION_GATEWAY',
                description: 'Secure file transfer via end-to-end encrypted buffers and immediate validation.',
              },
              {
                step: '02',
                title: 'NEURAL_SCAN_CORE',
                description: 'Multi-layer autocorrelation and feature extraction across temporal frames.',
              },
              {
                step: '03',
                title: 'SYNTHETIC_REPORT',
                description: 'Comprehensive drift analysis, hazard scoring, and visual anomaly highlighting.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-8 group"
              >
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-slate-950/40 border border-white/10 group-hover:border-purple-500/30 transition-all duration-500 shadow-lg">
                    <span className="text-purple-400 text-[18px] font-black tabular-nums">{item.step}</span>
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="text-[16px] font-black text-white/80 uppercase tracking-widest mb-2 leading-none">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-slate-500 font-bold tracking-widest uppercase leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {}
        <GlassmorphicCard className="p-12 mb-24" glowColor="purple">
          <h2 className="text-[12px] font-black text-white/40 uppercase tracking-[0.4em] mb-10">
            STACK_SPECIFICATIONS 
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h3 className="font-black text-purple-400 mb-6 uppercase tracking-widest text-[12px]">
                BACKEND_FLUX_CLUSTER
              </h3>
              <ul className="space-y-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-400/30 shadow-[0_0_8px_rgba(34,211,238,0.2)]" />
                  FastAPI_High_Performance_Nodes
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-400/30 shadow-[0_0_8px_rgba(34,211,238,0.2)]" />
                  TF/PyTorch_Distributed_Weights
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-400/30 shadow-[0_0_8px_rgba(34,211,238,0.2)]" />
                  CUDA_Acceleration_v12.x
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-black text-purple-400 mb-6 uppercase tracking-widest text-[12px]">
                FRONTEND_INTERFACE_NODE
              </h3>
              <ul className="space-y-4 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-400/30 shadow-[0_0_8px_rgba(168,85,247,0.2)]" />
                  React_19_Next_16_Architecture
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-400/30 shadow-[0_0_8_rgba(168,85,247,0.2)]" />
                  Tailwind_V4_Modern_Stack
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-purple-400/30 shadow-[0_0_8px_rgba(168,85,247,0.2)]" />
                  Realtime_Framer_Motion_HUD
                </li>
              </ul>
            </div>
          </div>
        </GlassmorphicCard>

        {}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="text-center rounded-3xl border border-white/5 bg-slate-950/40 p-20 backdrop-blur-xl shadow-2xl relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <h2 className="text-2xl font-bold text-white mb-4 tracking-tight relative z-10">
            Secure Your Digital Identity
          </h2>
          <p className="text-[14px] text-slate-400 font-medium mb-10 relative z-10 max-w-lg mx-auto leading-relaxed">
            Engage deep-temporal detection protocols to safeguard your organization against synthetic media threats.
          </p>
          <Link
            href="/detect"
            className="inline-flex items-center gap-3 rounded-xl bg-purple-600 px-10 py-4 text-[15px] font-semibold text-white transition-all duration-500 hover:bg-purple-500 hover:scale-105 relative z-10 shadow-lg shadow-purple-500/20"
          >
            Start Detection Scan
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
