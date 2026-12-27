import { useEffect, useState } from 'react'
import { fetchPlaces } from '../api/places'
import type { TakeHomeItem } from '../hooks/useTakeHomeList'
import type { PlaceSummary } from '../types/place'

interface TakeHomePanelProps {
  items: TakeHomeItem[]
  onToggleDone: (slug: string) => void
  onRemove: (slug: string) => void
  // Closes the panel and opens this place's card on the map.
  onShowPlace: (place: PlaceSummary) => void
  onClose: () => void
}

// The "Take Home" checklist: souvenirs the visitor wants to buy, with a tick for each one bought.
// The browser remembers only slugs, so the panel asks the API for the souvenir places
// and matches them up to get names and blurbs.
export default function TakeHomePanel({
  items,
  onToggleDone,
  onRemove,
  onShowPlace,
  onClose,
}: TakeHomePanelProps) {
  const [souvenirs, setSouvenirs] = useState<PlaceSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // The empty array means: run once, when the panel opens.
  useEffect(() => {
    let ignore = false

    fetchPlaces('souvenir')
      .then((data) => {
        if (!ignore) setSouvenirs(data)
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setIsLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  // Pair each saved entry with its place. An entry whose place was deleted finds no match
  // and is dropped by the filter.
  const rows = items
    .map((item) => ({
      item,
      place: souvenirs.find((souvenir) => souvenir.slug === item.slug),
    }))
    .filter((row): row is { item: TakeHomeItem; place: PlaceSummary } => row.place !== undefined)

  const boughtCount = rows.filter((row) => row.item.done).length

  return (
    <section className="absolute inset-x-0 bottom-0 z-[1000] mx-auto max-h-[70%] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Take Home</h2>
          {rows.length > 0 && (
            <p className="text-sm text-gray-500">
              {boughtCount} of {rows.length} bought
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
        >
          ✕
        </button>
      </div>

      {items.length === 0 && (
        <p className="mt-4 text-gray-600">
          Your list is empty. Open a souvenir pin and tap "Add to Take Home list".
        </p>
      )}

      {items.length > 0 && isLoading && <p className="mt-4 text-gray-500">Loading your list…</p>}
      {items.length > 0 && error && (
        <p className="mt-4 text-red-600">{error}. Is the backend running?</p>
      )}
      {items.length > 0 && !isLoading && !error && rows.length === 0 && (
        <p className="mt-4 text-gray-600">The places on your list are no longer on the map.</p>
      )}

      <ul className="mt-4 divide-y">
        {rows.map(({ item, place }) => (
          <li key={item.slug} className="flex items-start gap-3 py-3">
            <input
              id={`take-home-${item.slug}`}
              type="checkbox"
              checked={item.done}
              onChange={() => onToggleDone(item.slug)}
              className="mt-1 h-5 w-5 shrink-0"
            />
            <div className="min-w-0 flex-1">
              {/* htmlFor links the label to the checkbox, so tapping the name ticks the box too. */}
              <label
                htmlFor={`take-home-${item.slug}`}
                className={`font-semibold ${item.done ? 'text-gray-400 line-through' : 'text-gray-900'}`}
              >
                {place.name}
              </label>
              <p className="text-sm text-gray-600">{place.blurb}</p>
              <div className="mt-1 flex gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => onShowPlace(place)}
                  className="font-semibold text-gray-900 underline"
                >
                  Show on map
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.slug)}
                  className="text-red-600 underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
