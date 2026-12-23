let readyPromise = null

export function loadOpenCV() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'))
  if (window.cv && window.cv.Mat) return Promise.resolve(window.cv)
  if (readyPromise) return readyPromise
  readyPromise = new Promise((resolve, reject) => {
    window.Module = window.Module || {}
    const prev = window.Module.onRuntimeInitialized
    window.Module.onRuntimeInitialized = () => {
      if (typeof prev === 'function') prev()
      resolve(window.cv)
    }
    const script = document.createElement('script')
    script.src = 'https://docs.opencv.org/4.13.0/opencv.js'
    script.async = true
    script.onload = () => {
      if (window.cv && window.cv.Mat) resolve(window.cv)
    }
    script.onerror = () => reject(new Error('opencv load failed'))
    document.head.appendChild(script)
  })
  return readyPromise
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function orderPoints(pts) {
  const sums = pts.map(p => p.x + p.y)
  const diffs = pts.map(p => p.y - p.x)
  const tl = pts[sums.indexOf(Math.min(...sums))]
  const br = pts[sums.indexOf(Math.max(...sums))]
  const tr = pts[diffs.indexOf(Math.min(...diffs))]
  const bl = pts[diffs.indexOf(Math.max(...diffs))]
  return [tl, tr, br, bl]
}

export async function processDocument(dataUrl) {
  try {
    const cv = await Promise.race([
      loadOpenCV(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('opencv timeout')), 8000))
    ])
    const img = new Image()
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = dataUrl })
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)

    let src = cv.imread(canvas)
    let gray = new cv.Mat()
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0)
    cv.GaussianBlur(gray, gray, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT)
    let edges = new cv.Mat()
    cv.Canny(gray, edges, 75, 200)
    let contours = new cv.MatVector()
    let hierarchy = new cv.Mat()
    cv.findContours(edges, contours, hierarchy, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE)

    let maxArea = 0
    let best = null
    for (let i = 0; i < contours.size(); i++) {
      const cnt = contours.get(i)
      const area = cv.contourArea(cnt)
      if (area > maxArea) {
        const peri = cv.arcLength(cnt, true)
        const approx = new cv.Mat()
        cv.approxPolyDP(cnt, approx, 0.02 * peri, true)
        if (approx.rows === 4 && area > 1000) {
          maxArea = area
          best = []
          for (let j = 0; j < 4; j++) {
            best.push({ x: approx.data32F[j * 2], y: approx.data32F[j * 2 + 1] })
          }
        }
        approx.delete()
      }
    }
    src.delete(); gray.delete(); edges.delete(); contours.delete(); hierarchy.delete()

    if (!best) return dataUrl
    const pts = orderPoints(best)

    // warp
    const [tl, tr, br, bl] = pts
    const maxWidth = Math.round(Math.max(dist(br, bl), dist(tr, tl)))
    const maxHeight = Math.round(Math.max(dist(tr, br), dist(tl, bl)))
    if (maxWidth < 10 || maxHeight < 10) return dataUrl

    const src2 = cv.imread(canvas)
    const srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y])
    const dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, maxWidth - 1, 0, maxWidth - 1, maxHeight - 1, 0, maxHeight - 1])
    const M = cv.getPerspectiveTransform(srcTri, dstTri)
    const dst = new cv.Mat()
    const dsize = new cv.Size(maxWidth, maxHeight)
    cv.warpPerspective(src2, dst, M, dsize, cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar())
    const outCanvas = document.createElement('canvas')
    cv.imshow(outCanvas, dst)
    const out = outCanvas.toDataURL('image/jpeg', 0.92)

    src2.delete(); srcTri.delete(); dstTri.delete(); M.delete(); dst.delete()
    return out
  } catch (e) {
    console.warn('processDocument failed', e)
    return dataUrl
  }
}
