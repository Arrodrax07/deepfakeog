"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Cpu, Zap, Fingerprint, Eye, Globe, Share2 } from "lucide-react";

interface TechCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  index: number;
}

const TechCard = ({ icon, title, description, index }: TechCardProps) => (
  <div className="flex-shrink-0 w-[450px] h-[550px] relative group px-4">
    <div className="w-full h-full rounded-[40px] bg-white/[0.02] border border-white/[0.05] p-12 flex flex-col justify-between hover:bg-white/[0.04] transition-all duration-700 relative overflow-hidden group">
      {/* Decorative gradient flare */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 blur-[80px] group-hover:bg-cyan-500/20 transition-all duration-700" />
      
      <div className="space-y-8 relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20 group-hover:scale-110 transition-transform duration-500">
          {icon}
        </div>
        
        <div className="space-y-4">
          <h3 className="text-3xl font-bold tracking-tight text-white">{title}</h3>
          <p className="text-slate-400 text-lg leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-4">
        <span className="text-cyan-500/30 font-mono text-5xl font-black">0{index + 1}</span>
        <div className="h-[1px] flex-grow bg-white/10 group-hover:bg-cyan-500/30 transition-all duration-700" />
      </div>

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />
    </div>
  </div>
);

export const TechnologyScroll = () => {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
  });

  const x = useTransform(scrollYProgress, [0, 1], ["10%", "-65%"]);

  const techStack = [
    {
      icon: <Cpu className="w-8 h-8" />,
      title: "Neural Vision Engine",
      description: "Custom EfficientNetV2 branches trained on millions of synthetic faces to identify spatial inconsistencies."
    },
    {
      icon: <Fingerprint className="w-8 h-8" />,
      title: "Similarity Anchors",
      description: "A secure database of structural biometric fingerprints used to verify known identities with 99% confidence."
    },
    {
      icon: <Eye className="w-8 h-8" />,
      title: "Global Vision (CLIP)",
      description: "Leveraging semantic understanding to identify discrepancies between biological features and environmental context."
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "FFT Frequency Guard",
      description: "Mapping the high-frequency spectrum to detect the specific digital noise signatures left by GAN and Diffusion models."
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Distributed Inference",
      description: "Real-time processing across global GPU clusters, ensuring sub-200ms latency for critical video forensic analysis."
    },
    {
      icon: <Share2 className="w-8 h-8" />,
      title: "Consensus Layer",
      description: "A proprietary decision engine that aggregates expert scores using the Guardian Consensus algorithm (v7.1)."
    }
  ];

  return (
    <section ref={targetRef} className="relative h-[400vh] bg-black">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        {/* Section Heading - Floating */}
        <div className="absolute top-24 left-12 md:left-24 z-20 space-y-2">
          <motion.p 
            style={{ opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]) }}
            className="text-cyan-500 font-mono tracking-widest uppercase text-sm"
          >
            Core Infrastructure
          </motion.p>
          <motion.h2 
            style={{ opacity: useTransform(scrollYProgress, [0, 0.15], [1, 0]) }}
            className="text-5xl md:text-7xl font-bold text-white tracking-tighter"
          >
            The Technology <br />
            <span className="text-white/20 italic font-medium tracking-tight">Suite.</span>
          </motion.h2>
        </div>

        <motion.div style={{ x }} className="flex gap-4 cursor-grab active:cursor-grabbing">
          {techStack.map((tech, i) => (
            <TechCard key={i} index={i} {...tech} />
          ))}
        </motion.div>

        {/* Dynamic Progress indicator */}
        <div className="absolute bottom-24 right-24 flex items-center gap-12 text-white/20 font-mono text-sm tracking-[0.3em]">
          <span className="text-cyan-500 uppercase">Scroll to Explore</span>
          <div className="w-48 h-[1px] bg-white/10 relative overflow-hidden">
            <motion.div 
              style={{ scaleX: scrollYProgress }}
              className="absolute inset-0 bg-cyan-500 origin-left"
            />
          </div>
          <span>v7.1 CORE</span>
        </div>
      </div>
    </section>
  );
};
