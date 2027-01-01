'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import type { Photo } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

export type GalleryShot = { photo: Photo; caption: string }

/**
 * A strip of photos from every apartment. On a computer the section holds still while scrolling
 * down slides the strip sideways; on phones (or with reduced motion) it is a strip you swipe.
 */
export function ScrollGallery({ shots, heading }: { shots: GalleryShot[]; heading: React.ReactNode }) {
  const section = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance])

  useLayoutEffect(() => {
    const measure = () => setDistance(strip.current ? Math.max(0, strip.current.scrollWidth - window.innerWidth) : 0)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const frames = shots.map((s, i) => (
    <figure key={i} className={`shrink-0 ${i % 3 === 1 ? 'md:mt-14' : i % 3 === 2 ? 'md:-mt-6' : ''}`}>
      <div className={`overflow-hidden rounded-[28px] ${i % 2 ? 'h-[260px] w-[210px] md:h-[320px] md:w-[250px]' : 'h-[260px] w-[250px] md:h-[280px] md:w-[360px]'}`}>
        <PhotoFrame photo={s.photo} sizes="360px" />
      </div>
      <figcaption className="tag mt-3 text-muted">{s.caption}</figcaption>
    </figure>
  ))

  if (reduce) {
    return (
      <section className="py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">{heading}</div>
        <div className="no-scrollbar mt-10 flex gap-6 overflow-x-auto px-5 sm:px-8">{frames}</div>
      </section>
    )
  }

  return (
    <>
      {/* Phones: swipe */}
      <section className="py-24 md:hidden">
        <div className="px-5">{heading}</div>
        <div className="no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto px-5">{frames}</div>
      </section>
      {/* Computers: the strip slides as you scroll */}
      <section ref={section} className="relative hidden h-[240vh] md:block">
        <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
          <div className="mx-auto w-full max-w-[1320px] px-8">{heading}</div>
          <motion.div ref={strip} style={{ x }} className="mt-10 flex w-max items-start gap-8 pr-[10vw] pl-[max(2rem,calc((100vw-1320px)/2+2rem))]">
            {frames}
          </motion.div>
        </div>
      </section>
    </>
  )
}
