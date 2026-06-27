'use client'

import { useState } from 'react'

interface FeatureFlipCardProps {
  title: string
  description: string
  icon: React.ReactNode
  steps: Array<{
    number: number
    title: string
    description: string
  }>
}

export function FeatureFlipCard({ title, description, icon, steps }: FeatureFlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div
      className="relative w-full h-96 md:h-80 cursor-pointer touch-none"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onTouchStart={() => setIsFlipped(!isFlipped)}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front of card */}
        <div
          className="premium-card p-8 text-center space-y-4 flex flex-col items-center justify-center w-full h-full"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          <div className="flex justify-center">{icon}</div>
          <h3 className="text-2xl font-bold text-slate-100">{title}</h3>
          <p className="text-slate-400 text-base leading-relaxed">{description}</p>
          <p className="text-sm text-purple-400 mt-2">Hover to learn more</p>
        </div>

        {/* Back of card */}
        <div
          className="premium-card p-8 text-left flex flex-col w-full h-full overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            position: 'absolute',
            top: 0,
            left: 0,
          }}
        >
          <div className="space-y-4 overflow-hidden flex flex-col h-full justify-center">
            {steps.map((step) => (
              <div key={step.number} className="space-y-2">
                <p className="text-slate-100 text-lg font-semibold leading-tight">{step.title}</p>
                <p className="text-slate-300 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
