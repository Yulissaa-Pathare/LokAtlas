import { useEffect, useState } from 'react'
import { fetchPlace } from '../api/places'
import type { PlaceSummary } from '../types/place'

interface StoryViewProps {
  place: PlaceSummary
  onClose: () => void
}

// A full-screen reading page for culture pins.
// The card is good for a glance; a long story reads better with the map out of the way.
export default function StoryView({ place, onClose }: StoryViewProps) {
  const [story, setStory] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the story when the view opens. The list endpoint leaves `story` out,
  // so we ask GET /api/places/{slug} for it.
  useEffect(() => {
    // Same trick as in App.tsx: if the view closes before the response arrives, ignore it.
    let ignore = false
    setIsLoading(true)
    setError(null)

    fetchPlace(place.slug)
      .then((detail) => {
        if (!ignore) setStory(detail.story)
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
  }, [place.slug])

  return (
    // inset-0 covers the whole screen. z-[1100] sits above the card and filter bar (z-[1000]).
    <article className="absolute inset-0 z-[1100] overflow-y-auto bg-amber-50">
      {/* sticky keeps the back button in reach while the story scrolls underneath. */}
      <header className="sticky top-0 border-b border-amber-200 bg-amber-50/95 px-4 py-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-amber-100"
        >
          ← Back to map
        </button>
      </header>

      {/* max-w-prose keeps lines short enough to read comfortably on a wide screen. */}
      <div className="mx-auto max-w-prose px-5 pb-16 pt-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
          Culture
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-gray-900">{place.name}</h1>
        <p className="mt-3 text-lg text-gray-600">{place.blurb}</p>

        {place.photo_url && (
          <figure className="mt-5">
            <img
              src={place.photo_url}
              alt={place.name}
              className="w-full rounded-lg object-cover"
            />
            {place.photo_credit && (
              <figcaption className="mt-1 text-xs text-gray-500">
                Photo: {place.photo_credit}
              </figcaption>
            )}
          </figure>
        )}

        <div className="mt-6">
          {isLoading && <p className="text-gray-500">Loading story…</p>}
          {error && <p className="text-red-600">{error}</p>}
          {!isLoading && !error && !story && (
            <p className="text-gray-500">No story written for this place yet.</p>
          )}
          {!isLoading && !error && story && (
            // whitespace-pre-line keeps the paragraph breaks from the CSV.
            <p className="whitespace-pre-line font-serif text-lg leading-relaxed text-gray-800">
              {story}
            </p>
          )}
        </div>

        {place.best_time && (
          <p className="mt-6 text-sm text-gray-600">
            <span className="font-semibold">Best time:</span> {place.best_time}
          </p>
        )}

        {(place.source || place.last_verified) && (
          <p className="mt-6 border-t border-amber-200 pt-4 text-xs text-gray-500">
            {place.source && <>Source: {place.source}. </>}
            {place.last_verified && <>Last checked {place.last_verified}.</>}
          </p>
        )}
      </div>
    </article>
  )
}
