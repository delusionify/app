'use client'

import { useRef, useEffect } from 'react'
import Image from 'next/image'

interface Category {
  name: string
  category: string
  examples: Array<{
    image: string
    label: string
  }>
}

const CATEGORIES: Category[] = [
  {
    name: 'Helicopters',
    category: 'helicopters',
    examples: [
      { image: '/categories_slider_backup/Helicopters/2.jpg', label: 'Aerial View' },
      { image: '/categories_slider_backup/Helicopters/5.jpg', label: 'Sky Tour' },
      { image: '/categories_slider_backup/Helicopters/8.jpg', label: 'Scenic Flight' },
      { image: '/categories_slider_backup/Helicopters/10.jpg', label: 'Heli Ride' },
    ],
  },
  {
    name: 'Luxury Car Interiors',
    category: 'luxury_car_interiors',
    examples: [
      { image: '/categories_slider_backup/Luxury_car_interiors/3.jpg', label: 'Bentley' },
      { image: '/categories_slider_backup/Luxury_car_interiors/6.jpg', label: 'Rolls Royce' },
      { image: '/categories_slider_backup/Luxury_car_interiors/9.jpg', label: 'Premium Cabin' },
      { image: '/categories_slider_backup/Luxury_car_interiors/11.jpg', label: 'Luxury Ride' },
    ],
  },
  {
    name: 'Yachts',
    category: 'yachts',
    examples: [
      { image: '/categories_slider_backup/Yachts/2.jpg', label: 'Yacht Deck' },
      { image: '/categories_slider_backup/Yachts/5.jpg', label: 'Ocean Voyage' },
      { image: '/categories_slider_backup/Yachts/9.jpg', label: 'Superyacht' },
      { image: '/categories_slider_backup/Yachts/12.jpg', label: 'Sea Luxury' },
    ],
  },
  {
    name: 'Watches',
    category: 'watches',
    examples: [
      { image: '/categories_slider_backup/Watches/1.jpg', label: 'Rolex' },
      { image: '/categories_slider_backup/Watches/4.jpg', label: 'Luxury Timepiece' },
      { image: '/categories_slider_backup/Watches/7.jpg', label: 'Swiss Watch' },
      { image: '/categories_slider_backup/Watches/9.jpg', label: 'Premium Piece' },
    ],
  },
  {
    name: 'Supercars',
    category: 'supercars',
    examples: [
      { image: '/categories_slider_backup/Supercars/3.jpg', label: 'Ferrari' },
      { image: '/categories_slider_backup/Supercars/6.jpg', label: 'Lamborghini' },
      { image: '/categories_slider_backup/Supercars/10.jpg', label: 'Sports Car' },
      { image: '/categories_slider_backup/Supercars/14.jpg', label: 'Supercar' },
    ],
  },
  {
    name: 'Penthouse Apartments',
    category: 'penthouse_apartments',
    examples: [
      { image: '/categories_slider_backup/Penthouse_apartments/2.jpg', label: 'City View' },
      { image: '/categories_slider_backup/Penthouse_apartments/5.jpg', label: 'Skyline' },
      { image: '/categories_slider_backup/Penthouse_apartments/7.jpg', label: 'Rooftop Luxury' },
      { image: '/categories_slider_backup/Penthouse_apartments/9.jpg', label: 'Sky Residence' },
    ],
  },
  {
    name: 'Suits',
    category: 'suits',
    examples: [
      { image: '/categories_slider_backup/Suits/2.jpg', label: 'Designer Suit' },
      { image: '/categories_slider_backup/Suits/4.jpg', label: 'Luxury Fashion' },
      { image: '/categories_slider_backup/Suits/7.jpg', label: 'Premium Attire' },
      { image: '/categories_slider_backup/Suits/10.jpg', label: 'Tailored' },
    ],
  },
  {
    name: 'Infinity Pools',
    category: 'infinity_pools',
    examples: [
      { image: '/categories_slider_backup/Infinity_pools/1.jpg', label: 'Infinity Edge' },
      { image: '/categories_slider_backup/Infinity_pools/3.jpg', label: 'Pool Paradise' },
      { image: '/categories_slider_backup/Infinity_pools/5.jpg', label: 'Sky Pool' },
      { image: '/categories_slider_backup/Infinity_pools/8.jpg', label: 'Resort Luxury' },
    ],
  },
  {
    name: 'Drip Clothing',
    category: 'drip_clothing',
    examples: [
      { image: '/categories_slider_backup/Drip_clothing/2.jpg', label: 'High Fashion' },
      { image: '/categories_slider_backup/Drip_clothing/4.jpg', label: 'Luxury Wear' },
      { image: '/categories_slider_backup/Drip_clothing/7.jpg', label: 'Designer Drip' },
      { image: '/categories_slider_backup/Drip_clothing/9.jpg', label: 'Street Style' },
    ],
  },
]

export default function CategoryCarousel() {
  const carouselRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return

    let scrollInterval: NodeJS.Timeout
    let isScrolling = true

    const startAutoScroll = () => {
      scrollInterval = setInterval(() => {
        if (carousel && isScrolling) {
          carousel.scrollLeft += 2 // Smooth pixel-by-pixel scrolling

          // Reset to beginning when reaching the end
          if (carousel.scrollLeft >= carousel.scrollWidth - carousel.offsetWidth - 10) {
            carousel.scrollLeft = 0
          }
        }
      }, 30) // Update every 30ms for smooth animation
    }

    startAutoScroll()

    // Pause on hover
    const handleMouseEnter = () => {
      isScrolling = false
    }

    const handleMouseLeave = () => {
      isScrolling = true
    }

    carousel.addEventListener('mouseenter', handleMouseEnter)
    carousel.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      clearInterval(scrollInterval)
      carousel.removeEventListener('mouseenter', handleMouseEnter)
      carousel.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="space-y-6 md:space-y-8 px-2 md:px-0">
      <h2 className="text-2xl md:text-4xl font-bold gradient-text text-center">Featured Categories</h2>

      <div className="relative overflow-hidden">
        {/* Carousel */}
        <div
          ref={carouselRef}
          className="flex gap-4 md:gap-8 overflow-x-auto scroll-smooth pb-4 px-2 md:px-4 touch-pan-x"
          style={{ scrollBehavior: 'smooth', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {CATEGORIES.map((category) => (
            <div key={category.name} className="flex-shrink-0 w-full md:w-1/3">
              <div className="relative group glow-card p-4 md:p-6 space-y-3 md:space-y-4 rounded-2xl border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:shadow-purple-600/60">
                <h3 className="text-base md:text-xl font-bold text-slate-100 group-hover:text-purple-300 transition-colors">
                  {category.name}
                </h3>
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  {category.examples.map((example, idx) => (
                    <div key={idx} className="relative group">
                      <div className="relative h-24 md:h-32 rounded-lg overflow-hidden bg-slate-800 border border-purple-600/20 group-hover:border-purple-600/60 transition-all">
                        <Image
                          src={example.image}
                          alt={example.label}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    </div>
                  ))}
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

        .glow-card {
          box-shadow: 0 0 20px rgba(168, 85, 247, 0.2), inset 0 0 20px rgba(168, 85, 247, 0.05);
        }

        .glow-card:hover {
          box-shadow: 0 0 40px rgba(168, 85, 247, 0.4), 0 0 60px rgba(168, 85, 247, 0.3),
            inset 0 0 20px rgba(168, 85, 247, 0.1);
        }
      `}</style>
    </div>
  )
}
