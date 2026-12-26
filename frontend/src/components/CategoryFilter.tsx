import type { Category } from '../types/place'

// The filter buttons, in the order they appear. `null` means "show everything".
const OPTIONS: { value: Category | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'sight', label: 'Sights' },
  { value: 'food', label: 'Food' },
  { value: 'souvenir', label: 'Souvenirs' },
  { value: 'culture', label: 'Culture' },
]

interface CategoryFilterProps {
  selected: Category | null
  onChange: (category: Category | null) => void
}

export default function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    // overflow-x-auto lets the row scroll sideways on a narrow phone instead of wrapping.
    <nav className="absolute inset-x-0 top-0 z-[1000] flex gap-2 overflow-x-auto p-3">
      {OPTIONS.map((option) => {
        const isActive = option.value === selected
        return (
          <button
            key={option.label}
            type="button"
            onClick={() => onChange(option.value)}
            // aria-pressed tells screen readers which button is switched on.
            aria-pressed={isActive}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold shadow-md ${
              isActive ? 'bg-gray-900 text-white' : 'bg-white text-gray-800'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </nav>
  )
}
