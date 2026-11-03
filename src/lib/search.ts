import type { SearchQuery } from '../types'
import { isISODate, today } from './dates'

/*
 * Dates and guests travel in the address (?checkin=2026-11-14&checkout=2026-11-17&guests=2),
 * so a search survives a refresh and can be shared, and the property page picks it up.
 */

export const MAX_GUESTS = 6

export function readSearch(params: URLSearchParams): SearchQuery {
  const checkIn = params.get('checkin')
  const checkOut = params.get('checkout')
  const guests = Number(params.get('guests'))
  const valid = isISODate(checkIn) && isISODate(checkOut) && checkIn >= today() && checkOut > checkIn
  return {
    checkIn: valid ? checkIn! : undefined,
    checkOut: valid ? checkOut! : undefined,
    guests: Number.isInteger(guests) && guests >= 1 && guests <= MAX_GUESTS ? guests : 2,
  }
}

export function searchString(q: Partial<SearchQuery>) {
  const p = new URLSearchParams()
  if (q.checkIn && q.checkOut) {
    p.set('checkin', q.checkIn)
    p.set('checkout', q.checkOut)
  }
  if (q.guests) p.set('guests', String(q.guests))
  const s = p.toString()
  return s ? `?${s}` : ''
}
