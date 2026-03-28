'use client'

import { motion } from 'framer-motion'
import clsx from 'clsx'

export function TextReveal({
  text,
  className,
  delay = 0,
  staggerDelay = 0.03,
  isReady = true
}: {
  text: string
  className?: string
  delay?: number
  staggerDelay?: number
  isReady?: boolean
}) {
  const words = text.split(" ").map((word) => word.split(""))

  const letterAnimation = {
    hidden: { 
      y: 100,
      opacity: 0,
    },
    visible: { 
      y: 0,
      opacity: 1,
      transition: { 
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  }

  return (
    <motion.div 
      initial="hidden"
      animate={isReady ? "visible" : "hidden"}
      viewport={{ once: true, margin: "0px" }}
      className={clsx("flex flex-wrap flex-row font-medium overflow-visible", className)}
    >
      {words.map((word, wordIdx) => (
        <span key={wordIdx} className="inline-flex mr-[0.25em] whitespace-nowrap overflow-hidden leading-tight">
          {word.map((char, charIdx) => {
            const index = words.slice(0, wordIdx).reduce((acc, curr) => acc + curr.length, 0) + charIdx
            return (
              <motion.span
                key={charIdx}
                className="inline-block origin-bottom"
                variants={letterAnimation}
                transition={{
                  delay: delay + index * staggerDelay
                }}
              >
                {char}
              </motion.span>
            )
          })}
        </span>
      ))}
    </motion.div>
  )
}
