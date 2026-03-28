'use client'

import { useEffect, useRef } from 'react'

export const CursorTrail = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const posRef = useRef({ x: 0, y: 0 })
  const trailRef = useRef<Array<{ x: number; y: number; age: number }>>([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const handleMouseMove = (e: MouseEvent) => {
      posRef.current = { x: e.clientX, y: e.clientY }
      trailRef.current.push({ x: e.clientX, y: e.clientY, age: 0 })

      if (trailRef.current.length > 30) {
        trailRef.current.shift()
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      trailRef.current = trailRef.current.filter(t => t.age < 30)
      trailRef.current.forEach((trail) => {
        trail.age++
        const alpha = Math.max(0, 1 - trail.age / 30)
        ctx.fillStyle = `rgba(168, 85, 247, ${alpha * 0.5})`
        ctx.beginPath()
        ctx.arc(trail.x, trail.y, Math.max(0, 5 - trail.age / 6), 0, Math.PI * 2)
        ctx.fill()
      })

      requestAnimationFrame(animate)
    }

    animate()
    window.addEventListener('mousemove', handleMouseMove)

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 opacity-50"
      style={{ pointerEvents: 'none', zIndex: 10 }}
    />
  )
}
