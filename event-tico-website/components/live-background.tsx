"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

export function LiveBackground() {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [stars, setStars] = useState<Array<{ id: number; left: number; top: number; duration: number }>>([])

  useEffect(() => {
    setMounted(true)
    const generateStars = () => {
      const newStars = Array.from({ length: 15 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 60,
        duration: 2 + Math.random() * 2,
      }))
      setStars(newStars)
    }
    generateStars()
  }, [])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none select-none">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950" />

      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute w-1 h-1 rounded-full bg-purple-400 blur-sm animate-pulse"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            animation: `shoot ${star.duration}s linear infinite`,
            boxShadow: "0 0 10px rgba(192, 132, 250, 0.8), 0 0 20px rgba(168, 85, 247, 0.6)",
          }}
        />
      ))}

      <style>{`
        @keyframes shoot {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translate(100vw, 100vh) scale(0);
            opacity: 0;
          }
        }
        
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
      `}</style>

      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  )
}
