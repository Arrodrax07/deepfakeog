'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Mail, Twitter, Github, Linkedin } from 'lucide-react'
import { useState } from 'react'

export function AboutContact() {
  const [email, setEmail] = useState('')
  const [isHovering, setIsHovering] = useState(false)

  return (
    <section className="relative w-full min-h-screen bg-transparent flex flex-col justify-between pt-32 pb-12 px-4 border-t border-white/5">
      
      {/* Background glow behind CTA */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.08)_0%,transparent_70%)] pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center">
        
        <motion.div 
          className="text-center mb-20 space-y-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-mono tracking-widest text-white/50 uppercase">
            Mission Directive
          </div>
          <h2 className="text-4xl md:text-7xl font-bold text-white tracking-tighter leading-tight max-w-4xl mx-auto">
            Defending digital trust in the age of <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">synthetic media</span>.
          </h2>
          <p className="text-xl text-white/40 max-w-2xl mx-auto font-light">
            DeepGuard was forged by researchers and ethicists to create an open, deterministic standard for identifying manipulations before they cause institutional damage.
          </p>
        </motion.div>

        {/* CTA Banner / Email Form */}
        <motion.div 
          className="w-full max-w-2xl rounded-3xl p-1 bg-gradient-to-br from-white/10 to-white/5 overflow-hidden group mb-32"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-[#050505] rounded-[22px] p-8 md:p-12 border border-white/5 relative overflow-hidden flex flex-col items-center text-center">
             
             {/* Hover sweep effect */}
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />

             <h3 className="text-3xl font-bold text-white mb-4 z-10">Initialize Detection Protocol</h3>
             <p className="text-white/40 mb-8 z-10 max-w-md">Request API access or join the enterprise waitlist to secure your organization today.</p>

             <form 
               className="w-full relative z-10 flex flex-col sm:flex-row gap-4"
               onSubmit={(e) => { e.preventDefault(); setEmail(''); }}
             >
               <div className="relative flex-1 group/input">
                 <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within/input:text-cyan-400 transition-colors" />
                 <input 
                   type="email"
                   value={email}
                   onChange={e => setEmail(e.target.value)}
                   placeholder="Enter your enterprise email..."
                   className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-400 focus:bg-cyan-400/5 transition-all shadow-[0_0_0_rgba(34,211,238,0)] focus:shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                   required
                 />
               </div>
               
               <button 
                 onMouseEnter={() => setIsHovering(true)}
                 onMouseLeave={() => setIsHovering(false)}
                 className="relative px-8 py-4 bg-white text-black font-bold rounded-xl overflow-hidden active:scale-95 transition-transform"
               >
                 <span className="relative z-10 flex items-center gap-2">
                   Deploy
                   <motion.div animate={{ x: isHovering ? 5 : 0 }} transition={{ type: "spring", stiffness: 300 }}>
                     <ArrowRight className="w-5 h-5" />
                   </motion.div>
                 </span>
                 <div className="absolute inset-0 bg-cyan-400 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
               </button>
             </form>
          </div>
        </motion.div>

      </div>

      {/* Footer minimal */}
      <footer className="w-full max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-white/30 text-xs font-mono uppercase tracking-[0.2em] relative z-10 pt-12 border-t border-white/5">
        <div className="flex items-center gap-4">
          <span className="text-white">DeepGuard © 2026</span> 
          <span className="w-px h-4 bg-white/10" />
          <span>Systematic Forensics</span>
        </div>
        
        <div className="flex gap-8 items-center">
           <a href="#" className="hover:text-cyan-400 transition-colors flex items-center gap-2"><Github className="w-4 h-4" /> Github</a>
           <a href="#" className="hover:text-cyan-400 transition-colors flex items-center gap-2"><Twitter className="w-4 h-4" /> X Corp</a>
           <a href="#" className="hover:text-cyan-400 transition-colors flex items-center gap-2"><Linkedin className="w-4 h-4" /> Network</a>
        </div>
      </footer>

    </section>
  )
}
