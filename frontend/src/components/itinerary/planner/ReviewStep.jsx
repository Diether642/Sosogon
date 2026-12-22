import { INTERESTS, TRAVEL_PACES, BUDGETS, CUISINE_PREFERENCES, ACCOMMODATION_TYPES, TRANSPORT_PREFERENCES } from '../../../utils/constants'
import { FiCalendar, FiMapPin, FiSliders } from 'react-icons/fi'
import { roomLabel } from '../../../utils/selections'
import { CONTACT_FOR_RATES } from '../../../utils/accommodationOptions'
import { formatPeso } from '../../../utils/helpers'
import { daysLabel, longDate, clockTime, labelOf, STEPS } from './utils'
import { FieldError, ReviewSection, ReviewRow, Chip } from './ui'

export default function ReviewStep({ formData, facts, selectedTowns, preferred, limitReached, setStep }) {
  const {
    numDays, earlyDeparture, chosenStay, chosenRoom, chosenOption, roomProblem, problems,
  } = facts
  const firstProblemStep = problems.findIndex(Boolean)
  const ready = firstProblemStep === -1
  const travelerCount = Number(formData.travelers) || 1

  return (
    <div className="space-y-4">
      <ReviewSection title="Destinations" icon={FiMapPin} onEdit={() => setStep(0)}>
        {selectedTowns.length ? (
          <div className="flex flex-wrap gap-2">
            {selectedTowns.map((m) => <Chip key={m.id}>{m.name}</Chip>)}
          </div>
        ) : (
          <p className="text-sm text-gray-700">Anywhere in Sorsogon — SOSOGON chooses the municipalities with the best-known destinations for your interests.</p>
        )}
      </ReviewSection>

      <ReviewSection title="Trip details" icon={FiCalendar} onEdit={() => setStep(1)}>
        <dl className="divide-y divide-gray-100">
          <ReviewRow label="Arrival">{longDate(formData.start_date) || '—'}</ReviewRow>
          <ReviewRow label="Arrival time">{formData.arrival_time ? clockTime(formData.arrival_time) : 'Not set — Day 1 assumes about 10:00 AM'}</ReviewRow>
          <ReviewRow label="Departure">{longDate(formData.end_date) || '—'}</ReviewRow>
          <ReviewRow label="Departure time">
            {formData.departure_time ? clockTime(formData.departure_time) : "Not set — the last day runs through dinner"}
            {earlyDeparture && (
              <span className="block text-xs text-amber-700 mt-0.5">Early: Day {numDays} only has time to check out.</span>
            )}
          </ReviewRow>
          <ReviewRow label="Trip length">{numDays ? daysLabel(numDays) : '—'}</ReviewRow>
          <ReviewRow label="Travelers">{travelerCount} traveler{travelerCount > 1 ? 's' : ''}</ReviewRow>
        </dl>
      </ReviewSection>

      <ReviewSection title="Preferences" icon={FiSliders} onEdit={() => setStep(2)}>
        <dl className="divide-y divide-gray-100">
          <ReviewRow label="Interests">
            {formData.interests.length ? (
              <span className="flex flex-wrap gap-1.5">{formData.interests.map((i) => <Chip key={i}>{labelOf(INTERESTS, i)}</Chip>)}</span>
            ) : (
              <span className="text-gray-500">None picked — SOSOGON plans a balanced trip</span>
            )}
          </ReviewRow>
          <ReviewRow label="Must-see places">
            {preferred.length ? (
              <span className="flex flex-wrap gap-1.5">{preferred.map((d) => <Chip key={d.id}>{d.name}</Chip>)}</span>
            ) : (
              <span className="text-gray-500">None picked — we'll choose for you</span>
            )}
          </ReviewRow>
          <ReviewRow label="Travel pace">{labelOf(TRAVEL_PACES, formData.travel_pace)}</ReviewRow>
          <ReviewRow label="Budget">
            {labelOf(BUDGETS, formData.budget)}
            {BUDGETS.find((b) => b.value === formData.budget)?.range && (
              <span className="text-gray-500"> · {BUDGETS.find((b) => b.value === formData.budget).range}</span>
            )}
          </ReviewRow>
          <ReviewRow label="Food">{labelOf(CUISINE_PREFERENCES, formData.food_preference)}</ReviewRow>
          <ReviewRow label="Accommodation">
            {formData.accommodation_needed === null ? (
              <span className="text-red-600">Not answered yet</span>
            ) : !formData.accommodation_needed ? (
              "Not needed — no stay or room costs"
            ) : chosenStay ? (
              <span>
                {chosenStay.name}
                <span className="text-gray-500"> · {chosenStay.municipality?.name}</span>
                {chosenOption && !roomProblem && (
                  <span className="block text-gray-600">
                    {roomLabel(chosenRoom)} · {chosenOption.perNight ? `${formatPeso(chosenOption.perNight)} a night (indicative)` : CONTACT_FOR_RATES}
                  </span>
                )}
                {!chosenOption && <span className="block text-gray-500">Options suggested for your group</span>}
              </span>
            ) : (
              `Needed — we'll pick a stay near your destinations (${labelOf(ACCOMMODATION_TYPES, formData.accommodation_type)})`
            )}
          </ReviewRow>
          <ReviewRow label="Transportation">
            {labelOf(TRANSPORT_PREFERENCES, formData.transport_preference)}
            {formData.transport_preference === 'no_preference' && <span className="text-gray-500"> — let SOSOGON suggest practical options</span>}
          </ReviewRow>
          {formData.additional_preferences.trim() && (
            <ReviewRow label="Additional notes">
              <span className="whitespace-pre-line">{formData.additional_preferences.trim()}</span>
            </ReviewRow>
          )}
        </dl>
      </ReviewSection>

      {!ready && (
        <FieldError>
          {problems[firstProblemStep]}{' '}
          <button type="button" onClick={() => setStep(firstProblemStep)} className="font-semibold underline underline-offset-2">
            Fix it in {STEPS[firstProblemStep].title}
          </button>
        </FieldError>
      )}
      {limitReached && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          You've reached today's itinerary limit. It resets at midnight (PH time); your answers stay here until then.
        </p>
      )}
    </div>
  )
}
