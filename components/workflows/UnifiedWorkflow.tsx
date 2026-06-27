'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { SelfieUploadStep } from '@/components/SelfieUploadStep'

interface TemplateImage {
  path: string
  category: string
  filename: string
}

const PROMPT_EXAMPLES = [
  'Swap watch for Rolex',
  'Wearing Gucci tracksuit',
  'Change car to Lamborghini interior',
  'Sat in a helicopter',
]

// All available template images from Image_library
const TEMPLATE_IMAGES: TemplateImage[] = [
  // Supercars Collection (4)
  { path: '/Image_library/ferrari_yellow_dubai.png', category: 'supercars', filename: 'ferrari_yellow_dubai.png' },
  { path: '/Image_library/red_ferrari.jpg', category: 'supercars', filename: 'red_ferrari.jpg' },
  { path: '/Image_library/white_lamborhini.jpg', category: 'supercars', filename: 'white_lamborhini.jpg' },
  { path: '/Image_library/yellow_lamborghini_dubai.jpg', category: 'supercars', filename: 'yellow_lamborghini_dubai.jpg' },
  // Luxury Interiors (4)
  { path: '/Image_library/luxury_car_interior.jpg', category: 'luxury_interiors', filename: 'luxury_car_interior.jpg' },
  { path: '/Image_library/luxury_car_interior_orange.webp', category: 'luxury_interiors', filename: 'luxury_car_interior_orange.webp' },
  { path: '/Image_library/luxury_car_interior_louis_vuitton_bag.jpg', category: 'luxury_interiors', filename: 'luxury_car_interior_louis_vuitton_bag.jpg' },
  { path: '/Image_library/ferrari_white_interior.jpg', category: 'luxury_interiors', filename: 'ferrari_white_interior.jpg' },
  // Ferrari & Exotic (4)
  { path: '/Image_library/ferrari_dubai.jpg', category: 'exotic_cars', filename: 'ferrari_dubai.jpg' },
  { path: '/Image_library/red_ferrari_dubai.jpg', category: 'exotic_cars', filename: 'red_ferrari_dubai.jpg' },
  { path: '/Image_library/green_ferrari_dubai.jpg', category: 'exotic_cars', filename: 'green_ferrari_dubai.jpg' },
  { path: '/Image_library/orange_lamborghini.jpg', category: 'exotic_cars', filename: 'orange_lamborghini.jpg' },
  // Black Luxury (4)
  { path: '/Image_library/black_lamborhini.jpg', category: 'black_luxury', filename: 'black_lamborhini.jpg' },
  { path: '/Image_library/black_lamborhini_house.jpg', category: 'black_luxury', filename: 'black_lamborhini_house.jpg' },
  { path: '/Image_library/black_rolls_royce_dubai.jpg', category: 'black_luxury', filename: 'black_rolls_royce_dubai.jpg' },
  { path: '/Image_library/sat_in_supercar_orange.jpg', category: 'black_luxury', filename: 'sat_in_supercar_orange.jpg' },
  // Elite Vehicles (4)
  { path: '/Image_library/rolls_royce_dubai.jpg', category: 'elite_vehicles', filename: 'rolls_royce_dubai.jpg' },
  { path: '/Image_library/man_in_suit_red_ferrari.jpg', category: 'elite_vehicles', filename: 'man_in_suit_red_ferrari.jpg' },
  { path: '/Image_library/four_wheel_drive_gucci_top_shopping.jpg', category: 'elite_vehicles', filename: 'four_wheel_drive_gucci_top_shopping.jpg' },
  { path: '/Image_library/luxury_car_rolex.jpg', category: 'elite_vehicles', filename: 'luxury_car_rolex.jpg' },
  // Private Jets (4)
  { path: '/Image_library/private_jet.jpg', category: 'private_jets', filename: 'private_jet.jpg' },
  { path: '/Image_library/getting_on_private_jet.jpg', category: 'private_jets', filename: 'getting_on_private_jet.jpg' },
  { path: '/Image_library/private_jet_entry.jpg', category: 'private_jets', filename: 'private_jet_entry.jpg' },
  { path: '/Image_library/private_jet_buffet.jpg', category: 'private_jets', filename: 'private_jet_buffet.jpg' },
  // Gourmet Moments (4)
  { path: '/Image_library/meal_on_private_jet.jpg', category: 'dining', filename: 'meal_on_private_jet.jpg' },
  { path: '/Image_library/dinnertable_posh_meal.webp', category: 'dining', filename: 'dinnertable_posh_meal.webp' },
  { path: '/Image_library/private_jet_champagne.jpg', category: 'dining', filename: 'private_jet_champagne.jpg' },
  { path: '/Image_library/dubai_dinner.jpg', category: 'dining', filename: 'dubai_dinner.jpg' },
  // Dubai Nights (4)
  { path: '/Image_library/dubai_dinner_night.png', category: 'dubai_night', filename: 'dubai_dinner_night.png' },
  { path: '/Image_library/dubai_supercar.jpg', category: 'dubai_night', filename: 'dubai_supercar.jpg' },
  { path: '/Image_library/dubai_supercar_day.jpg', category: 'dubai_night', filename: 'dubai_supercar_day.jpg' },
  { path: '/Image_library/boujee_restaurant.jpg', category: 'dubai_night', filename: 'boujee_restaurant.jpg' },
  // Luxury Lifestyle (4)
  { path: '/Image_library/dubai_penthouse.webp', category: 'lifestyle', filename: 'dubai_penthouse.webp' },
  { path: '/Image_library/dubai_penthouse_louis_vuitton_bag.jpg', category: 'lifestyle', filename: 'dubai_penthouse_louis_vuitton_bag.jpg' },
  { path: '/Image_library/bently_dior_bags.jpg', category: 'lifestyle', filename: 'bently_dior_bags.jpg' },
  { path: '/Image_library/louis_vuitton_bags_bently_car.jpg', category: 'lifestyle', filename: 'louis_vuitton_bags_bently_car.jpg' },
  // Water & Vessels (4)
  { path: '/Image_library/boat_cruise.jpg', category: 'water', filename: 'boat_cruise.jpg' },
  { path: '/Image_library/luxury_boat_drinking_champagne.jpg', category: 'water', filename: 'luxury_boat_drinking_champagne.jpg' },
  { path: '/Image_library/private_jet_car_bonnet.jpg', category: 'water', filename: 'private_jet_car_bonnet.jpg' },
  { path: '/Image_library/white_pillars_hotel.jpg', category: 'water', filename: 'white_pillars_hotel.jpg' },
  // Adventure (1)
  { path: '/Image_library/sat_on_ddirt_buggy.webp', category: 'adventure', filename: 'sat_on_ddirt_buggy.webp' },
]

export function UnifiedWorkflow() {
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [uploadedReference, setUploadedReference] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateImage | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const filteredImages = TEMPLATE_IMAGES.filter(img =>
    img.filename.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSelfieUpload = (data: { selfie_url: string; embedding: any; embedding_error?: string }) => {
    setSelfieUrl(data.selfie_url)
  }

  const handleReferenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Upload to Supabase
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload-selfie', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        setUploadedReference(data.selfie_url)
      }
    } catch (error) {
      console.error('Upload failed:', error)
    }
  }

  const handleGenerate = async () => {
    if (!selfieUrl || !selectedTemplate) {
      alert('Please upload a selfie and select a reference image')
      return
    }

    // Call generation API
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'template',
          selfie_url: selfieUrl,
          template_url: selectedTemplate.path,
          prompt: prompt || undefined,
        }),
      })

      const data = await res.json()
      if (data.job_id) {
        alert(`Generation started! Job ID: ${data.job_id}`)
        // TODO: Redirect to results page with job_id
      }
    } catch (error) {
      console.error('Generation failed:', error)
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Section: 2 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Selfie + Reference Upload */}
        <div className="space-y-4">
          {/* Selfie Upload */}
          <div>
            <SelfieUploadStep onSuccess={handleSelfieUpload} />
            {selfieUrl && <p className="text-sm text-green-400 mt-2">✅ Selfie uploaded</p>}
          </div>

          {/* Reference Upload */}
          <div className="space-y-2 p-4 rounded-2xl border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl">
            <h4 className="text-sm font-bold text-slate-100">Choose Reference Image</h4>
            <p className="text-xs text-slate-400 mb-2">Upload your own or select from collection below</p>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full px-3 py-2 rounded-lg border-2 border-dashed border-purple-600/40 hover:border-purple-600/60 text-slate-300 hover:text-purple-300 transition-colors text-xs"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Click to upload
              </span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleReferenceUpload}
              className="hidden"
            />
            {uploadedReference && <p className="text-xs text-green-400 mt-2">✅ Reference uploaded</p>}

            {/* Requirements Inside */}
            <div className="pt-2 border-t border-slate-700 space-y-1.5">
              <p className="text-xs font-semibold text-slate-100">Requirements</p>
              <ul className="space-y-0.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <span className="text-green-400">✓</span>
                  <span>Clear facial features</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-green-400">✓</span>
                  <span>Well-lit photo</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-green-400">✓</span>
                  <span>JPG, PNG, or WebP</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="text-green-400">✓</span>
                  <span>Max 10MB</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Prompt Enhancement Only */}
        <div className="space-y-3 p-4 rounded-2xl border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl h-fit">
          <div>
            <h3 className="text-sm font-bold text-slate-100 mb-2">Guide The Transformation (Optional)</h3>
            <p className="text-xs text-slate-400 mb-3">Describe changes: colors, clothing, setting, time of day</p>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Rolex watch, red tracksuit, evening lighting..."
            className="w-full h-80 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />

          <div className="space-y-2">
            <p className="text-xs text-slate-500">Quick examples:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {PROMPT_EXAMPLES.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => setPrompt(example)}
                  className="text-xs px-2 py-1.5 rounded bg-slate-700 hover:bg-purple-600/30 text-slate-300 hover:text-purple-300 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Template Image Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100">Select From Our Collection</h3>
          <span className="text-xs text-slate-400">{filteredImages.length} images</span>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by keyword (e.g., lamborghini, private jet, rolex...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
          />
        </div>

        {/* Image Grid */}
        {filteredImages.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedTemplate(img)}
              className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                selectedTemplate?.path === img.path
                  ? 'border-purple-500 ring-2 ring-purple-400 shadow-lg shadow-purple-500/50'
                  : 'border-slate-700 hover:border-purple-600/60'
              }`}
            >
              <Image
                src={img.path}
                alt={`${img.category} ${img.filename}`}
                fill
                className="object-cover hover:scale-110 transition-transform"
              />
              {selectedTemplate?.path === img.path && (
                <div className="absolute inset-0 bg-purple-500/20 flex items-center justify-center">
                  <svg className="h-8 w-8 text-purple-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400 text-sm">No images found matching "{searchQuery}"</p>
            <p className="text-slate-500 text-xs mt-2">Try searching for: lamborghini, ferrari, jet, rolex, dubai, dinner, yacht</p>
          </div>
        )}
      </div>

      {/* Generate Button */}
      <div className="pt-4">
        <button
          onClick={handleGenerate}
          disabled={!selfieUrl || !selectedTemplate}
          className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
            selfieUrl && selectedTemplate
              ? 'premium-button hover:shadow-lg hover:shadow-purple-600/50'
              : 'opacity-50 cursor-not-allowed bg-slate-700 text-slate-400'
          }`}
        >
          {!selfieUrl ? 'Upload your selfie to start' : !selectedTemplate ? 'Select a reference image' : '✨ Generate My Image'}
        </button>
      </div>
    </div>
  )
}
