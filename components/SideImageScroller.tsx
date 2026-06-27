'use client'

import { useRef, useEffect } from 'react'
import Image from 'next/image'

interface SideScrollerProps {
  direction: 'down' | 'up'
  images?: 'left' | 'right'
}

const LEFT_IMAGES: string[] = [
  '/Image_library/black_lamborhini.jpg',
  '/Image_library/private_jet.jpg',
  '/Image_library/boujee_restaurant.jpg',
  '/Image_library/green_ferrari_dubai.jpg',
  '/Image_library/luxury_car_interior_louis_vuitton_bag.jpg',
  '/Image_library/dubai_supercar.jpg',
  '/Image_library/meal_on_private_jet.jpg',
  '/Image_library/louis_vuitton_bags_bently_car.jpg',
  '/Image_library/orange_lamborghini.jpg',
  '/Image_library/white_pillars_hotel.jpg',
]

const RIGHT_IMAGES: string[] = [
  '/Image_library/ferrari_dubai.jpg',
  '/Image_library/dubai_penthouse.webp',
  '/Image_library/black_lamborhini_house.jpg',
  '/Image_library/private_jet_buffet.jpg',
  '/Image_library/black_rolls_royce_dubai.jpg',
  '/Image_library/four_wheel_drive_gucci_top_shopping.jpg',
  '/Image_library/sat_in_supercar_orange.jpg',
  '/Image_library/ferrari_white_interior.jpg',
  '/Image_library/dinnertable_posh_meal.webp',
  '/Image_library/man_in_suit_red_ferrari.jpg',
]

export function SideImageScroller({ direction, images = 'left' }: SideScrollerProps) {
  const IMAGES = images === 'left' ? LEFT_IMAGES : RIGHT_IMAGES
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    let scrollInterval: NodeJS.Timeout
    let isScrolling = true

    const startAutoScroll = () => {
      scrollInterval = setInterval(() => {
        if (isScrolling && scroller) {
          if (direction === 'down') {
            scroller.scrollTop += 1
            if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - 10) {
              scroller.scrollTop = 0
            }
          } else {
            scroller.scrollTop -= 1
            if (scroller.scrollTop <= 0) {
              scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight
            }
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

    scroller.addEventListener('mouseenter', handleMouseEnter)
    scroller.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      clearInterval(scrollInterval)
      scroller.removeEventListener('mouseenter', handleMouseEnter)
      scroller.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [direction])

  return (
    <div
      ref={containerRef}
      className="hidden lg:flex h-full w-48 flex-col"
    >
      <div
        ref={scrollerRef}
        className="flex flex-col gap-4 overflow-hidden h-full"
      >
        {IMAGES.map((img, idx) => (
          <div
            key={idx}
            className="relative h-72 w-52 flex-shrink-0 rounded-2xl overflow-hidden border border-purple-600/30 hover:border-purple-600/60 transition-all"
            style={{
              backgroundImage: `url('${img}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ))}
        {/* Duplicate images for seamless loop */}
        {IMAGES.map((img, idx) => (
          <div
            key={`duplicate-${idx}`}
            className="relative h-72 w-52 flex-shrink-0 rounded-2xl overflow-hidden border border-purple-600/30 hover:border-purple-600/60 transition-all"
            style={{
              backgroundImage: `url('${img}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        ))}
      </div>
    </div>
  )
}
