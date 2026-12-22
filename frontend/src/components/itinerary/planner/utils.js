import { differenceInCalendarDays, parseISO, format } from 'date-fns'
import { MdAutoAwesome, MdCarRental, MdDirectionsBus, MdDirectionsCar, MdTwoWheeler } from 'react-icons/md'
import { FiBookOpen, FiCalendar, FiCamera, FiClipboard, FiCoffee, FiCompass, FiMapPin, FiMoon, FiShoppingBag, FiSliders, FiSun, FiUmbrella } from 'react-icons/fi'

export const MAX_TRIP_DAYS = 30
export const MAX_TRAVELERS = 20
export const MAX_PREFERRED = 10
// The place picker loads this many places at a time ("Load more" for the rest), a moment after the
// towns or interests last changed.
export const PLACES_PER_PAGE = 100
export const PLACES_DEBOUNCE_MS = 300

export const placesById = (list) => Object.fromEntries(list.map((d) => [d.id, d]))

export const daysLabel = (n) => `${n} ${n === 1 ? 'day' : 'days'}`
export const townsLabel = (n) => `${n} ${n === 1 ? 'municipality' : 'municipalities'}`

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function computeNumDays(startDate, endDate) {
  if (!startDate || !endDate) return null
  const diff = differenceInCalendarDays(parseISO(endDate), parseISO(startDate)) + 1
  return diff > 0 ? diff : null
}

// "2026-11-02" → "Mon, Nov 2, 2026"; "14:30" → "2:30 PM"
export const longDate = (value) => (value ? format(parseISO(value), 'EEE, MMM d, yyyy') : '')
export const clockTime = (value) => (value ? format(parseISO(`2000-01-01T${value}`), 'h:mm a') : '')

export const labelOf = (list, value) => list.find((item) => item.value === value)?.label ?? value

export const TRANSPORT_ICONS = {
  private_car: MdDirectionsCar,
  motorcycle: MdTwoWheeler,
  rented_vehicle: MdCarRental,
  public_transport: MdDirectionsBus,
  no_preference: MdAutoAwesome,
}

export const INTEREST_ICONS = {
  nature: FiSun,
  beaches: FiUmbrella,
  culture: FiCamera,
  history: FiBookOpen,
  food: FiCoffee,
  adventure: FiCompass,
  shopping: FiShoppingBag,
  relaxation: FiMoon,
}

export const STEPS = [
  { key: 'destinations', title: 'Destinations', heading: 'Where in Sorsogon would you like to go?', description: "Pick the municipalities you'd like to visit, or leave it to SOSOGON to plan around Sorsogon's best-known destinations. Nearby municipalities can share a day.", icon: FiMapPin },
  { key: 'details', title: 'Trip Details', heading: 'When are you travelling, and with how many?', description: 'Your dates set the number of days; your arrival time shapes Day 1.', icon: FiCalendar },
  { key: 'preferences', title: 'Preferences', heading: 'What kind of trip would you enjoy?', description: 'Your interests, pace and budget guide which places, meals and stays we recommend.', icon: FiSliders },
  { key: 'review', title: 'Review', heading: 'Review your trip', description: "Check your choices before we build your itinerary. You can edit any section without starting over.", icon: FiClipboard },
]
export const REVIEW_STEP = STEPS.length - 1

// Shared look for every selectable option: a clear selected state, never colour alone (a check icon too).
export const optionClass = (selected) =>
  `relative border rounded-xl text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ${
    selected
      ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
      : 'border-gray-200 bg-white hover:border-primary-200 hover:bg-gray-50'
  }`
