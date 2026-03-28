'use client'

import { useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Float, PerspectiveCamera, Center, ContactShadows, Environment } from '@react-three/drei'
import { motion, useScroll, useTransform } from 'framer-motion'
import * as THREE from 'three'

function CustomModel() {
  const { scene } = useGLTF('/models/sony_alpha_3.glb')
  const meshRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.1
    }
  })

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.5}>
      <Center>
        <primitive 
          ref={meshRef} 
          object={scene} 
          scale={0.8}
        />
      </Center>
    </Float>
  )
}

function Scene({ scrollYProgress }: { scrollYProgress: any }) {
  const lightRef = useRef<THREE.SpotLight>(null)
  
  useFrame(() => {
    if (lightRef.current) {
      // Manually sync MotionValue to Three.js property
      lightRef.current.intensity = 15 + (scrollYProgress.get() * 15)
    }
  })
  
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      
      {}
      <Environment preset="city" />
      
      {}
      <ambientLight intensity={1.5} />
      <spotLight 
        ref={lightRef}
        position={[10, 10, 10]} 
        angle={0.15} 
        penumbra={1} 
        intensity={15} 
        color="#00A3FF" 
        castShadow
      />
      <pointLight position={[-10, -10, -10]} intensity={10} color="#ffffff" />
      <pointLight position={[5, 5, 5]} intensity={8} color="#00A3FF" />

      <ContactShadows 
        resolution={1024} 
        scale={20} 
        blur={1.5} 
        opacity={0.6} 
        far={10} 
        color="#000000" 
      />

      <Suspense fallback={null}>
        <CustomModel />
      </Suspense>
    </>
  )
}

export function DeepfakeHero() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  })

  const opacity = useTransform(scrollYProgress, [0, 0.4], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 1.2])
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -100])
  const textY = useTransform(scrollYProgress, [0, 0.3], [0, 60])

  return (
    <section ref={containerRef} className="relative h-[150vh] bg-black overflow-hidden">
      {}
      <motion.div 
        style={{ opacity, scale, y }}
        className="fixed inset-0 z-0 h-screen w-full flex items-center justify-center"
      >
        <Canvas dpr={[1, 2]} shadows>
          <Scene scrollYProgress={scrollYProgress} />
        </Canvas>
      </motion.div>

      {}
      <div className="relative z-10 h-screen flex flex-col items-center justify-center text-center px-4">
        <motion.div
          style={{ y: textY, opacity }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="max-w-4xl"
        >
          <motion.div
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <h2 className="text-cyan-400 text-xs md:text-sm font-bold tracking-[0.4em] uppercase mb-4 drop-shadow-[0_0_8px_rgba(0,163,255,0.4)]">
              Systemic Integrity
            </h2>
          </motion.div>

          <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter mb-8 leading-[0.9] drop-shadow-2xl">
            {"DEEPFAKE DETECTOR".split(" ").map((word, i) => (
              <span key={i} className="inline-block mr-4 overflow-hidden align-top">
                <motion.span
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ 
                    duration: 1.2, 
                    delay: 1 + (i * 0.2), 
                    ease: [0.33, 1, 0.68, 1] 
                  }}
                  className="inline-block"
                >
                  {word === "DETECTOR" ? (
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white/80 to-white">
                      {word}
                    </span>
                  ) : word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.8 }}
            className="max-w-xl mx-auto text-white/50 text-sm md:text-base font-medium leading-relaxed tracking-wide drop-shadow-md"
          >
            Industry-leading multi-expert analysis system for the verification of digital media authenticity. <br className="hidden md:block" />
            <span className="text-white/80">Systemic by Nature, Accurate at Core.</span>
          </motion.p>
        </motion.div>

        {}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
        >
          <div className="w-px h-12 bg-gradient-to-b from-cyan-500 to-transparent" />
          <p className="text-[10px] tracking-[0.3em] font-bold text-cyan-400/40 uppercase">Scroll to Discover</p>
        </motion.div>
      </div>

      {}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent z-20" />
    </section>
  )
}
