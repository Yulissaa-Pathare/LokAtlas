import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import type { PlaceSummary } from '../types/place'

// Leaflet finds its pin images using a path guess that breaks once Vite bundles the app,
// so we hand it the image files directly. Without this, pins show as broken images.
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

// Leaflet uses [latitude, longitude] order.
// Approximate centre of Marine Drive. Check this on openstreetmap.org and adjust if needed.
const MARINE_DRIVE_CENTER: [number, number] = [18.944, 72.823]
const START_ZOOM = 15

interface MapViewProps {
  places: PlaceSummary[]
  onSelectPlace: (place: PlaceSummary) => void
}

export default function MapView({ places, onSelectPlace }: MapViewProps) {
  return (
    <MapContainer
      center={MARINE_DRIVE_CENTER}
      zoom={START_ZOOM}
      className="h-full w-full"
    >
      {/* OpenStreetMap's public tiles are for light use only.
          Choose a tile provider before sharing the app widely (see CLAUDE.md section 5). */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {places.map((place) => (
        // `key` lets React tell the pins apart when the list changes.
        <Marker
          key={place.slug}
          position={[place.latitude, place.longitude]}
          // Leaflet events are passed through `eventHandlers`. A tap counts as a click.
          eventHandlers={{ click: () => onSelectPlace(place) }}
        />
      ))}
    </MapContainer>
  )
}
