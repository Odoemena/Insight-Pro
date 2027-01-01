'use client'

import { useRef, useState, useTransition } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Star, Trash2 } from 'lucide-react'
import { amenities } from '../../content/amenities'
import { saveProperty, uploadPhotos, type PropertyInput } from '../../server/actions/properties'
import type { AmenityKey, ArrivalGuide, Photo, Policy, StayRecord } from '../../types'
import { ActionForm, Submit } from './ActionForm'
import { btn, Card, Field, Input, inputClass, NativeSelect, Textarea } from './ui'

type Props = {
  /** Missing when adding a new property */
  record?: StayRecord
  /** The rules from Settings, shown as the default for each override */
  defaults: Policy
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)

type Form = Omit<PropertyInput, 'policyOverride' | 'rating'> & {
  policyOverride: Record<keyof Policy, string>
  rating: { score: number | string; count: number | string; source: string }
}

function initial(record: StayRecord | undefined): Form {
  const o = record?.policyOverride ?? {}
  return {
    slug: record?.slug ?? '',
    name: record?.name ?? '',
    tagline: record?.tagline ?? '',
    area: record?.area ?? 'Jewellery Quarter, Birmingham',
    summary: record?.summary ?? '',
    description: record?.description ?? [''],
    highlights: record?.highlights ?? [],
    guests: record?.guests ?? 2,
    bedrooms: record?.bedrooms ?? 1,
    beds: record?.beds ?? 1,
    bathrooms: record?.bathrooms ?? 1,
    amenities: record?.amenities ?? ['wifi', 'kitchen', 'heating', 'linen', 'smoke-alarm'],
    perfectFor: record?.perfectFor ?? [],
    pricing: {
      nightly: record?.pricing.nightly ?? '',
      weekend: record?.pricing.weekend ?? '',
      cleaningFee: record?.pricing.cleaningFee ?? 0,
      minNights: record?.pricing.minNights ?? 2,
      seasons: record?.pricing.seasons ?? [],
    } as Form['pricing'],
    location: record?.location ?? { lat: 52.4895, lng: -1.9105 },
    rating: record?.rating ?? { score: 0, count: 0, source: 'Airbnb' },
    houseRules: record?.houseRules ?? ['No smoking anywhere in the apartment', 'No parties or events', 'Quiet hours from 10pm to 7am'],
    gallery: record?.gallery ?? [],
    coverIndex: Math.max(0, record ? record.gallery.findIndex((p) => p.src === record.cover.src) : 0),
    status: record?.status ?? 'hidden',
    arrivalGuide: record?.arrivalGuide ?? { address: '', doorCode: '', wifiName: '', wifiPassword: '', parking: '', directions: '', notes: '' },
    calendarImportUrl: record?.calendarSync?.importUrl ?? '',
    policyOverride: {
      checkInFrom: o.checkInFrom ?? '',
      checkOutBy: o.checkOutBy ?? '',
      depositShare: o.depositShare !== undefined ? String(Math.round(o.depositShare * 100)) : '',
      balanceDaysBefore: o.balanceDaysBefore !== undefined ? String(o.balanceDaysBefore) : '',
      freeCancellationDays: o.freeCancellationDays !== undefined ? String(o.freeCancellationDays) : '',
    },
  }
}

export function PropertyEditor({ record, defaults }: Props) {
  const [f, setF] = useState<Form>(() => initial(record))
  const [slugTouched, setSlugTouched] = useState(!!record)
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setF((p) => ({ ...p, [key]: value }))
  const setPricing = (patch: Partial<Form['pricing']>) => setF((p) => ({ ...p, pricing: { ...p.pricing, ...patch } }))
  const setPolicy = (key: keyof Policy, value: string) => setF((p) => ({ ...p, policyOverride: { ...p.policyOverride, [key]: value } }))
  const setGuide = (key: keyof ArrivalGuide, value: string) => setF((p) => ({ ...p, arrivalGuide: { ...p.arrivalGuide, [key]: value } }))

  const payload = JSON.stringify({
    ...f,
    policyOverride: { ...f.policyOverride, depositShare: f.policyOverride.depositShare === '' ? '' : Number(f.policyOverride.depositShare) / 100 },
  })

  const seasons = f.pricing.seasons ?? []
  const amenityKeys = Object.keys(amenities) as AmenityKey[]

  return (
    <ActionForm action={saveProperty} className="space-y-6 pb-24">
      <input type="hidden" name="data" value={payload} />
      <input type="hidden" name="original" value={record?.slug ?? ''} />

      <Card title="The basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Name"
            required
            value={f.name}
            onChange={(e) => {
              const name = e.target.value
              setF((p) => ({ ...p, name, slug: slugTouched ? p.slug : slugify(name) }))
            }}
            placeholder="e.g. The Mint"
          />
          <Input
            label="Web address"
            required
            value={f.slug}
            onChange={(e) => {
              setSlugTouched(true)
              set('slug', slugify(e.target.value))
            }}
            hint={`Shown as /stays/${f.slug || 'the-name'}. Old links stop working if you change it later.`}
          />
          <Input label="One-line tagline" value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="e.g. Bright two-bedroom with free parking" wrapClass="sm:col-span-2" />
          <Input label="Area" required value={f.area} onChange={(e) => set('area', e.target.value)} />
          <NativeSelect
            label="On the website"
            value={f.status}
            onChange={(e) => set('status', e.target.value as Form['status'])}
            options={[
              { value: 'live', label: 'Live: guests can see and book it' },
              { value: 'hidden', label: 'Hidden: only the admin sees it' },
            ]}
          />
          <Textarea label="Summary" value={f.summary} onChange={(e) => set('summary', e.target.value)} hint="One or two sentences, shown on the apartment cards." wrapClass="sm:col-span-2" />
        </div>
      </Card>

      <Card title="Size">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Input label="Sleeps" type="number" min={1} value={f.guests as number} onChange={(e) => set('guests', e.target.value as unknown as number)} />
          <Input label="Bedrooms" type="number" min={0} value={f.bedrooms as number} onChange={(e) => set('bedrooms', e.target.value as unknown as number)} />
          <Input label="Beds" type="number" min={1} value={f.beds as number} onChange={(e) => set('beds', e.target.value as unknown as number)} />
          <Input label="Bathrooms" type="number" min={0} step="0.5" value={f.bathrooms as number} onChange={(e) => set('bathrooms', e.target.value as unknown as number)} />
        </div>
      </Card>

      <Photos folder={f.slug || 'new'} gallery={f.gallery as Photo[]} coverIndex={f.coverIndex} onChange={(gallery, coverIndex) => setF((p) => ({ ...p, gallery, coverIndex }))} />

      <Card title="Prices">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Input label="Nightly (£)" hint="Sunday to Thursday" type="number" min={1} step="0.01" required value={f.pricing.nightly as number} onChange={(e) => setPricing({ nightly: e.target.value as unknown as number })} />
          <Input label="Weekend (£)" hint="Friday and Saturday; empty = nightly" type="number" min={0} step="0.01" value={(f.pricing.weekend ?? '') as number} onChange={(e) => setPricing({ weekend: e.target.value as unknown as number })} />
          <Input label="Cleaning fee (£)" hint="Once per stay" type="number" min={0} step="0.01" value={f.pricing.cleaningFee as number} onChange={(e) => setPricing({ cleaningFee: e.target.value as unknown as number })} />
          <Input label="Minimum nights" type="number" min={1} value={f.pricing.minNights as number} onChange={(e) => setPricing({ minNights: e.target.value as unknown as number })} />
        </div>

        <div className="mt-6">
          <p className="text-sm font-bold text-ink">Seasonal rates</p>
          <p className="text-sm text-muted">A different nightly price for set dates, such as Christmas or a big event. Where two overlap, the lower one in the list wins.</p>
          {seasons.length > 0 && (
            <div className="mt-3 space-y-2">
              {seasons.map((s, i) => (
                <div key={i} className="grid grid-cols-2 items-end gap-2 rounded-xl bg-surface p-3 sm:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto]">
                  <Input label="Name" value={s.label} onChange={(e) => setPricing({ seasons: seasons.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} wrapClass="col-span-2 sm:col-span-1" />
                  <Input label="From" type="date" value={s.from} onChange={(e) => setPricing({ seasons: seasons.map((x, j) => (j === i ? { ...x, from: e.target.value } : x)) })} />
                  <Input label="To (last night)" type="date" value={s.to} onChange={(e) => setPricing({ seasons: seasons.map((x, j) => (j === i ? { ...x, to: e.target.value } : x)) })} />
                  <Input label="Nightly (£)" type="number" min={0} step="0.01" value={s.nightly as number} onChange={(e) => setPricing({ seasons: seasons.map((x, j) => (j === i ? { ...x, nightly: e.target.value as unknown as number } : x)) })} />
                  <button type="button" onClick={() => setPricing({ seasons: seasons.filter((_, j) => j !== i) })} className={btn('danger')} aria-label="Remove seasonal rate">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <button type="button" onClick={() => setPricing({ seasons: [...seasons, { label: '', from: '', to: '', nightly: f.pricing.nightly }] })} className={`${btn('outline', 'sm')} mt-3`}>
            <Plus className="h-4 w-4" /> Add a seasonal rate
          </button>
        </div>
      </Card>

      <Card title="Description">
        <div className="space-y-4">
          <Textarea
            label="About the apartment"
            rows={8}
            value={(f.description as string[]).join('\n\n')}
            onChange={(e) => set('description', e.target.value.split(/\n\s*\n/))}
            hint="Leave an empty line between paragraphs."
          />
          <div>
            <p className="mb-2 text-sm font-bold text-ink">Highlights</p>
            <div className="space-y-2">
              {(f.highlights as { title: string; body: string }[]).map((h, i) => (
                <div key={i} className="grid items-end gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <Input label="Title" value={h.title} onChange={(e) => set('highlights', f.highlights.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="e.g. Parking on site" />
                  <Input label="Detail" value={h.body} onChange={(e) => set('highlights', f.highlights.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} />
                  <button type="button" onClick={() => set('highlights', f.highlights.filter((_, j) => j !== i))} className={btn('danger')} aria-label="Remove highlight">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            {f.highlights.length < 6 && (
              <button type="button" onClick={() => set('highlights', [...f.highlights, { title: '', body: '' }])} className={`${btn('outline', 'sm')} mt-2`}>
                <Plus className="h-4 w-4" /> Add a highlight
              </button>
            )}
          </div>
          <Input
            label="Great for"
            value={(f.perfectFor as string[]).join(', ')}
            onChange={(e) => set('perfectFor', e.target.value.split(',').map((s) => s.trimStart()))}
            hint="Separate with commas, e.g. Couples, Business stays, Long stays"
          />
          <Textarea label="House rules" rows={4} value={(f.houseRules as string[]).join('\n')} onChange={(e) => set('houseRules', e.target.value.split('\n'))} hint="One rule per line." />
        </div>
      </Card>

      <Card title={`Amenities · ${f.amenities.length} chosen`}>
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {amenityKeys.map((key) => {
            const A = amenities[key]
            const on = (f.amenities as string[]).includes(key)
            return (
              <label key={key} className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={on} onChange={() => set('amenities', on ? f.amenities.filter((k) => k !== key) : [...f.amenities, key])} className="h-4 w-4 accent-ink" />
                <A.icon className="h-4 w-4 text-muted" /> <span className="text-ink">{A.label}</span>
              </label>
            )
          })}
        </div>
      </Card>

      <Card title="Booking rules for this property">
        <p className="mb-4 text-sm text-text">Leave a box empty to use the rule from Settings (shown in grey). Fill it in to override it for this property only.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Input label="Check-in from" value={f.policyOverride.checkInFrom} onChange={(e) => setPolicy('checkInFrom', e.target.value)} placeholder={defaults.checkInFrom} />
          <Input label="Check-out by" value={f.policyOverride.checkOutBy} onChange={(e) => setPolicy('checkOutBy', e.target.value)} placeholder={defaults.checkOutBy} />
          <Input label="Deposit (%)" type="number" min={0} max={100} value={f.policyOverride.depositShare} onChange={(e) => setPolicy('depositShare', e.target.value)} placeholder={String(Math.round(defaults.depositShare * 100))} />
          <Input label="Balance due (days before)" type="number" min={0} value={f.policyOverride.balanceDaysBefore} onChange={(e) => setPolicy('balanceDaysBefore', e.target.value)} placeholder={String(defaults.balanceDaysBefore)} />
          <Input label="Free cancellation (days)" type="number" min={0} value={f.policyOverride.freeCancellationDays} onChange={(e) => setPolicy('freeCancellationDays', e.target.value)} placeholder={String(defaults.freeCancellationDays)} />
        </div>
      </Card>

      <Card title="Arrival guide (private)">
        <p className="mb-4 text-sm text-text">
          Emailed to each guest automatically about 3 days before check-in, once their booking is paid in full. Never shown on the website. The guide is only sent when the
          address and door code are filled in.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Full address" value={f.arrivalGuide.address} onChange={(e) => setGuide('address', e.target.value)} placeholder="Flat 4, 12 Example Street, Birmingham B18 6AA" wrapClass="sm:col-span-2" />
          <Input label="Door code or key box" value={f.arrivalGuide.doorCode} onChange={(e) => setGuide('doorCode', e.target.value)} placeholder="Key box by the front door, code 1234" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Wi-Fi name" value={f.arrivalGuide.wifiName} onChange={(e) => setGuide('wifiName', e.target.value)} />
            <Input label="Wi-Fi password" value={f.arrivalGuide.wifiPassword} onChange={(e) => setGuide('wifiPassword', e.target.value)} />
          </div>
          <Textarea label="Parking" rows={2} value={f.arrivalGuide.parking} onChange={(e) => setGuide('parking', e.target.value)} placeholder="Free on-street parking outside for up to 24 hours." />
          <Textarea label="Getting there" rows={2} value={f.arrivalGuide.directions} onChange={(e) => setGuide('directions', e.target.value)} placeholder="5 minutes’ walk from Jewellery Quarter station…" />
          <Textarea label="Anything else" rows={2} value={f.arrivalGuide.notes} onChange={(e) => setGuide('notes', e.target.value)} placeholder="Bins, heating, check-out steps…" wrapClass="sm:col-span-2" />
        </div>
      </Card>

      <Card title="Airbnb calendar">
        <p className="mb-4 text-sm text-text">
          Paste the apartment’s calendar link from Airbnb (on Airbnb: Listing › Availability › Connect calendars › Export calendar). Dates booked on Airbnb then close on this
          website. The other half, sending this website’s bookings to Airbnb, is shown under the editor.
        </p>
        <Input
          label="Airbnb export calendar link"
          type="url"
          value={f.calendarImportUrl}
          onChange={(e) => set('calendarImportUrl', e.target.value)}
          placeholder="https://www.airbnb.co.uk/calendar/ical/12345678.ics?s=…"
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Map position">
          <p className="mb-4 text-sm text-text">
            Roughly where it is: guests get the exact address after booking. To find it, right-click the spot in Google Maps and copy the two numbers.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Latitude" type="number" step="any" value={f.location.lat as number} onChange={(e) => set('location', { ...f.location, lat: e.target.value as unknown as number })} />
            <Input label="Longitude" type="number" step="any" value={f.location.lng as number} onChange={(e) => set('location', { ...f.location, lng: e.target.value as unknown as number })} />
          </div>
        </Card>
        <Card title="Rating from other sites">
          <p className="mb-4 text-sm text-text">Shown on the website as the apartment’s star rating. Set reviews to 0 to hide it.</p>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Score (0–5)" type="number" min={0} max={5} step="0.01" value={f.rating.score as number} onChange={(e) => set('rating', { ...f.rating, score: e.target.value as unknown as number })} />
            <Input label="Reviews" type="number" min={0} value={f.rating.count as number} onChange={(e) => set('rating', { ...f.rating, count: e.target.value as unknown as number })} />
            <Input label="From" value={f.rating.source} onChange={(e) => set('rating', { ...f.rating, source: e.target.value })} />
          </div>
        </Card>
      </div>

      {/* Save bar, always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <p className="truncate text-sm text-text">
            {record ? `Editing ${record.name}` : 'New property'} · {f.status === 'live' ? 'Live on the website after saving' : 'Hidden until you set it live'}
          </p>
          <Submit>{record ? 'Save changes' : 'Add property'}</Submit>
        </div>
      </div>
    </ActionForm>
  )
}

/** The photo gallery: upload, reorder, describe and choose the cover */
function Photos({ folder, gallery, coverIndex, onChange }: { folder: string; gallery: Photo[]; coverIndex: number; onChange: (g: Photo[], cover: number) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, startUpload] = useTransition()
  const [error, setError] = useState('')
  const [url, setUrl] = useState('')
  const cover = gallery[coverIndex]

  const update = (next: Photo[], coverSrc = cover?.src) => onChange(next, Math.max(0, next.findIndex((p) => p.src === coverSrc)))
  const move = (i: number, step: number) => {
    const j = i + step
    if (j < 0 || j >= gallery.length) return
    const next = [...gallery]
    ;[next[i], next[j]] = [next[j], next[i]]
    update(next)
  }

  const upload = (files: FileList | null) => {
    if (!files?.length) return
    setError('')
    const chosen = Array.from(files)
    startUpload(async () => {
      // One photo per request, shrunk first: servers cap the size of a single upload (Vercel: 4.5 MB)
      const added: Photo[] = []
      for (const file of chosen) {
        const fd = new FormData()
        fd.set('folder', folder)
        fd.append('files', await shrinkPhoto(file))
        const res = await uploadPhotos(fd).catch(() => ({ photos: [] as Photo[], error: `${file.name} could not be uploaded. Please try a smaller copy.` }))
        added.push(...res.photos)
        if (res.error) {
          setError(res.error)
          break
        }
      }
      if (added.length) update([...gallery, ...added])
      if (input.current) input.current.value = ''
    })
  }

  return (
    <Card
      title={`Photos · ${gallery.length}`}
      actions={
        <>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          <button type="button" onClick={() => input.current?.click()} disabled={uploading} className={btn('primary', 'sm')}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Upload photos
          </button>
        </>
      }
    >
      <p className="mb-4 text-sm text-text">The first five fill the photo grid on the apartment page. The cover shows on the apartment cards. Describe each photo for people using screen readers.</p>
      {error && <p className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-danger">{error}</p>}
      {gallery.length === 0 ? (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong py-12 text-muted hover:border-ink hover:text-ink"
        >
          <ImagePlus className="h-8 w-8" /> Add the first photos
        </button>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {gallery.map((p, i) => (
            <li key={`${p.src}-${i}`} className={`overflow-hidden rounded-xl border ${i === coverIndex ? 'border-ink ring-2 ring-coral' : 'border-line'}`}>
              <div className="relative aspect-[4/3] bg-surface">
                <img src={p.src} srcSet={p.srcSet} sizes="300px" alt="" className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute top-2 left-2 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ink">{i + 1}</span>
                {i === coverIndex && <span className="absolute top-2 right-2 rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-ink">Cover</span>}
              </div>
              <div className="space-y-2 p-2.5">
                <input
                  value={p.alt}
                  onChange={(e) => update(gallery.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  placeholder="Describe the photo"
                  aria-label={`Description for photo ${i + 1}`}
                  className={`${inputClass} h-9 text-sm`}
                />
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={btn('ghost', 'sm')} aria-label="Move earlier">
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === gallery.length - 1} className={btn('ghost', 'sm')} aria-label="Move later">
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => onChange(gallery, i)} disabled={i === coverIndex} className={`${btn('ghost', 'sm')} flex-1`}>
                    <Star className="h-4 w-4" /> Cover
                  </button>
                  <button type="button" onClick={() => update(gallery.filter((_, j) => j !== i), i === coverIndex ? undefined : cover?.src)} className={btn('ghost', 'sm')} aria-label="Remove photo">
                    <Trash2 className="h-4 w-4 text-danger" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4">
        <Field label="Or add a photo by its web address" className="min-w-64 flex-1">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… or /stays/…" className={inputClass} />
        </Field>
        <button
          type="button"
          onClick={() => {
            if (!/^(https:\/\/|\/)/.test(url.trim())) return setError('Photo addresses start with https:// or /')
            setError('')
            update([...gallery, { src: url.trim(), alt: '' }])
            setUrl('')
          }}
          className={btn('outline')}
        >
          Add
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">Photos are resized for the web as they upload (up to 2400px wide), so you can upload straight from a phone or camera.</p>
    </Card>
  )
}

/**
 * Makes a photo web-sized in the browser before it is sent: at most 2400px on the long side, as
 * WebP. A 6 MB phone photo usually becomes well under 1 MB, with no visible loss on the site.
 * GIFs, and anything the browser cannot read, are sent as they are.
 */
async function shrinkPhoto(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.85))
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' })
  } catch {
    return file
  }
}
