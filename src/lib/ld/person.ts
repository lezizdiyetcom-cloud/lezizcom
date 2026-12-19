export type Person = {
  full_name: string
  phone: string
  email: string
  full_address: string
  neighborhood_id: number
  height_cm: number | null
  weight_kg: number | null
  age: number | null
  allergies: string
}
export function measurements(data: FormData) {
  const value = (k: string) => Number(String(data.get(k) || '').replace(',', '.'))
  let h = value('height_cm')
  if (h > 0 && h < 3) h *= 100
  const w = value('weight_kg'),
    age = value('age')
  if (
    ![h, w, age].every(Number.isFinite) ||
    (h !== 0 && (h < 50 || h > 250)) ||
    (w !== 0 && (w < 10 || w > 400)) ||
    !Number.isInteger(age) ||
    age < 0 ||
    age > 120
  )
    throw Error('Ölçüleri kontrol et.')
  return { height_cm: Math.round(h) || null, weight_kg: w || null, age: age || null }
}
