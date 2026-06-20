'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SelfieUploadStep } from '@/components/SelfieUploadStep'
import { DimensionSelector, type Dimension } from '@/components/DimensionSelector'

type Step = 1 | 2 | 3 | 4

interface SelfieData {
  selfie_url: string
  embedding?: any
}

const PROMPT_EXAMPLES = [
  'On a private yacht in the Mediterranean, champagne in hand, sunset golden hour, luxury lifestyle, casual elegant attire',
  'Rolex watch on wrist, close-up detail shot, gold and black dial, luxury jewelry background, premium lighting, macro photography',
  'VIP section of exclusive nightclub, champagne bottle on table, luxury ambiance, candlelit, sophisticated setting, formal attire',
  'First class airplane cabin, window seat view, comfortable luxury seating, premium service setting, natural lighting from window',
]

export function CustomPromptWorkflow() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [selfieData, setSelfieData] = useState<SelfieData | null>(null)
  const [prompt, setPrompt] = useState('')
  const [selectedDimension, setSelectedDimension] = useState<Dimension | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleSelfieSuccess = (data: any) => {
    setSelfieData(data)
    setStep(2)
  }

  const handleGenerate = async () => {
    if (!selfieData || !prompt.trim() || !selectedDimension) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'custom',
          selfie_url: selfieData.selfie_url,
          custom_prompt: prompt,
          dimensions: `${selectedDimension.width}x${selectedDimension.height}`,
        }),
      })

      const job = await response.json()
      router.push(`/result/${job.jobId}`)
    } catch (error) {
      console.error('Generation failed:', error)
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Step {step} of 4</span>
          <span>{['Upload Selfie', 'Write Prompt', 'Select Dimensions', 'Review & Generate'][step - 1]}</span>
        </div>
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-purple-700 transition-all"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="space-y-8">
        {step === 1 && <SelfieUploadStep onSuccess={handleSelfieSuccess} />}

        {step === 2 && (
          <div className="space-y-6">
            <button onClick={() => setStep(1)} className="text-sm text-slate-400 hover:text-slate-200">
              ← Back
            </button>
            <div className="space-y-4">
              <div>
                <label className="block">
                  <span className="text-slate-200 font-medium mb-2 block">Describe Your Scene</span>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the scene, clothing, background, lighting, mood, pose, and any specific details..."
                    className="w-full px-4 py-3 bg-slate-900 border border-purple-600/30 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-400 h-32"
                  />
                </label>
                <p className="text-xs text-slate-500 mt-2">
                  Be as detailed as possible for better results. Include what you're wearing, where you are, lighting, mood, etc.
                </p>
              </div>

              {/* Examples */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-400">Example prompts:</p>
                {PROMPT_EXAMPLES.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setPrompt(example)}
                    className="w-full text-left p-3 bg-slate-900/50 border border-slate-700 rounded-lg hover:border-purple-400 transition-colors text-sm text-slate-300"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setStep(3)}
              disabled={!prompt.trim()}
              className="premium-button w-full disabled:opacity-50"
            >
              Continue to Dimensions
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <button onClick={() => setStep(2)} className="text-sm text-slate-400 hover:text-slate-200">
              ← Back
            </button>
            <DimensionSelector onSelect={setSelectedDimension} selected={selectedDimension} />
            <button
              onClick={() => setStep(4)}
              disabled={!selectedDimension}
              className="premium-button w-full disabled:opacity-50"
            >
              Review & Generate
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <button onClick={() => setStep(3)} className="text-sm text-slate-400 hover:text-slate-200">
              ← Back
            </button>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-100">Review Your Settings</h3>
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-2">Your Prompt</p>
                  <p className="text-slate-100">{prompt}</p>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Dimensions</p>
                  <p className="text-slate-100">{selectedDimension?.label} ({selectedDimension?.ratio})</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="premium-button w-full"
            >
              {isGenerating ? 'Generating...' : 'Generate Image'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
