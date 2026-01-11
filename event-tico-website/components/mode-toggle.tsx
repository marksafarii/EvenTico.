"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function ModeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full glass-effect w-10 h-10 transition-all hover:scale-110 active:scale-95"
      >
        <Sun className="h-[1.2rem] w-[1.2rem] opacity-50" />
      </Button>
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full glass-effect w-10 h-10 transition-all hover:scale-110 active:scale-95"
      onClick={() => {
        const nextTheme = isDark ? "light" : "dark"
        setTheme(nextTheme)
        // [v0] Theme toggled to: nextTheme
      }}
    >
      {isDark ? (
        <Sun className="h-[1.2rem] w-[1.2rem] transition-all animate-in zoom-in-50 duration-300" />
      ) : (
        <Moon className="h-[1.2rem] w-[1.2rem] transition-all animate-in zoom-in-50 duration-300" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
