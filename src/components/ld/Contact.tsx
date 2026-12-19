'use client'
import { useState } from 'react'
import { card, btn, field } from './styles'
export default function Contact() {
  const [msg, M] = useState(''),
    [busy, B] = useState(false)
  return (
    <form
      className={card + ' space-y-4 text-sm'}
      onSubmit={async (e) => {
        e.preventDefault()
        const form = e.currentTarget
        B(true)
        M('')
        try {
          const res = await fetch('/api/iletisim', {
            method: 'POST',
            headers: { 'x-ld': '1' },
            body: new FormData(form),
          })
          if (res.ok && (await res.json()).ok) {
            form.reset()
            M('Mesajını aldık. Teşekkür ederiz.')
          } else
            M(
              res.status === 429
                ? 'Lütfen 30 saniye bekle.'
                : res.status === 400
                  ? 'Lütfen bilgilerini kontrol et.'
                  : 'Mesaj kaydedilemedi. Bizi arayabilirsin.',
            )
        } catch {
          M('Bağlantıyı kontrol edip tekrar dene.')
        } finally {
          B(false)
        }
      }}
    >
      <h2 className="font-serif text-3xl">Bize yaz</h2>
      <input type="hidden" name="website" />
      <label className="block">
        Ad soyad
        <input required minLength={2} maxLength={90} className={field} name="full_name" />
      </label>
      <label className="block">
        E-posta
        <input required type="email" maxLength={200} className={field} name="email" />
      </label>
      <label className="block">
        Telefon (isteğe bağlı)
        <input type="tel" maxLength={24} className={field} name="phone" />
      </label>
      <label className="block">
        Mesajın
        <textarea
          className={field}
          name="message"
          required
          minLength={10}
          maxLength={2000}
          rows={4}
          placeholder="En az 10 karakter"
        />
      </label>
      <button className={btn} disabled={busy}>
        Mesajı gönder
      </button>
      <p role="status">{msg}</p>
    </form>
  )
}
