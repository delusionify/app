'use client'

import { useRef, useEffect } from 'react'
import Image from 'next/image'

interface HotPic {
  image: string
  label: string
}

const HOT_PICS: HotPic[] = [
  { image: '/Image_library/yellow_ferrari_dubai.jpg', label: 'Yellow Ferrari Dubai' },
  { image: '/Image_library/luxury_car_rolex.jpg', label: 'Luxury Car Rolex' },
  { image: '/Image_library/yellow_lamborghini_dubai.jpg', label: 'Yellow Lamborghini' },
  { image: '/Image_library/dubai_penthouse_louis_vuitton_bag.jpg', label: 'Dubai Penthouse LV' },
  { image: '/Image_library/rolls_royce_dubai.jpg', label: 'Rolls Royce Dubai' },
  { image: '/Image_library/getting_on_private_jet.jpg', label: 'Getting on Private Jet' },
  { image: '/Image_library/red_ferrari_dubai.jpg', label: 'Red Ferrari Dubai' },
  { image: '/Image_library/private_jet_car_bonnet.jpg', label: 'Private Jet Moment' },
  { image: '/Image_library/dubai_dinner.jpg', label: 'Dubai Dinner' },
]

export default function LuxuryHotPicsSlider() {
  const sliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const slider = sliderRef.current
    if (!slider) return

    let scrollInterval: NodeJS.Timeout
    let isScrolling = true

    const startAutoScroll = () => {
      scrollInterval = setInterval(() => {
        if (slider && isScrolling) {
          slider.scrollLeft -= 1.5

          // Reset to beginning when reaching the end (after duplicates)
          if (slider.scrollLeft <= 0) {
            slider.style.scrollBehavior = 'auto'
            slider.scrollLeft = slider.scrollWidth - slider.offsetWidth
            setTimeout(() => {
              slider.style.scrollBehavior = 'smooth'
            }, 30)
          }
        }
      }, 30)
    }

    startAutoScroll()

    // Pause on hover
    const handleMouseEnter = () => {
      isScrolling = false
    }

    const handleMouseLeave = () => {
      isScrolling = true
    }

    slider.addEventListener('mouseenter', handleMouseEnter)
    slider.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      clearInterval(scrollInterval)
      slider.removeEventListener('mouseenter', handleMouseEnter)
      slider.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="space-y-4 md:space-y-6 px-2 md:px-0 mb-8 md:mb-12">
      <h2 className="text-2xl md:text-4xl font-bold gradient-text text-center">Trending Now</h2>

      <div className="relative overflow-hidden">
        {/* Instagram Story Dimension Slider - 9:16 portrait */}
        <div
          ref={sliderRef}
          className="flex gap-3 md:gap-4 overflow-x-auto scroll-smooth pb-4 px-2 md:px-4 touch-pan-x"
          style={{ scrollBehavior: 'smooth', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {HOT_PICS.map((pic, idx) => (
            <div key={idx} className="flex-shrink-0">
              {/* Instagram Story 9:16 aspect ratio */}
              <div className="relative group rounded-2xl overflow-hidden border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:shadow-purple-600/60 hover:border-purple-600/60"
                style={{ width: '100px', height: '178px' }} // 9:16 ratio - small/medium
              >
                <Image
                  src={pic.image}
                  alt={pic.label}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {/* Gradient overlay with label */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
                  <p className="text-white text-sm font-semibold drop-shadow-lg">{pic.label}</p>
                </div>
              </div>
            </div>
          ))}
          {/* Duplicate first 6 for seamless loop */}
          {HOT_PICS.slice(0, 6).map((pic, idx) => (
            <div key={`duplicate-${idx}`} className="flex-shrink-0">
              <div className="relative group rounded-2xl overflow-hidden border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:shadow-purple-600/60 hover:border-purple-600/60"
                style={{ width: '100px', height: '178px' }}
              >
                <Image
                  src={pic.image}
                  alt={pic.label}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
                  <p className="text-white text-sm font-semibold drop-shadow-lg">{pic.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        div[style*='scrollbar-width'] {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        div[style*='scrollbar-width']::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
}
