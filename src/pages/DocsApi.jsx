import React from 'react'
export default function DocsApi() {
  return (
    <div className="container">
      <div className="page-content">
        <h1>API AiKei Scan untuk Developer</h1>
        <p>Endpoint opsional: GET /v1/health, POST /v1/scan (JPG), POST /v1/pdf (1-20 halaman), header X-API-Key.</p>
        <p>Berbeda dengan web, gambar dikirim ke server, diproses di memori, dan tidak disimpan.</p>
      </div>
    </div>
  )
}
