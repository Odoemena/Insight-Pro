import type { Metadata } from 'next'
import { StaysExplorer } from '../../../components/stays/StaysExplorer'
import { getStays } from '../../../server/public'
import { readSearch } from '../../../lib/search'

export const metadata: Metadata = {
  title: 'Apartments in the Jewellery Quarter',
  description: 'Compare our serviced apartments in Birmingham’s Jewellery Quarter. Check live availability and prices, and book direct with no booking fees.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function StaysPage({ searchParams }: Props) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') params.set(k, v)
  return <StaysExplorer stays={await getStays()} initial={readSearch(params)} />
}
