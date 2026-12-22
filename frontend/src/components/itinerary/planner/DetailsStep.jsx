import { FiCalendar, FiClock, FiFlag, FiMinus, FiPlus, FiUsers } from 'react-icons/fi'
import { MAX_TRIP_DAYS, MAX_TRAVELERS, daysLabel, townsLabel, todayISO, longDate, clockTime } from './utils'
import { SectionLabel, FieldError } from './ui'

export default function DetailsStep({ formData, set, facts, attempted, setStep }) {
  const { numDays, tooManyDays, townCount, tooManyTowns, sharedDays, departureBeforeArrival, earlyDeparture, problems } = facts
  const travelerCount = Number(formData.travelers) || 1
  const setTravelers = (value) => set({ travelers: value === '' ? '' : Math.min(Math.max(Number(value) || 1, 1), MAX_TRAVELERS) })

  // Which date box the dates problem is about, once Continue has been pressed on that step.
  const startDateInvalid = Boolean(attempted[1] && !formData.start_date)
  const endDateInvalid = Boolean(attempted[1] && formData.start_date && (!formData.end_date || !numDays || tooManyDays))

  return (
    <div className="space-y-7">
      <div>
        <SectionLabel icon={FiCalendar}>Travel dates</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-200 bg-white p-3.5">
            <label htmlFor="start_date" className="block text-xs font-semibold text-gray-600 mb-1.5">Arrival date</label>
            <input
              id="start_date"
              aria-invalid={startDateInvalid || undefined}
              type="date"
              className="input-field"
              min={todayISO()}
              value={formData.start_date}
              onChange={(e) =>
                set({
                  start_date: e.target.value,
                  end_date: formData.end_date && formData.end_date < e.target.value ? '' : formData.end_date,
                })
              }
              required
            />
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-3.5">
            <label htmlFor="end_date" className="block text-xs font-semibold text-gray-600 mb-1.5">Departure date</label>
            <input
              id="end_date"
              aria-invalid={endDateInvalid || undefined}
              type="date"
              className="input-field"
              min={formData.start_date || todayISO()}
              value={formData.end_date}
              onChange={(e) => set({ end_date: e.target.value })}
              required
            />
          </div>
        </div>

        {numDays !== null && (
          <div
            className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 ${
              tooManyDays ? 'bg-red-50 text-red-700' : 'bg-secondary-50 text-secondary-800'
            }`}
            aria-live="polite"
          >
            <span className="text-lg font-heading font-bold">{daysLabel(numDays)}</span>
            {!tooManyDays && (
              <span className="text-sm">
                {numDays > 1 ? `${numDays - 1} night${numDays > 2 ? 's' : ''} · ` : 'A day trip · '}
                {longDate(formData.start_date)} – {longDate(formData.end_date)}
              </span>
            )}
            {tooManyDays && <span className="text-sm">Trips can be up to {MAX_TRIP_DAYS} days; please shorten your date range.</span>}
          </div>
        )}

        {tooManyTowns && (
          <div role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            You've picked {townsLabel(townCount)} for a {numDays}-day trip. A day can cover at most two nearby
            municipalities, so please add {Math.ceil(townCount / 2) - numDays} more{' '}
            {Math.ceil(townCount / 2) - numDays === 1 ? 'day' : 'days'} to your travel dates or{' '}
            <button type="button" onClick={() => setStep(0)} className="font-semibold underline underline-offset-2">
              remove {townsLabel(townCount - numDays * 2)}
            </button>
            .
          </div>
        )}
        {sharedDays && !tooManyDays && (
          <p className="text-xs text-gray-500 mt-2">
            {townsLabel(townCount)} in {daysLabel(numDays)}: nearby municipalities will share a day. Municipalities that are far apart need a day each.
          </p>
        )}
        {!tooManyTowns && !sharedDays && numDays !== null && !tooManyDays && townCount > 1 && (
          <p className="text-xs text-gray-500 mt-2">One municipality per day — {daysLabel(numDays)} for {townsLabel(townCount)}.</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <SectionLabel icon={FiClock} htmlFor="arrival_time" aside={<span className="text-xs text-gray-400">Optional</span>}>
            Arrival time on Day 1
          </SectionLabel>
          <input
            id="arrival_time"
            type="time"
            className="input-field"
            value={formData.arrival_time}
            onChange={(e) => set({ arrival_time: e.target.value })}
          />
          <p className="text-xs text-gray-500 mt-1.5">Day 1 starts with your arrival and check-in. Leave blank and we'll plan around a 10:00 AM arrival.</p>
        </div>

        <div>
          <SectionLabel icon={FiFlag} htmlFor="departure_time" aside={<span className="text-xs text-gray-400">Optional</span>}>
            Departure time on {numDays ? `Day ${numDays}` : 'the last day'}
          </SectionLabel>
          <input
            id="departure_time"
            type="time"
            className="input-field"
            value={formData.departure_time}
            onChange={(e) => set({ departure_time: e.target.value })}
            aria-invalid={departureBeforeArrival || undefined}
          />
          {departureBeforeArrival ? (
            <p className="text-xs text-red-600 mt-1.5">For a one-day trip, leave after you arrive.</p>
          ) : earlyDeparture ? (
            <div role="status" className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              You leave at {clockTime(formData.departure_time)} on Day {numDays}, so that day only has time to check out.
            </div>
          ) : (
            <p className="text-xs text-gray-500 mt-1.5">Your last day's plan ends by then. Leave blank if you're not sure and it runs through dinner.</p>
          )}
        </div>

        <div>
          <SectionLabel icon={FiUsers} htmlFor="travelers">Number of travelers</SectionLabel>
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => setTravelers(travelerCount - 1)}
              disabled={travelerCount <= 1}
              className="flex w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="One traveler fewer"
            >
              <FiMinus size={16} aria-hidden="true" />
            </button>
            <input
              id="travelers"
              type="number"
              min={1}
              max={MAX_TRAVELERS}
              inputMode="numeric"
              className="input-field text-center"
              value={formData.travelers}
              onChange={(e) => set({ travelers: e.target.value })}
              onBlur={(e) => setTravelers(e.target.value || 1)}
            />
            <button
              type="button"
              onClick={() => setTravelers(travelerCount + 1)}
              disabled={travelerCount >= MAX_TRAVELERS}
              className="flex w-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="One more traveler"
            >
              <FiPlus size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1.5">Used to estimate the total cost for your group (one room per 2 travelers).</p>
        </div>
      </div>
      {attempted[1] && problems[1] && !tooManyTowns && !tooManyDays && <FieldError>{problems[1]}</FieldError>}
    </div>
  )
}
