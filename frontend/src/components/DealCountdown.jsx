import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function getTimeLeft(target) {
  const diff = Math.max(0, target - Date.now())
  return {
    d: Math.floor(diff / (1000 * 60 * 60 * 24)),
    h: Math.floor((diff / (1000 * 60 * 60)) % 24),
    m: Math.floor((diff / (1000 * 60)) % 60),
    s: Math.floor((diff / 1000) % 60),
  }
}

export default function DealCountdown() {
  // Rolls forward 3 days from first load, persisted in-session for a believable countdown.
  const [target] = useState(() => {
    const stored = sessionStorage.getItem('kayto_deal_target')
    if (stored) return Number(stored)
    const t = Date.now() + 3 * 24 * 60 * 60 * 1000
    sessionStorage.setItem('kayto_deal_target', String(t))
    return t
  })
  const [time, setTime] = useState(() => getTimeLeft(target))

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeLeft(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const units = [
    ['Days', time.d],
    ['Hrs', time.h],
    ['Min', time.m],
    ['Sec', time.s],
  ]

  return (
    <section className="container-kayto">
      <div className="bg-gradient-to-r from-gold-dark via-gold to-gold-light rounded-3xl px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-8 text-ink">
        <div>
          <p className="eyebrow text-ink/60 mb-2">Limited Time</p>
          <h3 className="font-display text-3xl font-semibold mb-2">Flash Deal — Up to 30% Off</h3>
          <p className="text-ink/70 text-sm">Grab your favorites before the clock runs out.</p>
        </div>
        <div className="flex gap-3">
          {units.map(([label, value]) => (
            <div key={label} className="bg-ink text-cream rounded-xl px-4 py-3 text-center min-w-[64px]">
              <div className="font-mono text-2xl font-bold">{String(value).padStart(2, '0')}</div>
              <div className="text-[10px] uppercase tracking-wide text-cream/60">{label}</div>
            </div>
          ))}
        </div>
        <Link to="/catalog" className="btn-primary bg-ink flex-shrink-0">
          Shop Deals
        </Link>
      </div>
    </section>
  )
}
