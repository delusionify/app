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
    name: 'Supercars Collection',
    category: 'supercars',
    examples: [
      { image: '/Image_library/ferrari_yellow_dubai.png', label: '' },
      { image: '/Image_library/red_ferrari.jpg', label: '' },
      { image: '/Image_library/white_lamborhini.jpg', label: '' },
      { image: '/Image_library/yellow_lamborghini_dubai.jpg', label: '' },
    ],
  },
  {
    name: 'Luxury Interiors',
    category: 'luxury_car_interiors',
    examples: [
      { image: '/Image_library/luxury_car_interior.jpg', label: '' },
      { image: '/Image_library/luxury_car_interior_orange.webp', label: '' },
      { image: '/Image_library/luxury_car_interior_louis_vuitton_bag.jpg', label: '' },
      { image: '/Image_library/ferrari_white_interior.jpg', label: '' },
    ],
  },
  {
    name: 'Ferrari & Exotic',
    category: 'exotic_cars',
    examples: [
      { image: '/Image_library/ferrari_dubai.jpg', label: '' },
      { image: '/Image_library/red_ferrari_dubai.jpg', label: '' },
      { image: '/Image_library/green_ferrari_dubai.jpg', label: '' },
      { image: '/Image_library/orange_lamborghini.jpg', label: '' },
    ],
  },
  {
    name: 'Black Luxury',
    category: 'black_luxury',
    examples: [
      { image: '/Image_library/black_lamborhini.jpg', label: '' },
      { image: '/Image_library/black_lamborhini_house.jpg', label: '' },
      { image: '/Image_library/black_rolls_royce_dubai.jpg', label: '' },
      { image: '/Image_library/sat_in_supercar_orange.jpg', label: '' },
    ],
  },
  {
    name: 'Elite Vehicles',
    category: 'elite_vehicles',
    examples: [
      { image: '/Image_library/rolls_royce_dubai.jpg', label: '' },
      { image: '/Image_library/man_in_suit_red_ferrari.jpg', label: '' },
      { image: '/Image_library/four_wheel_drive_gucci_top_shopping.jpg', label: '' },
      { image: '/Image_library/luxury_car_rolex.jpg', label: '' },
    ],
  },
  {
    name: 'Private Jet Experience',
    category: 'private_jets',
    examples: [
      { image: '/Image_library/private_jet.jpg', label: '' },
      { image: '/Image_library/getting_on_private_jet.jpg', label: '' },
      { image: '/Image_library/private_jet_entry.jpg', label: '' },
      { image: '/Image_library/private_jet_buffet.jpg', label: '' },
    ],
  },
  {
    name: 'Gourmet Moments',
    category: 'dining',
    examples: [
      { image: '/Image_library/meal_on_private_jet.jpg', label: '' },
      { image: '/Image_library/dinnertable_posh_meal.webp', label: '' },
      { image: '/Image_library/private_jet_champagne.jpg', label: '' },
      { image: '/Image_library/dubai_dinner.jpg', label: '' },
    ],
  },
  {
    name: 'Dubai Nights',
    category: 'dubai_night',
    examples: [
      { image: '/Image_library/dubai_dinner_night.png', label: '' },
      { image: '/Image_library/dubai_supercar.jpg', label: '' },
      { image: '/Image_library/dubai_supercar_day.jpg', label: '' },
      { image: '/Image_library/boujee_restaurant.jpg', label: '' },
    ],
  },
  {
    name: 'Luxury Lifestyle',
    category: 'lifestyle',
    examples: [
      { image: '/Image_library/dubai_penthouse.webp', label: '' },
      { image: '/Image_library/dubai_penthouse_louis_vuitton_bag.jpg', label: '' },
      { image: '/Image_library/bently_dior_bags.jpg', label: '' },
      { image: '/Image_library/louis_vuitton_bags_bently_car.jpg', label: '' },
    ],
  },
  {
    name: 'Water & Vessels',
    category: 'water',
    examples: [
      { image: '/Image_library/boat_cruise.jpg', label: '' },
      { image: '/Image_library/luxury_boat_drinking_champagne.jpg', label: '' },
      { image: '/Image_library/private_jet_car_bonnet.jpg', label: '' },
      { image: '/Image_library/white_pillars_hotel.jpg', label: '' },
    ],
  },
  {
    name: 'Adventure',
    category: 'adventure',
    examples: [
      { image: '/Image_library/sat_on_ddirt_buggy.webp', label: '' },
      { image: '', label: '' },
      { image: '', label: '' },
      { image: '', label: '' },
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
          carousel.scrollLeft += 2

          if (carousel.scrollLeft >= carousel.scrollWidth - carousel.offsetWidth - 10) {
            carousel.style.scrollBehavior = 'auto'
            carousel.scrollLeft = 0
            setTimeout(() => {
              carousel.style.scrollBehavior = 'smooth'
            }, 30)
          }
        }
      }, 30)
    }

    startAutoScroll()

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
      <h2 className="text-2xl md:text-4xl font-bold gradient-text text-center">Featured Pictures</h2>

      <div className="relative overflow-hidden">
        <div
          ref={carouselRef}
          className="flex gap-4 md:gap-8 overflow-x-auto scroll-smooth pb-4 px-2 md:px-4 touch-pan-x"
          style={{ scrollBehavior: 'smooth', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {CATEGORIES.map((category) => (
            <div key={category.name} className="flex-shrink-0 w-full md:w-1/3">
              <div className="relative group glow-card p-4 md:p-6 rounded-2xl border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:shadow-purple-600/60">
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  {category.examples.map((example, idx) => (
                    <div key={idx} className="relative group">
                      <div className="relative h-24 md:h-32 rounded-lg overflow-hidden bg-slate-800 border border-purple-600/20 group-hover:border-purple-600/60 transition-all">
                        {example.image ? (
                          <Image
                            src={example.image}
                            alt={example.label}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {CATEGORIES.slice(0, 3).map((category) => (
            <div key={`duplicate-${category.name}`} className="flex-shrink-0 w-full md:w-1/3">
              <div className="relative group glow-card p-4 md:p-6 rounded-2xl border border-purple-600/40 bg-slate-900/80 backdrop-blur-xl transition-all duration-300 hover:shadow-2xl hover:shadow-purple-600/60">
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  {category.examples.map((example, idx) => (
                    <div key={idx} className="relative group">
                      <div className="relative h-24 md:h-32 rounded-lg overflow-hidden bg-slate-800 border border-purple-600/20 group-hover:border-purple-600/60 transition-all">
                        {example.image ? (
                          <Image
                            src={example.image}
                            alt={example.label}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : null}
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
