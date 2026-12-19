import type { Person } from '@/lib/ld/person'
import { field } from './styles'
export default function PersonFields({ profile }: { profile: Person | null }) {
  return (
    <div className="grid gap-4 text-sm font-semibold sm:grid-cols-2">
      {(
        [
          ['full_name', 'Ad soyad', 'text'],
          ['phone', 'Telefon', 'tel'],
          ['email', 'E-posta', 'email'],
          ['height_cm', 'Boy (cm veya m)', 'text'],
          ['weight_kg', 'Kilo (kg)', 'text'],
          ['age', 'Yaş', 'number'],
        ] as const
      ).map(([k, label, t], i) => (
        <label key={k}>
          {label}
          {i < 3 ? ' *' : ' (isteğe bağlı)'}
          <input
            required={i < 3}
            className={field}
            name={k}
            type={t}
            maxLength={120}
            inputMode={i >= 3 ? 'decimal' : undefined}
            readOnly={k === 'email' && !!profile}
            defaultValue={profile?.[k] ?? ''}
          />
        </label>
      ))}
      <label className="sm:col-span-2">
        Alerji ve beslenme notu
        <textarea
          name="allergies"
          maxLength={500}
          className={field}
          defaultValue={profile?.allergies || ''}
        />
      </label>
    </div>
  )
}
