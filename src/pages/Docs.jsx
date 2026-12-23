import React from 'react'
export default function Docs() {
  return (
    <div className="container">
      <div className="docs-layout">
        <aside className="sidebar panel">
          <h2 style={{ marginTop: 0 }}>Panduan</h2>
          <ul style={{ paddingLeft: 16, lineHeight: 1.8 }}>
            <li>Mulai cepat</li>
            <li>Tips memotret</li>
            <li>Panduan filter</li>
            <li>Pemecahan masalah</li>
            <li>FAQ</li>
          </ul>
        </aside>
        <article className="page-content">
          <h1>Panduan AiKei Scan</h1>
          <h2>Mulai cepat</h2>
          <p>Unggah foto, pilih filter, atur slider, lalu unduh PDF.</p>
          <h2>Tips memotret</h2>
          <p>Gunakan cahaya merata, hindari bayangan, dan pastikan seluruh kertas terlihat.</p>
          <h2>FAQ</h2>
          <div className="faq">
            <details><summary>Apakah file dikirim ke server?</summary><p>Tidak. Semua diproses di perangkat Anda.</p></details>
            <details><summary>Format apa yang didukung?</summary><p>JPG, PNG, WebP.</p></details>
          </div>
        </article>
      </div>
    </div>
  )
}
