import type { PlaceSummary } from '../types/place'

// Where the backend runs. Can be overridden with VITE_API_URL in frontend/.env.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export async function fetchPlaces(): Promise<PlaceSummary[]> {
  const response = await fetch(`${API_URL}/api/places`)
  // fetch only throws for network failures, not for 404 or 500, so check the status ourselves.
  if (!response.ok) {
    throw new Error(`Could not load places (HTTP ${response.status})`)
  }
  return response.json()
}
