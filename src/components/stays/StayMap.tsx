'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useRouter } from 'next/navigation'
import { formatMoney, fromPrice } from '../../lib/booking'
import type { Stay } from '../../types'

export type StayMapProps = {
  stays: Stay[]
  /** One apartment: shows its approximate area instead of price pins */
  single?: boolean
  activeSlug?: string | null
  /** Appended to pin links so searches carry over */
  search?: string
  className?: string
}

const pin = (stay: Stay, active: boolean) =>
  L.divIcon({
    className: '',
    iconSize: [0, 0],
    html: `<span style="transform:translate(-50%,-50%)" class="absolute left-0 top-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold shadow-lg transition-colors ${
      active ? 'bg-coral text-white scale-110 ring-2 ring-white' : 'bg-ink text-white'
    }">${formatMoney(fromPrice(stay))}</span>`,
  })

/** OpenStreetMap, tinted to the brand (see .stay-map in index.css) */
export default function StayMap({ stays, single = false, activeSlug, search = '', className = '' }: StayMapProps) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const markers = useRef(new Map<string, L.Marker>())
  const router = useRouter()

  useEffect(() => {
    if (!el.current) return
    const m = L.map(el.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m)
    map.current = m

    if (single) {
      const s = stays[0]
      m.setView([s.location.lat, s.location.lng], 15)
      L.circle([s.location.lat, s.location.lng], { radius: 300, color: '#8e6428', weight: 1.5, fillColor: '#d2a15f', fillOpacity: 0.25 }).addTo(m)
      L.marker([s.location.lat, s.location.lng], {
        icon: L.divIcon({
          className: '',
          iconSize: [0, 0],
          html: '<span style="transform:translate(-50%,-50%)" class="absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full bg-ink shadow-xl ring-4 ring-white"><span class="h-3 w-3 rounded-full bg-coral"></span></span>',
        }),
        keyboard: false,
        interactive: false,
      }).addTo(m)
    } else {
      for (const s of stays) {
        const marker = L.marker([s.location.lat, s.location.lng], { icon: pin(s, false), title: s.name, riseOnHover: true }).addTo(m)
        marker.on('click', () => router.push(`/stays/${s.slug}${search}`))
        markers.current.set(s.slug, marker)
      }
      const bounds = L.latLngBounds(stays.map((s) => [s.location.lat, s.location.lng] as [number, number]))
      if (stays.length) m.fitBounds(bounds.pad(0.6), { maxZoom: 16 })
      else m.setView([52.4885, -1.91], 15)
    }

    return () => {
      m.remove()
      map.current = null
      markers.current.clear()
    }
    // Rebuild only when the set of apartments changes
  }, [stays.map((s) => s.slug).join(), single, search])

  useEffect(() => {
    for (const s of stays) {
      const marker = markers.current.get(s.slug)
      if (!marker) continue
      marker.setIcon(pin(s, s.slug === activeSlug))
      marker.setZIndexOffset(s.slug === activeSlug ? 1000 : 0)
    }
  }, [activeSlug, stays])

  return <div ref={el} className={`stay-map relative z-0 h-full w-full overflow-hidden bg-surface ${className}`} aria-label="Map of the apartments" role="region" />
}
