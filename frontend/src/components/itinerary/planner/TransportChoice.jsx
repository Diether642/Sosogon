import { TRANSPORT_PREFERENCES } from '../../../utils/constants'
import { FiCheckCircle, FiNavigation } from 'react-icons/fi'
import { TRANSPORT_ICONS, optionClass } from './utils'
import { SectionLabel, FieldError } from './ui'

export default function TransportChoice({ formData, set, error }) {
  return (
    <div>
      <SectionLabel icon={FiNavigation}>Transportation preference</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" role="radiogroup" aria-label="Transportation preference">
        {TRANSPORT_PREFERENCES.map((option) => {
          const Icon = TRANSPORT_ICONS[option.value] || FiNavigation
          const isSelected = formData.transport_preference === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => set({ transport_preference: option.value })}
              className={`${optionClass(isSelected)} flex items-center gap-3 p-3.5`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}
              >
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 pr-4">
                <span className={`block text-sm font-semibold ${isSelected ? 'text-primary-700' : 'text-gray-900'}`}>{option.label}</span>
                <span className="block text-xs text-gray-500 mt-0.5 leading-snug">{option.detail}</span>
              </span>
              {isSelected && <FiCheckCircle size={14} className="absolute top-2.5 right-2.5 text-primary-500" aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      {error && <FieldError>{error}</FieldError>}
      <p className="text-xs text-gray-500 mt-2">We'll use this for travel tips between stops. SOSOGON doesn't book transport or list fares and schedules.</p>
    </div>
  )
}
