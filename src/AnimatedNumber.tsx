// Adapted from Motion Primitives by Julien Thibeaut (MIT):
// https://github.com/ibelick/motion-primitives/blob/main/components/core/animated-number.tsx
// Featured at https://21st.dev/@ibelick/components/animated-number
import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'

type AnimatedNumberProps = {
  value: number
  className?: string
}

export function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion()
  const spring = useSpring(value, { stiffness: 160, damping: 25 })
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString())

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  if (reduceMotion) {
    return <span className={className}>{Math.round(value).toLocaleString()}</span>
  }

  return <motion.span className={className}>{display}</motion.span>
}
