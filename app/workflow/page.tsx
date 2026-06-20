'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import Image from 'next/image'
import Link from 'next/link'
import { GenerationTypeSelector, type GenerationType } from '@/components/GenerationTypeSelector'
import { TemplateWorkflow } from '@/components/workflows/TemplateWorkflow'
import { CustomPromptWorkflow } from '@/components/workflows/CustomPromptWorkflow'
import { FromReferenceWorkflow } from '@/components/workflows/FromReferenceWorkflow'

export default function WorkflowPage() {
  const { userId, isLoaded } = useAuth()
  const router = useRouter()
  const [generationType, setGenerationType] = useState<GenerationType | null>(null)

  useEffect(() => {
    if (isLoaded && !userId) {
      router.push('/sign-in')
    }
  }, [isLoaded, userId, router])

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    )
  }

  if (!userId) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <Image
              src="/delusionify_white_logo.png"
              alt="Delusionify Logo"
              width={140}
              height={40}
              className="h-16 md:h-20 w-auto"
            />
          </Link>

          {/* Back Button */}
          {generationType && (
            <button
              onClick={() => setGenerationType(null)}
              className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8 md:py-16 max-w-5xl">
        {!generationType ? (
          <GenerationTypeSelector onSelect={setGenerationType} />
        ) : generationType === 'template' ? (
          <TemplateWorkflow />
        ) : generationType === 'custom' ? (
          <CustomPromptWorkflow />
        ) : (
          <FromReferenceWorkflow />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16 py-8">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-slate-500">
            © 2026 Delusionify. Transform your reality with premium AI.
          </p>
        </div>
      </footer>
    </div>
  )
}
