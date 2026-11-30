export const hexA = (h, a) => {
  const n = parseInt(h.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}
export const lum = (h) => {
  const n = parseInt(h.slice(1), 16)
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}
export const rgbs = (h) => {
  const n = parseInt(h.slice(1), 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}
export const mixW = (h, k) => {
  const n = parseInt(h.slice(1), 16)
  const m = (x) => Math.round(x + (255 - x) * k)
  return '#' + ((1 << 24) + (m((n >> 16) & 255) << 16) + (m((n >> 8) & 255) << 8) + m(n & 255)).toString(16).slice(1)
}
export const h32 = (s) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
export const pKey = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + h32(n.toLowerCase()).toString(36)
export const fmtD = (iso) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  } catch (e) {
    return iso
  }
}
export const todayStr = () => new Date().toISOString().slice(0, 10)
export const colors = (g) => {
  const c = (g && g.c ? g.c : '#6d3df0,#1b0b52').split(',')
  return [c[0], c[1] || c[0]]
}

/** Read an image file, scale/crop it and return a small JPEG data URL (stored in localStorage). */
export function imageToDataUrl(file, { max = 640, square = 0, limit = 140000 } = {}) {
  return new Promise((resolve, reject) => {
    const rd = new FileReader()
    rd.onerror = reject
    rd.onload = () => {
      const im = new Image()
      im.onerror = reject
      im.onload = () => {
        const cv = document.createElement('canvas')
        const ctx = cv.getContext('2d')
        if (square) {
          const s = Math.min(im.width, im.height)
          cv.width = cv.height = square
          ctx.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, square, square)
        } else {
          const k = Math.min(1, max / Math.max(im.width, im.height))
          cv.width = Math.round(im.width * k)
          cv.height = Math.round(im.height * k)
          ctx.drawImage(im, 0, 0, cv.width, cv.height)
        }
        let q = 0.85
        let u = cv.toDataURL('image/jpeg', q)
        while (u.length > limit && q > 0.4) {
          q -= 0.1
          u = cv.toDataURL('image/jpeg', q)
        }
        resolve(u)
      }
      im.src = rd.result
    }
    rd.readAsDataURL(file)
  })
}
