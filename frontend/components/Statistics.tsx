"use client";

import React, { useEffect, useRef } from "react";
import { motion, useInView, useSpring, useTransform } from "framer-motion";

interface StatItemProps {
  value: number;
  label: string;
  suffix?: string;
  description: string;
}

const Counter = ({ value, suffix }: { value: number; suffix?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const springValue = useSpring(0, {
    stiffness: 100,
    damping: 30,
    duration: 2000,
  });

  const displayValue = useTransform(springValue, (current) => 
    Math.floor(current).toLocaleString()
  );

  useEffect(() => {
    if (isInView) {
      springValue.set(value);
    }
  }, [isInView, value, springValue]);

  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{displayValue}</motion.span>
      {suffix}
    </span>
  );
};

const StatItem = ({ value, label, suffix, description }: StatItemProps) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, ease: "easeOut" }}
    className="relative group p-8 rounded-3xl bg-white/[0.03] border border-white/[0.05] hover:border-cyan-500/30 transition-colors duration-500 overflow-hidden"
  >
    {/* Decorative background glow */}
    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-[60px] group-hover:bg-cyan-500/20 transition-all duration-700" />
    
    <div className="relative z-10 space-y-4">
      <div className="text-6xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-cyan-500/50">
        <Counter value={value} suffix={suffix} />
      </div>
      
      <div className="space-y-1">
        <h3 className="text-xl font-medium text-cyan-400 tracking-wide uppercase">{label}</h3>
        <p className="text-slate-400 text-sm leading-relaxed max-w-[240px]">
          {description}
        </p>
      </div>
    </div>
  </motion.div>
);

export const Statistics = () => {
  const stats = [
    {
      value: 98,
      suffix: "%",
      label: "Detection Accuracy",
      description: "State-of-the-art neural networks identifying manipulations with precision."
    },
    {
      value: 12,
      suffix: "M+",
      label: "Analyzed Samples",
      description: "Trained on one of the largest deepfake datasets in the research industry."
    },
    {
      value: 4,
      suffix: "",
      label: "Expert Engines",
      description: "Quad-Branch architecture: CNN, FFT, Similarity, and Global Vision."
    },
    {
      value: 200,
      suffix: "ms",
      label: "Inference Latency",
      description: "Ultra-fast distributed processing for real-time video verification."
    }
  ];

  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
          <div className="space-y-4 max-w-2xl">
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="text-cyan-500 font-medium tracking-[0.2em] uppercase text-sm"
            >
              Performance Metrics
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.1]"
            >
              Architected for <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Uncompromising</span> Truth.
            </motion.h2>
          </div>
          
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-slate-400 text-lg max-w-sm border-l border-cyan-500/20 pl-8 hidden md:block"
          >
            Our core engine leverages a multi-modal approach to identify synthetic artifacts across spatial and frequency domains.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <StatItem key={idx} {...stat} />
          ))}
        </div>
      </div>

      {/* Background Ambience */}
      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent pointer-events-none" />
    </section>
  );
};
