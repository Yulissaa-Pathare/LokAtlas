import { useEffect, useState } from 'react'
import { fetchPlaces } from './api/places'
import MapView from './components/MapView'
import PlaceCard from './components/PlaceCard'
import type { PlaceSummary } from './types/place'

export default function App() {
  const [places, setPlaces] = useState<PlaceSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // The place whose card is open, or null when no card is showing.
  const [selectedPlace, setSelectedPlace] = useState<PlaceSummary | null>(null)

  // Runs once, after the first render: ask the API for the places.
  useEffect(() => {
    fetchPlaces()
      .then((data) => setPlaces(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <main className="relative h-full w-full">
      <MapView places={places} onSelectPlace={setSelectedPlace} />

      {selectedPlace && (
        <PlaceCard place={selectedPlace} onClose={() => setSelectedPlace(null)} />
      )}

      {/* Status messages float above the map. z-[1000] puts them above Leaflet's layers. */}
      {isLoading && <StatusBanner>Loading places…</StatusBanner>}
      {error && (
        <StatusBanner tone="error">
          {error}. Is the backend running?
        </StatusBanner>
      )}
      {!isLoading && !error && places.length === 0 && (
        <StatusBanner>No places yet. Add rows to data/places.csv.</StatusBanner>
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
      className={`absolute left-1/2 top-4 z-[1000] -translate-x-1/2 rounded-lg px-4 py-2 text-sm shadow-md ${colours}`}
    >
      {children}
    </div>
  )
}
