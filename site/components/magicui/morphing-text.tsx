"use client"

// Magic UI MorphingText (registry: @magicui/morphing-text), with local additions:
//   - holdTime / morphTime / startDelay props (upstream: fixed 0.5s hold, 1.5s morph, no delay)
//   - paused: render texts[0] still (used for prefers-reduced-motion); passes aria-hidden through
//   - container no longer forces size/alignment; the caller sizes it
//   - threshold filter eases in/out at the ends of each morph (strength k), so the held word is
//     solid, crisp text and never pops into or out of the gooey look

import { useCallback, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

// Fraction of the morph spent easing the threshold in (and again out at the end).
const RAMP = 0.2

type Opts = {
  texts: string[]
  morphTime: number
  holdTime: number
  startDelay: number
  paused: boolean
}

const useMorphingText = ({ texts, morphTime, holdTime, startDelay, paused }: Opts) => {
  const textIndexRef = useRef(0)
  const morphRef = useRef(0)
  const cooldownRef = useRef(startDelay)
  const timeRef = useRef(new Date())

  const text1Ref = useRef<HTMLSpanElement>(null)
  const text2Ref = useRef<HTMLSpanElement>(null)
  const boxRef = useRef<HTMLSpanElement>(null)
  const matRef = useRef<SVGFEColorMatrixElement>(null)
  const kRef = useRef(0)

  // k=0: identity matrix, no blur (plain text). k=1: full threshold + 0.6px blur.
  const setK = useCallback((k: number) => {
    if (k === kRef.current) return
    kRef.current = k
    matRef.current?.setAttribute("values", `1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${1 + 254 * k} ${-140 * k}`)
    if (boxRef.current) boxRef.current.style.filter = k ? `url(#threshold) blur(${0.6 * k}px)` : "none"
  }, [])

  const setStyles = useCallback(
    (fraction: number) => {
      const [current1, current2] = [text1Ref.current, text2Ref.current]
      if (!current1 || !current2) return
      const t = Math.min(1, fraction / RAMP, (1 - fraction) / RAMP)
      setK(t * t * (3 - 2 * t))

      current2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`
      current2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`

      const invertedFraction = 1 - fraction
      current1.style.filter = `blur(${Math.min(8 / invertedFraction - 8, 100)}px)`
      current1.style.opacity = `${Math.pow(invertedFraction, 0.4) * 100}%`

      current1.textContent = texts[textIndexRef.current % texts.length]
      current2.textContent = texts[(textIndexRef.current + 1) % texts.length]
    },
    [texts, setK]
  )

  const doMorph = useCallback(() => {
    morphRef.current -= cooldownRef.current
    cooldownRef.current = 0

    let fraction = morphRef.current / morphTime

    if (fraction > 1) {
      cooldownRef.current = holdTime
      fraction = 1
    }

    setStyles(fraction)

    if (fraction === 1) {
      textIndexRef.current++
    }
  }, [setStyles, morphTime, holdTime])

  const doCooldown = useCallback(() => {
    morphRef.current = 0
    setK(0)
    const [current1, current2] = [text1Ref.current, text2Ref.current]
    if (current1 && current2) {
      current2.textContent = texts[textIndexRef.current % texts.length]
      current2.style.filter = "none"
      current2.style.opacity = "100%"
      current1.style.filter = "none"
      current1.style.opacity = "0%"
    }
  }, [texts, setK])

  useEffect(() => {
    if (paused) {
      doCooldown()
      return
    }
    let animationFrameId: number
    timeRef.current = new Date()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)

      const newTime = new Date()
      const dt = Math.min((newTime.getTime() - timeRef.current.getTime()) / 1000, 0.1)
      timeRef.current = newTime

      cooldownRef.current -= dt

      if (cooldownRef.current <= 0) doMorph()
      else doCooldown()
    }

    animate()
    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [doMorph, doCooldown, paused])

  return { text1Ref, text2Ref, boxRef, matRef }
}

interface MorphingTextProps {
  className?: string
  texts: string[]
  morphTime?: number
  holdTime?: number
  startDelay?: number
  paused?: boolean
  "aria-hidden"?: boolean
}

const SvgFilters = ({ matRef }: { matRef: React.Ref<SVGFEColorMatrixElement> }) => (
  <svg id="filters" className="fixed h-0 w-0" preserveAspectRatio="xMidYMid slice">
    <defs>
      <filter id="threshold">
        <feColorMatrix
          ref={matRef}
          in="SourceGraphic"
          type="matrix"
          values="1 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 255 -140"
        />
      </filter>
    </defs>
  </svg>
)

export const MorphingText: React.FC<MorphingTextProps> = ({
  texts,
  className,
  morphTime = 1.5,
  holdTime = 0.5,
  startDelay = 0,
  paused = false,
  ...rest
}) => {
  const { text1Ref, text2Ref, boxRef, matRef } = useMorphingText({ texts, morphTime, holdTime, startDelay, paused })
  return (
    <span {...rest} ref={boxRef} className={cn("block", className)}>
      <span className="absolute inset-x-0 top-0 inline-block w-full" ref={text1Ref} />
      <span className="absolute inset-x-0 top-0 inline-block w-full" ref={text2Ref}>
        {texts[0]}
      </span>
      <SvgFilters matRef={matRef} />
    </span>
  )
}
