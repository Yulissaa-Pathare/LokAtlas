// Mirrors PlaceSummary in backend/app/schemas.py.
// Field names stay in snake_case so they match the API and the database.

export type Category = 'sight' | 'food' | 'souvenir' | 'culture'

export interface PlaceSummary {
  slug: string
  name: string
  category: Category
  latitude: number
  longitude: number
  blurb: string
  best_time: string | null
  photo_url: string | null
  photo_credit: string | null
  source: string | null
  last_verified: string | null // a date like "2026-12-25"; JSON has no date type
}

// Mirrors PlaceDetail: one place including its full story.
export interface PlaceDetail extends PlaceSummary {
  story: string | null
}
