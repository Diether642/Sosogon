import { stayOptions } from '../../../utils/roomTypes'
import { roomLabel } from '../../../utils/selections'
import { MAX_TRIP_DAYS, MAX_TRAVELERS, computeNumDays } from './utils'

function getStaySelection(formData, staysByTown) {
  const travelerTotal = Math.min(Math.max(Number(formData.travelers) || 1, 1), MAX_TRAVELERS)
  const stayLists = formData.municipality_ids.map((id) => staysByTown[id])
  const townStays = stayLists.filter(Array.isArray).flat()
  const chosenStay = formData.accommodation_needed ? townStays.find((s) => s.id === formData.accommodation_id) || null : null
  const chosenRoom = chosenStay?.rooms?.find((r) => r.id === formData.room_id) || null
  const chosenOption = chosenRoom ? stayOptions(chosenStay, travelerTotal).find((o) => o.option.id === chosenRoom.id) : null
  const roomProblem =
    chosenOption && !chosenOption.fits
      ? `${chosenStay.name}'s ${roomLabel(chosenRoom)} sleeps up to ${chosenOption.holds} of your ${travelerTotal} travelers. Choose another option.`
      : null
  return { travelerTotal, stayLists, townStays, chosenStay, chosenRoom, chosenOption, roomProblem }
}

function getDateProblem(formData, { numDays, tooManyDays, tooManyTowns, departureBeforeArrival }) {
  return (
    !formData.start_date || !formData.end_date
      ? 'Choose your arrival and departure dates.'
      : !numDays
        ? 'Your departure date must be on or after your arrival date.'
        : tooManyDays
          ? `Trips can be up to ${MAX_TRIP_DAYS} days; please shorten your date range.`
          : tooManyTowns
            ? 'Add more days or choose fewer municipalities.'
            : departureBeforeArrival
              ? 'For a one-day trip, your departure time must be after your arrival time.'
              : null
  )
}

// Everything derived from the answers: trip length, warnings, and what blocks each step.
export default function getTripFacts(formData, staysByTown) {
  const numDays = computeNumDays(formData.start_date, formData.end_date)
  const tooManyDays = numDays !== null && numDays > MAX_TRIP_DAYS
  const townCount = formData.municipality_ids.length
  // Travelling between municipalities takes most of a day, so each one needs a day of its own.
  // Two nearby municipalities can share a day, so up to two per day (the planner checks they're close).
  const tooManyTowns = numDays !== null && townCount > numDays * 2
  const sharedDays = numDays !== null && !tooManyTowns && townCount > numDays
  // What the Preferences step still needs, each shown under its own section after Continue.
  // Interests are optional: with none, SOSOGON plans a balanced trip.
  const preferenceProblems = {
    pace: formData.travel_pace ? null : 'Choose a travel pace.',
    budget: formData.budget ? null : 'Choose a budget.',
    food: formData.food_preference ? null : 'Choose a food preference, or No Preference.',
    stay: formData.accommodation_needed === null ? 'Tell us whether you need accommodation for this trip.' : null,
    transport: formData.transport_preference ? null : "Choose how you'll get around, or No Preference.",
  }
  const stay = getStaySelection(formData, staysByTown)
  const { roomProblem } = stay
  const departureBeforeArrival =
    numDays === 1 && formData.arrival_time && formData.departure_time && formData.departure_time <= formData.arrival_time
  // Leaving before 10 AM on the last day of a longer trip leaves that day almost empty, so the
  // form says so (a reminder, not an error).
  const earlyDeparture = numDays !== null && numDays > 1 && Boolean(formData.departure_time) && formData.departure_time.slice(0, 5) < '10:00'

  // What stops each step from being complete (null when it's fine).
  const problems = [
    // No municipality is fine: SOSOGON then chooses them from its featured towns.
    null,
    getDateProblem(formData, { numDays, tooManyDays, tooManyTowns, departureBeforeArrival }),
    Object.values(preferenceProblems).find(Boolean) || roomProblem || null,
  ]
  return {
    numDays, tooManyDays, townCount, tooManyTowns, sharedDays, preferenceProblems, ...stay,
    departureBeforeArrival, earlyDeparture, problems,
  }
}
