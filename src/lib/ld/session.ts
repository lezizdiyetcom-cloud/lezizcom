import 'server-only'
import { createServerSupabase } from '@/lib/supabase/server'
import { catalogDb } from './catalog'
import type { Person } from './person'
export async function current() {
  const auth = await createServerSupabase()
  return (await auth.auth.getUser()).data.user
}
export async function person() {
  const user = await current()
  if (!user) return null
  const { data, error } = await catalogDb()
    .from('profiles')
    .select('full_name,phone,full_address,neighborhood_id,height_cm,weight_kg,age,allergies')
    .eq('id', user.id)
    .maybeSingle()
  if (error) throw Error('Profil okunamadı. 05 SQL izinlerini kontrol edin.')
  return { id: user.id, profile: { ...data, email: user.email || '' } as Person }
}
