'use client'

import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'

export function Navbar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Home' },
    { href: '/detect', label: 'Detection' },
    { href: '/about', label: 'About' },
    { href: '/analytics', label: 'Analytics' },
  ]

  return (
    <motion.nav
      className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <div className="flex lg:flex-1">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-cyan-500 blur-xl opacity-10 group-hover:opacity-20 transition-opacity" />
                <ShieldAlert className="h-7 w-7 text-cyan-400 relative" />
              </div>
              <span className="text-xl font-bold text-white tracking-widest group-hover:text-cyan-400 transition-colors">
                DEEP<span className="text-cyan-500">GUARD</span>
              </span>
            </Link>
          </div>

          <div className="hidden lg:flex lg:gap-x-10">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`text-[14px] font-medium transition-all duration-300 hover:text-cyan-400 relative py-2 px-1 ${pathname === item.href ? 'text-cyan-400 font-semibold' : 'text-slate-400'
                  }`}
              >
                {item.label}
                {pathname === item.href && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute bottom-0 left-0 right-0 h-px bg-cyan-500"
                  />
                )}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex lg:flex-1 lg:justify-end">
            <Link
              href="/detect"
              className="rounded-full bg-slate-900 px-8 py-2.5 text-[13px] font-semibold text-white border border-white/10 hover:bg-slate-800 hover:border-cyan-500/30 transition-all active:scale-95"
            >
              Start Analysis
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
