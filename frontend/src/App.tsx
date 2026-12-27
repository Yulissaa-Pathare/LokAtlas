import { useEffect, useState } from 'react'
import { fetchPlaces } from './api/places'
import CategoryFilter from './components/CategoryFilter'
import MapView from './components/MapView'
import PlaceCard from './components/PlaceCard'
import StoryView from './components/StoryView'
import TakeHomePanel from './components/TakeHomePanel'
import { useTakeHomeList } from './hooks/useTakeHomeList'
import type { Category, PlaceSummary } from './types/place'

export default function App() {
  const [places, setPlaces] = useState<PlaceSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // The place whose card is open, or null when no card is showing.
  const [selectedPlace, setSelectedPlace] = useState<PlaceSummary | null>(null)
  // True while the full-screen story of the selected (culture) place is open.
  const [isStoryOpen, setIsStoryOpen] = useState(false)
  // The souvenir checklist lives here so the card and the panel share one copy of it.
  const takeHome = useTakeHomeList()
  const [isTakeHomeOpen, setIsTakeHomeOpen] = useState(false)
  // The chosen filter, or null for "All".
  const [category, setCategory] = useState<Category | null>(null)

  // Runs after the first render, and again every time `category` changes.
  useEffect(() => {
    // If the user taps another filter before this request finishes, the cleanup below
    // sets `ignore`, so a slow old response can't overwrite the newer one.
    let ignore = false
    setIsLoading(true)
    setError(null)

    fetchPlaces(category)
      .then((data) => {
        if (!ignore) setPlaces(data)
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
  }, [category])

  function handleCategoryChange(newCategory: Category | null) {
    setCategory(newCategory)
    setSelectedPlace(null) // close the card; its pin may disappear with the new filter
    setIsStoryOpen(false)
  }

  // Only one bottom sheet shows at a time: opening a card closes the checklist, and the reverse.
  function handleSelectPlace(place: PlaceSummary) {
    setIsTakeHomeOpen(false)
    setSelectedPlace(place)
  }

  function handleOpenTakeHome() {
    setSelectedPlace(null)
    setIsTakeHomeOpen(true)
  }

  function handleToggleTakeHome(slug: string) {
    if (takeHome.items.some((item) => item.slug === slug)) {
      takeHome.removeItem(slug)
    } else {
      takeHome.addItem(slug)
    }
  }

  return (
    <main className="relative h-full w-full">
      <MapView places={places} onSelectPlace={handleSelectPlace} />

      <CategoryFilter selected={category} onChange={handleCategoryChange} />

      {selectedPlace && (
        <PlaceCard
          place={selectedPlace}
          onClose={() => setSelectedPlace(null)}
          onOpenStory={() => setIsStoryOpen(true)}
          isOnTakeHomeList={takeHome.items.some((item) => item.slug === selectedPlace.slug)}
          onToggleTakeHome={() => handleToggleTakeHome(selectedPlace.slug)}
        />
      )}

      {/* Opens the checklist. Hidden while a card or the checklist itself is showing. */}
      {!selectedPlace && !isTakeHomeOpen && (
        <button
          type="button"
          onClick={handleOpenTakeHome}
          className="absolute bottom-6 left-3 z-[1000] rounded-full bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-md"
        >
          Take Home ({takeHome.items.length})
        </button>
      )}

      {isTakeHomeOpen && (
        <TakeHomePanel
          items={takeHome.items}
          onToggleDone={takeHome.toggleDone}
          onRemove={takeHome.removeItem}
          onShowPlace={handleSelectPlace}
          onClose={() => setIsTakeHomeOpen(false)}
        />
      )}

      {/* Closing the story goes back to the card, because selectedPlace is still set. */}
      {selectedPlace && isStoryOpen && (
        <StoryView place={selectedPlace} onClose={() => setIsStoryOpen(false)} />
      )}

      {/* Status messages float below the filter bar. z-[1000] puts them above Leaflet's layers. */}
      {isLoading && <StatusBanner>Loading places…</StatusBanner>}
      {error && (
        <StatusBanner tone="error">
          {error}. Is the backend running?
        </StatusBanner>
      )}
      {!isLoading && !error && places.length === 0 && (
        <StatusBanner>
          {category
            ? 'No places in this category yet.'
            : 'No places yet. Add rows to data/places.csv.'}
        </StatusBanner>
      )}
    </main>
  )
}

function StatusBanner({
  children,
  tone = 'info',
}: {
  children: React.ReactNode
  tone?: 'info' | 'error'
}) {
  const colours =
    tone === 'error' ? 'bg-red-600 text-white' : 'bg-white text-gray-800'
  return (
    <div
      className={`absolute left-1/2 top-16 z-[1000] -translate-x-1/2 rounded-lg px-4 py-2 text-sm shadow-md ${colours}`}
    >
      {children}
    </div>
  )
}
