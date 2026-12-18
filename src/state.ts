// Shared mutable state read by the 3D render loop (avoids React re-renders per frame)
export const st = { intro: 0, scroll: 0 }
export const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`
const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches
export const reduced = mq('(prefers-reduced-motion: reduce)')
export const lowEnd = typeof window !== 'undefined' && ((navigator.hardwareConcurrency || 4) <= 4 || window.innerWidth < 700)
