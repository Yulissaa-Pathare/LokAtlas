import { useEffect, useState } from 'react'

// One entry on the "Take Home" checklist.
// We save only the slug and the tick. Names and blurbs always come fresh from the API,
// so the list can never show out-of-date place data.
export interface TakeHomeItem {
  slug: string
  done: boolean // true once the souvenir has been bought
}

// The name our list is saved under in the browser's localStorage.
const STORAGE_KEY = 'lokatlas.takeHome'

// Reads the saved list. Returns an empty list if nothing is saved or the saved text is broken.
function loadItems(): TakeHomeItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Keep only entries with the shape we expect, in case the saved data was edited by hand.
    return parsed.filter(
      (item): item is TakeHomeItem =>
        typeof item?.slug === 'string' && typeof item?.done === 'boolean',
    )
  } catch {
    // localStorage can be switched off (some private modes), and JSON.parse throws on bad text.
    return []
  }
}

// A custom hook: a function that bundles state with the logic that goes with it.
// It keeps the checklist in React state and copies every change into localStorage,
// so the list is still there after the page is closed and reopened.
export function useTakeHomeList() {
  // Passing the function itself (not loadItems()) makes React call it only on the first render.
  const [items, setItems] = useState<TakeHomeItem[]>(loadItems)

  // Runs after every change to `items`.
  useEffect(() => {
    try {
      // localStorage stores only text, so the list is turned into a JSON string.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Saving failed (storage full or switched off). The list still works until the page closes.
    }
  }, [items])

  function addItem(slug: string) {
    setItems((current) =>
      current.some((item) => item.slug === slug)
        ? current // already on the list
        : [...current, { slug, done: false }],
    )
  }

  function removeItem(slug: string) {
    setItems((current) => current.filter((item) => item.slug !== slug))
  }

  function toggleDone(slug: string) {
    setItems((current) =>
      current.map((item) => (item.slug === slug ? { ...item, done: !item.done } : item)),
    )
  }

  return { items, addItem, removeItem, toggleDone }
}
