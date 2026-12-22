import { INTERESTS, TRAVEL_PACES, BUDGETS, CUISINE_PREFERENCES } from '../../../utils/constants'
import { FiActivity, FiCheck, FiCheckCircle, FiCoffee, FiEdit3, FiHeart, FiHome, FiStar } from 'react-icons/fi'
import { INTEREST_ICONS, optionClass } from './utils'
import { SectionLabel, FieldError } from './ui'
import StayChoice from '../StayChoice'
import PlacePicker from './PlacePicker'
import TransportChoice from './TransportChoice'

export default function PreferencesStep({ formData, set, setFormData, facts, attempted, placePickerProps }) {
  const { preferenceProblems, travelerTotal, townStays, stayLists, townCount, roomProblem } = facts
  const toggleInterest = (interest) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }


  return (
    <div className="space-y-8">
      <div>
        <SectionLabel icon={FiHeart} aside={<span className="text-xs text-gray-400">{formData.interests.length} selected · pick any</span>}>
          Interests
        </SectionLabel>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INTERESTS.map((interest) => {
            const Icon = INTEREST_ICONS[interest.value] || FiStar
            const isSelected = formData.interests.includes(interest.value)
            return (
              <button
                key={interest.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleInterest(interest.value)}
                className={`${optionClass(isSelected)} flex flex-col items-center gap-2 px-3 py-4`}
              >
                {isSelected && <FiCheckCircle size={14} className="absolute top-2 right-2 text-primary-500" aria-hidden="true" />}
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className={`text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-700'}`}>{interest.label}</span>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Select the experiences you'd enjoy most. You can pick several, or none and SOSOGON will plan a balanced trip.
        </p>
      </div>

      <div>
        <SectionLabel icon={FiActivity}>Travel pace</SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="radiogroup" aria-label="Travel pace">
          {TRAVEL_PACES.map((pace) => {
            const isSelected = formData.travel_pace === pace.value
            return (
              <button
                key={pace.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => set({ travel_pace: pace.value })}
                className={`${optionClass(isSelected)} p-3.5`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{pace.label}</span>
                  {isSelected && <FiCheckCircle size={14} className="text-primary-500 shrink-0" aria-hidden="true" />}
                </span>
                {pace.detail && <span className="block text-xs text-gray-500 mt-1 leading-snug">{pace.detail}</span>}
              </button>
            )
          })}
        </div>
        {attempted[2] && preferenceProblems.pace && <FieldError>{preferenceProblems.pace}</FieldError>}
      </div>

      <div>
        <SectionLabel>Budget</SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="radiogroup" aria-label="Budget">
          {BUDGETS.map((budget) => {
            const isSelected = formData.budget === budget.value
            return (
              <button
                key={budget.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => set({ budget: budget.value })}
                className={`${optionClass(isSelected)} p-3.5`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{budget.label}</span>
                  {isSelected && <FiCheckCircle size={14} className="text-primary-500 shrink-0" aria-hidden="true" />}
                </span>
                {budget.range && <span className="block text-xs text-gray-500 mt-1">{budget.range}</span>}
              </button>
            )
          })}
        </div>
        {attempted[2] && preferenceProblems.budget && <FieldError>{preferenceProblems.budget}</FieldError>}
      </div>

      <div>
        <SectionLabel icon={FiCoffee}>Food & beverage preference</SectionLabel>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Food and beverage preference">
          {CUISINE_PREFERENCES.map((c) => {
            const isSelected = formData.food_preference === c.value
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => set({ food_preference: c.value })}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isSelected ? 'border-primary-500 bg-primary-500 text-white' : 'border-gray-200 bg-white text-gray-700 hover:border-primary-200 hover:bg-gray-50'
                }`}
              >
                {isSelected && <FiCheck size={14} aria-hidden="true" />}
                {c.label}
              </button>
            )
          })}
        </div>
        {attempted[2] && preferenceProblems.food && <FieldError>{preferenceProblems.food}</FieldError>}
      </div>

      <div>
        <SectionLabel icon={FiHome}>Do you need accommodation for this trip?</SectionLabel>
        <StayChoice
          formData={formData}
          set={set}
          travelers={travelerTotal}
          stays={townStays}
          loading={stayLists.some((list) => list === undefined)}
          failed={stayLists.some((list) => list === 'error')}
          townCount={townCount}
          roomProblem={roomProblem}
        />
        {attempted[2] && preferenceProblems.stay && <FieldError>{preferenceProblems.stay}</FieldError>}
      </div>

      <TransportChoice formData={formData} set={set} error={attempted[2] && preferenceProblems.transport} />

      <PlacePicker {...placePickerProps} formData={formData} />

      <div>
        <SectionLabel icon={FiEdit3} htmlFor="additional_preferences" aside={<span className="text-xs text-gray-400">Optional</span>}>
          Additional preferences
        </SectionLabel>
        <textarea
          id="additional_preferences"
          className="input-field"
          rows={3}
          maxLength={1000}
          placeholder="Anything else we should know? e.g. traveling with kids, mobility needs, a must-see spot…"
          value={formData.additional_preferences}
          onChange={(e) => set({ additional_preferences: e.target.value })}
        />
      </div>
    </div>
  )
}
