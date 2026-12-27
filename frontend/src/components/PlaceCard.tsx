import { useEffect, useState } from 'react'
import { fetchPlace } from '../api/places'
import type { Category, PlaceSummary } from '../types/place'

// Friendly labels for the category values stored in the database.
const CATEGORY_LABELS: Record<Category, string> = {
  sight: 'Sight',
  food: 'Food',
  souvenir: 'Souvenir',
  culture: 'Culture',
}

interface PlaceCardProps {
  place: PlaceSummary
  onClose: () => void
  // Opens the full-screen reading view. Used for culture pins.
  onOpenStory: () => void
  // The Take Home checklist. Only souvenir pins show the button.
  isOnTakeHomeList: boolean
  onToggleTakeHome: () => void
}

// A card that slides up from the bottom when a pin is tapped.
// It shows the short info right away, and loads the full story only when asked.
export default function PlaceCard({
  place,
  onClose,
  onOpenStory,
  isOnTakeHomeList,
  onToggleTakeHome,
}: PlaceCardProps) {
  const [story, setStory] = useState<string | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isLoadingStory, setIsLoadingStory] = useState(false)
  const [storyError, setStoryError] = useState<string | null>(null)

  // When a different pin is tapped, the card shows a new place: reset the story state.
  useEffect(() => {
    setStory(null)
    setIsExpanded(false)
    setStoryError(null)
  }, [place.slug])

  async function handleReadMore() {
    setIsExpanded(true)
    setIsLoadingStory(true)
    setStoryError(null)
    try {
      const detail = await fetchPlace(place.slug)
      setStory(detail.story)
    } catch (err) {
      setStoryError((err as Error).message)
    } finally {
      setIsLoadingStory(false)
    }
  }

  return (
    <article className="absolute inset-x-0 bottom-0 z-[1000] mx-auto max-h-[70%] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {CATEGORY_LABELS[place.category]}
          </p>
          <h2 className="text-xl font-bold text-gray-900">{place.name}</h2>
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

      {place.photo_url && (
        <figure className="mt-3">
          <img
            src={place.photo_url}
            alt={place.name}
            className="h-40 w-full rounded-lg object-cover"
          />
          {place.photo_credit && (
            <figcaption className="mt-1 text-xs text-gray-500">
              Photo: {place.photo_credit}
            </figcaption>
          )}
        </figure>
      )}

      <p className="mt-3 text-gray-800">{place.blurb}</p>

      {place.best_time && (
        <p className="mt-2 text-sm text-gray-600">
          <span className="font-semibold">Best time:</span> {place.best_time}
        </p>
      )}

      {place.category === 'souvenir' && (
        <button
          type="button"
          onClick={onToggleTakeHome}
          aria-pressed={isOnTakeHomeList}
          className={`mt-4 w-full rounded-lg border px-4 py-2 font-semibold ${
            isOnTakeHomeList
              ? 'border-green-700 bg-green-50 text-green-800'
              : 'border-gray-900 bg-white text-gray-900 hover:bg-gray-100'
          }`}
        >
          {isOnTakeHomeList ? '✓ On your Take Home list (tap to remove)' : 'Add to Take Home list'}
        </button>
      )}

      {/* Culture pins have long stories, so they open in the reading view (StoryView)
          instead of expanding inside the card. */}
      {place.category === 'culture' && (
        <button
          type="button"
          onClick={onOpenStory}
          className="mt-4 w-full rounded-lg bg-gray-900 px-4 py-2 font-semibold text-white hover:bg-gray-700"
        >
          Read the story
        </button>
      )}

      {place.category !== 'culture' && !isExpanded && (
        <button
          type="button"
          onClick={handleReadMore}
          className="mt-4 w-full rounded-lg bg-gray-900 px-4 py-2 font-semibold text-white hover:bg-gray-700"
        >
          Read more
        </button>
      )}

      {isExpanded && (
        <div className="mt-4 border-t pt-4">
          {isLoadingStory && <p className="text-gray-500">Loading story…</p>}
          {storyError && <p className="text-red-600">{storyError}</p>}
          {!isLoadingStory && !storyError && (
            // whitespace-pre-line keeps the paragraph breaks from the CSV.
            <p className="whitespace-pre-line text-gray-800">
              {story ?? 'No story written for this place yet.'}
            </p>
          )}
        </div>
      )}

      {(place.source || place.last_verified) && (
        <p className="mt-4 text-xs text-gray-400">
          {place.source && <>Source: {place.source}. </>}
          {place.last_verified && <>Last checked {place.last_verified}.</>}
        </p>
      )}
    </article>
  )
}
