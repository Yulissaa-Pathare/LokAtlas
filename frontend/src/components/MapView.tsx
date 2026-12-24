import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer } from 'react-leaflet'

// Leaflet uses [latitude, longitude] order.
// Approximate centre of Marine Drive. Check this on openstreetmap.org and adjust if needed.
const MARINE_DRIVE_CENTER: [number, number] = [18.944, 72.823]
const START_ZOOM = 15

export default function MapView() {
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
    </MapContainer>
  )
}
