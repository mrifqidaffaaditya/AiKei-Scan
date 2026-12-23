import React, { useState, useRef, useCallback } from 'react'
import { PDFDocument } from 'pdf-lib'
import { processDocument } from '../lib/opencv.js'
const FILTERS = {
  Asli: '',
  Magic: 'brightness(1.08) contrast(1.35)',
  'Abu-abu': 'grayscale(1) contrast(1.25)',
  'Hitam Putih': 'grayscale(1) contrast(3)',
}

function uid() { return Math.random().toString(36).slice(2) }

function buildFilter(page) {
  const base = FILTERS[page.filter] || ''
  const parts = []
  if (base) parts.push(base)
  parts.push(`brightness(${page.brightness / 100})`)
  parts.push(`contrast(${page.contrast / 100})`)
  // sharpness handled at export via canvas; not CSS
  return parts.join(' ')
}

const DEFAULT_PAGE = {
  filter: 'Magic',
  brightness: 100,
  contrast: 100,
  sharpness: 100,
  rotation: 0,
}

export default function Scanner() {
  const [pages, setPages] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [status, setStatus] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [paper, setPaper] = useState('A4')
  const [quality, setQuality] = useState('Sedang')
  const [processing, setProcessing] = useState(false)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const selected = pages.find(p => p.id === selectedId) || pages[0] || null

  // selected defaults to first page when none selected

  const updatePage = (id, patch) => {
    setPages(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p))
  }

  const applyToAll = () => {
    if (!selected) return
    setPages(prev => prev.map(p => ({
      ...p,
      filter: selected.filter,
      brightness: selected.brightness,
      contrast: selected.contrast,
      sharpness: selected.sharpness,
      rotation: selected.rotation,
    })))
  }

  const addFiles = useCallback(async (fileList) => {
    const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/') && f.size <= 15 * 1024 * 1024)
    if (!files.length) {
      if (fileList?.length) setStatus('Ukuran file di atas 15 MB. Pilih foto yang lebih kecil.')
      return
    }
    setProcessing(true)
    for (const f of files) {
      setStatus('Merapikan halaman…')
      try {
        const dataUrl = await readFile(f)
        const page = { id: uid(), name: f.name, dataUrl, processing: true, ...DEFAULT_PAGE }
        setPages(prev => [...prev, page])
        setSelectedId(page.id)
        const processed = await processImage(dataUrl)
        setPages(prev => prev.map(p => p.id === page.id ? { ...p, dataUrl: processed, processing: false } : p))
      } catch {
        setPages(prev => prev.map(p => p.id === page.id ? { ...p, processing: false } : p))
        setStatus('Gagal memproses foto. Foto asli tetap ditampilkan.')
      }
    }
    setProcessing(false)
    setStatus('Halaman siap.')
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    addFiles(e.dataTransfer.files)
  }

  const removePage = (id) => {
    setPages(prev => prev.filter(p => p.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  const movePage = (id, dir) => {
    setPages(prev => {
      const idx = prev.findIndex(p => p.id === id)
      if (idx < 0) return prev
      const ni = idx + dir
      if (ni < 0 || ni >= prev.length) return prev
      const arr = [...prev]
      ;[arr[idx], arr[ni]] = [arr[ni], arr[idx]]
      return arr
    })
  }

  const rotate = (id, deg) => {
    const p = pages.find(x => x.id === id)
    if (!p) return
    updatePage(id, { rotation: (p.rotation + deg + 360) % 360 })
  }

  const exportPdf = async () => {
    if (!pages.length) return
    setProcessing(true)
    setStatus('Menyusun PDF…')
    try {
      const pdf = await PDFDocument.create()
      const dims = paperDims(paper)
      for (const p of pages) {
        const baked = await bakeImage(p)
        const imgBytes = await fetch(baked).then(r => r.arrayBuffer())
        const img = await pdf.embedPng(imgBytes)
        const page = pdf.addPage([dims.w, dims.h])
        const { width, height } = img.scale(1)
        // fit
        const scale = Math.min(dims.w / width, dims.h / height)
        const w = width * scale, h = height * scale
        page.drawImage(img, { x: (dims.w - w)/2, y: (dims.h - h)/2, width: w, height: h })
      }
      const bytes = await pdf.save()
      const blob = new Blob([bytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'aikei-scan.pdf'
      a.click()
      URL.revokeObjectURL(url)
      setStatus('PDF sudah diunduh.')
    } catch (e) {
      console.error(e)
      setStatus('Gagal membuat PDF.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="container">
      <section className="hero" style={{ padding: '12px 0' }}>
        <h1>AiKei Scan: Scan Dokumen Online Gratis ke PDF</h1>
        <p style={{ margin: 0 }}>File tetap di perangkat Anda. Tanpa daftar, tanpa watermark.</p>
      </section>

      {pages.length === 0 ? (
        <div
          className={`dropzone ${dragOver ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <p style={{ margin: 0, fontWeight: 600 }}>Tarik foto ke sini, atau buka kamera.</p>
          <div style={{ marginTop: 12, display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>Pilih dari galeri</button>
            <button className="btn btn-secondary" onClick={() => cameraInputRef.current?.click()}>Buka kamera</button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => addFiles(e.target.files)} />
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>+ Tambah halaman</button>
            <button className="btn btn-secondary" onClick={() => cameraInputRef.current?.click()}>Kamera</button>
            <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => addFiles(e.target.files)} />
          </div>

          <div className="scanner-layout">
            <aside className="panel">
              <h2 style={{ marginTop: 0 }}>Halaman</h2>
              <div className="page-list">
                {pages.map((p, i) => (
                  <div key={p.id} className={`page-card ${p.id === (selected?.id) ? 'selected' : ''}`} onClick={() => setSelectedId(p.id)}>
                    <img src={p.dataUrl} alt={`Halaman ${i+1}`} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>Halaman {i+1}</div>
                      <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                        <button className="btn icon-btn" style={{ minHeight: 32, minWidth: 32, fontSize: 12 }} onClick={(e) => { e.stopPropagation(); movePage(p.id, -1) }} aria-label="Naik">↑</button>
                        <button className="btn icon-btn" style={{ minHeight: 32, minWidth: 32, fontSize: 12 }} onClick={(e) => { e.stopPropagation(); movePage(p.id, 1) }} aria-label="Turun">↓</button>
                        <button className="btn icon-btn" style={{ minHeight: 32, minWidth: 32, fontSize: 12, color: 'var(--danger)' }} onClick={(e) => { e.stopPropagation(); removePage(p.id) }} aria-label="Hapus">×</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            <div>
              <div className="paper-preview">
                {selected && (
                  <>
                    <img
                      src={selected.dataUrl}
                      alt="Pratinjau"
                      style={{
                        filter: buildFilter(selected),
                        transform: `rotate(${selected.rotation}deg)`,
                        transition: 'filter .15s',
                        opacity: selected.processing ? 0.6 : 1,
                      }}
                    />
                    {selected.processing && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.6)', fontWeight: 600 }}>
                        Merapikan halaman…
                      </div>
                    )}
                  </>
                )}
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => rotate(selected?.id, -90)}>Putar kiri</button>
                <button className="btn btn-secondary" onClick={() => rotate(selected?.id, 90)}>Putar kanan</button>
              </div>
            </div>

            <aside className="panel">
              <h2 style={{ marginTop: 0 }}>Filter</h2>
              <div className="chips">
                {Object.keys(FILTERS).map(f => (
                  <button key={f} className={`chip ${selected?.filter === f ? 'active' : ''}`} onClick={() => selected && updatePage(selected.id, { filter: f })}>{f}</button>
                ))}
              </div>

              <h2>Slider</h2>
              {selected && (
                <>
                  <div className="slider-row">
                    <label>Kecerahan <span>{selected.brightness}%</span></label>
                    <input type="range" min="60" max="160" value={selected.brightness} onChange={(e) => updatePage(selected.id, { brightness: +e.target.value })} />
                  </div>
                  <div className="slider-row">
                    <label>Kontras <span>{selected.contrast}%</span></label>
                    <input type="range" min="60" max="160" value={selected.contrast} onChange={(e) => updatePage(selected.id, { contrast: +e.target.value })} />
                  </div>
                  <div className="slider-row">
                    <label>Ketajaman <span>{selected.sharpness}%</span></label>
                    <input type="range" min="60" max="160" value={selected.sharpness} onChange={(e) => updatePage(selected.id, { sharpness: +e.target.value })} />
                  </div>
                  <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => updatePage(selected.id, { brightness: 100, contrast: 100, sharpness: 100, filter: 'Asli' })}>Reset</button>
                  <button className="btn btn-secondary" style={{ width: '100%', marginTop: 8 }} onClick={applyToAll}>Terapkan ke semua</button>
                </>
              )}

              <h2>Kertas</h2>
              <select value={paper} onChange={(e) => setPaper(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: '1px solid var(--border)' }}>
                <option value="A4">A4</option>
                <option value="F4">F4</option>
                <option value="Letter">Letter</option>
                <option value="auto">Otomatis</option>
              </select>

              <h2>Kualitas PDF</h2>
              <select value={quality} onChange={(e) => setQuality(e.target.value)} style={{ width: '100%', minHeight: 44, borderRadius: 8, border: '1px solid var(--border)' }}>
                <option value="Kecil">Kecil</option>
                <option value="Sedang">Sedang</option>
                <option value="Tinggi">Tinggi</option>
              </select>
            </aside>
          </div>

          <div className="bottom-bar">
            <span className="status" role="status" aria-live="polite">{processing ? 'Merapikan halaman…' : status}</span>
            <button className="btn btn-primary" onClick={exportPdf} disabled={processing || !pages.length}>
              {processing ? 'Memproses…' : 'Unduh PDF'}
            </button>
          </div>
          <div className="bottom-spacer" />
        </>
      )}

      <p className="footer-note">Versi web tidak mengirim gambar ke server.</p>
    </div>
  )
}

function paperDims(paper) {
  // points
  if (paper === 'F4') return { w: 612, h: 936 } // 8.5x13? approx
  if (paper === 'Letter') return { w: 612, h: 792 }
  if (paper === 'auto') return { w: 612, h: 792 }
  return { w: 595.28, h: 841.89 } // A4
}

function readFile(f) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result)
    r.onerror = rej
    r.readAsDataURL(f)
  })
}

async function processImage(dataUrl) {
  return processDocument(dataUrl)
}

async function bakeImage(page) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight
      const rad = (page.rotation * Math.PI) / 180
      const sin = Math.abs(Math.sin(rad)), cos = Math.abs(Math.cos(rad))
      const cw = Math.max(1, Math.round(w * cos + h * sin))
      const ch = Math.max(1, Math.round(w * sin + h * cos))
      const canvas = document.createElement('canvas')
      canvas.width = cw
      canvas.height = ch
      const ctx = canvas.getContext('2d')
      ctx.translate(cw / 2, ch / 2)
      ctx.rotate(rad)
      ctx.filter = buildFilter(page)
      ctx.drawImage(img, -w / 2, -h / 2)
      ctx.setTransform(1, 0, 0, 1, 0, 0)

      if (page.sharpness && page.sharpness !== 100) {
        const amount = (page.sharpness - 100) / 100
        const src = ctx.getImageData(0, 0, cw, ch)
        const out = sharpen(src, amount)
        ctx.putImageData(out, 0, 0)
      }
      resolve(canvas.toDataURL('image/png'))
    }
    img.src = page.dataUrl
  })
}

function sharpen(imageData, amount) {
  const { width, height, data } = imageData
  const out = new ImageData(width, height)
  const od = out.data
  // copy
  od.set(data)
  const k = amount * 0.5
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = (y * width + x) * 4
      for (let c = 0; c < 3; c++) {
        const center = data[i + c]
        const up = data[i - width * 4 + c]
        const down = data[i + width * 4 + c]
        const left = data[i - 4 + c]
        const right = data[i + 4 + c]
        let val = center + k * (4 * center - up - down - left - right)
        if (val < 0) val = 0
        if (val > 255) val = 255
        od[i + c] = val
      }
      od[i + 3] = data[i + 3]
    }
  }
  return out
}
