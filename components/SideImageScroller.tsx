'use client'

import { useRef, useEffect } from 'react'
import Image from 'next/image'

interface SideScrollerProps {
  direction: 'down' | 'up'
  images?: 'left' | 'right'
}

const LEFT_IMAGES = [
  '/categories_slider_backup/Yachts/3.jpg',
  '/categories_slider_backup/Supercars/5.jpg',
  '/categories_slider_backup/Helicopters/7.jpg',
  '/categories_slider_backup/Penthouse_apartments/4.jpg',
  '/categories_slider_backup/Infinity_pools/6.jpg',
  '/categories_slider_backup/Yachts/8.jpg',
  '/categories_slider_backup/Supercars/2.jpg',
  '/categories_slider_backup/Helicopters/4.jpg',
  '/categories_slider_backup/Watches/5.jpg',
  '/categories_slider_backup/Suits/8.jpg',
]

const RIGHT_IMAGES = [
  '/categories_slider_backup/Luxury_car_interiors/4.jpg',
  '/categories_slider_backup/Drip_clothing/4.jpg',
  '/categories_slider_backup/Penthouse_apartments/8.jpg',
  '/categories_slider_backup/Watches/2.jpg',
  '/categories_slider_backup/Suits/6.jpg',
  '/categories_slider_backup/Yachts/11.jpg',
  '/categories_slider_backup/Supercars/8.jpg',
  '/categories_slider_backup/Helicopters/9.jpg',
  '/categories_slider_backup/Infinity_pools/2.jpg',
  '/categories_slider_backup/Luxury_car_interiors/7.jpg',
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
      className="hidden lg:flex h-full w-32 flex-col"
    >
      <div
        ref={scrollerRef}
        className="flex flex-col gap-4 overflow-hidden h-full"
      >
        {IMAGES.map((img, idx) => (
          <div
            key={idx}
            className="relative h-60 w-42 flex-shrink-0 rounded-2xl overflow-hidden border border-purple-600/30 hover:border-purple-600/60 transition-all"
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
            className="relative h-60 w-42 flex-shrink-0 rounded-2xl overflow-hidden border border-purple-600/30 hover:border-purple-600/60 transition-all"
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
