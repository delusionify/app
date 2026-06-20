'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SelfieUploadStep } from '@/components/SelfieUploadStep'
import { CategoriesBrowsing } from '@/components/CategoriesBrowsing'
import { DimensionSelector, type Dimension } from '@/components/DimensionSelector'
import type { Template } from '@/components/TemplateGallery'

type Step = 1 | 2 | 3 | 4

interface SelfieData {
  selfie_url: string
  embedding?: any
}

export function TemplateWorkflow() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [selfieData, setSelfieData] = useState<SelfieData | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [selectedDimension, setSelectedDimension] = useState<Dimension | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleSelfieSuccess = (data: any) => {
    setSelfieData(data)
    setStep(2)
  }

  const handleGenerate = async () => {
    if (!selfieData || !selectedTemplate || !selectedDimension) return

    setIsGenerating(true)
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'template',
          selfie_url: selfieData.selfie_url,
          template_id: selectedTemplate.id,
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
          <span>{['Upload Selfie', 'Choose Template', 'Select Dimensions', 'Review & Generate'][step - 1]}</span>
        </div>
        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-blue-700 transition-all"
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
            <CategoriesBrowsing onSelect={setSelectedTemplate} selected={selectedTemplate} />
            <button
              onClick={() => setStep(3)}
              disabled={!selectedTemplate}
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
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Selfie</p>
                  <p className="text-slate-100">✓ Ready</p>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400 mb-1">Template</p>
                  <p className="text-slate-100">{selectedTemplate?.category}</p>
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
