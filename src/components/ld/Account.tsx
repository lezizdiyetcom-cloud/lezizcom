'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Region } from '@/lib/ld/engine'
import type { Person } from '@/lib/ld/person'
import PersonFields from './PersonFields'
import { btn, card, field } from './styles'
export default function Account({ profile, regions }: { profile: Person | null; regions: Region[] }) {
  const [mode, M] = useState('Giriş yap'),
    [msg, Z] = useState(''),
    [busy, B] = useState(false)
  const r = regions.find((x) => x.id === profile?.neighborhood_id)
  const [d, D] = useState(r?.district_id || 0),
    [n, N] = useState(r?.id || 0)
  useEffect(() => {
    const auth = createClient().auth
    const { data } = auth.onAuthStateChange((e) => {
      if (e === 'PASSWORD_RECOVERY') M('Parolayı değiştir')
      else if (
        e === 'SIGNED_IN' &&
        !profile &&
        !location.hash.includes('recovery') &&
        !location.search.includes('code=')
      )
        location.replace('/hesabim')
    })
    const params = new URLSearchParams(location.search)
    if (params.has('kayit') && !profile) M('Üye ol')
    if (params.has('hata'))
      Z('Bağlantı geçersiz veya süresi dolmuş. Aynı tarayıcıda yeni bağlantı iste.')
    if (params.has('reset') && profile) M('Parolayı değiştir')
    return () => data.subscription.unsubscribe()
  }, [profile])
  const show = profile && mode !== 'Parolayı değiştir'
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    B(true)
    Z('')
    const f = new FormData(e.currentTarget),
      email = String(f.get('email') || '').trim(),
      password = String(f.get('password') || ''),
      a = createClient().auth
    try {
      if (show) {
        const res = await fetch('/api/hesap', { method: 'POST', headers: { 'x-ld': '1' }, body: f })
        Z(res.ok ? 'Profilin kaydedildi.' : 'Adres, telefon ve ölçüleri kontrol et.')
        return
      }
      const root = location.origin + '/hesabim/dogrula'
      if (mode === 'Şifremi unuttum') {
        const { error } = await a.resetPasswordForEmail(email, { redirectTo: root + '?reset=1' })
        if (error) throw error
        Z('Kayıtlı bir hesap varsa e-postana bağlantı gönderilecek.')
        return
      }
      if (mode === 'Parolayı değiştir') {
        const { error } = await a.updateUser({ password })
        if (error) throw error
        location.replace('/hesabim')
        return
      }
      const result =
        mode === 'Üye ol'
          ? await a.signUp({ email, password, options: { emailRedirectTo: root } })
          : await a.signInWithPassword({ email, password })
      if (result.error) throw result.error
      if (result.data.session) location.replace('/hesabim')
      else Z('Gelen kutunu kontrol et ve üyeliğini doğrula.')
    } catch {
      Z('İşlem tamamlanamadı. Bilgilerini ve e-posta doğrulamasını kontrol et.')
    } finally {
      B(false)
    }
  }
  return (
    <section className={card}>
      <h2 className="mb-5 font-serif text-2xl">{show ? 'Profil ve teslimat adresi' : mode}</h2>
      <form onSubmit={submit} className="space-y-4 text-sm font-semibold">
        {show ? (
          <>
            <PersonFields profile={profile} />
            <p>İstanbul</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                İlçe
                <select
                  className={field}
                  required
                  value={d || ''}
                  onChange={(e) => {
                    D(+e.target.value)
                    N(0)
                  }}
                >
                  <option value="">İlçe seç</option>
                  {Array.from(new Map(regions.map((x) => [x.district_id, x]))).map(([id, x]) => (
                    <option key={id} value={id}>
                      {x.district} · {x.side}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Mahalle
                <select
                  name="region"
                  required
                  className={field}
                  value={n || ''}
                  onChange={(e) => N(+e.target.value)}
                >
                  <option value="">Mahalle seç</option>
                  {regions
                    .filter((x) => x.district_id === d)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <label className="block">
              Açık adres
              <textarea
                className={field}
                name="full_address"
                minLength={8}
                maxLength={360}
                required
                defaultValue={profile.full_address || ''}
              />
            </label>
            <p className="text-xs font-normal">Adres değişikliği yeni paketler için geçerlidir.</p>
          </>
        ) : (
          <>
            {mode !== 'Parolayı değiştir' && (
              <label className="block">
                E-posta
                <input className={field} type="email" name="email" required />
              </label>
            )}
            {mode !== 'Şifremi unuttum' && (
              <label className="block">
                Parola
                <input
                  className={field}
                  name="password"
                  type="password"
                  required
                  minLength={mode === 'Giriş yap' ? 1 : 8}
                  placeholder={mode === 'Giriş yap' ? 'Parolan' : 'En az 8 karakter'}
                />
              </label>
            )}
          </>
        )}
        <button disabled={busy} className={btn}>
          {busy ? 'Bekle…' : show ? 'Değişiklikleri kaydet' : mode}
        </button>
        <p role="status">{msg}</p>
      </form>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        {(profile
          ? ['Parolayı değiştir', 'Çıkış yap', ...(show ? [] : ['Profil'])]
          : ['Giriş yap', 'Üye ol', 'Şifremi unuttum']
        )
          .filter((k) => k !== mode)
          .map((k) => (
            <button
              className="cursor-pointer underline"
              key={k}
              onClick={async () => {
                if (k === 'Çıkış yap') {
                  await createClient().auth.signOut()
                  location.replace('/hesabim')
                } else {
                  Z('')
                  M(k)
                }
              }}
            >
              {k}
            </button>
          ))}
      </div>
    </section>
  )
}
