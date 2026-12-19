import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams,
    code = p.get('code')
  if (!code) redirect('/hesabim?hata=1')
  const auth = await createServerSupabase()
  const { error } = await auth.auth.exchangeCodeForSession(code)
  redirect(error ? '/hesabim?hata=1' : p.get('reset') === '1' ? '/hesabim?reset=1' : '/hesabim')
}
