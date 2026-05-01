'use client'
import { useState, useRef } from 'react'

const PERSONAS = [
  { label: 'Fashion critic', value: 'a brutal high-fashion critic' },
  { label: 'Gordon Ramsay', value: 'Gordon Ramsay' },
  { label: 'Shakespeare', value: 'William Shakespeare' },
  { label: 'Paris editor', value: 'a snooty Parisian fashion editor' },
]

const SPINNER_MSGS = {
  roast: ['Analysing your fit...', 'Finding the weaknesses...', 'Sharpening the knives...'],
  hype: ['Soaking in your look...', 'Building the hype...', 'Charging the compliments...'],
}

export default function Home() {
  const [mode, setMode] = useState('roast')
  const [persona, setPersona] = useState(PERSONAS[0])
  const [imageData, setImageData] = useState(null)
  const [imageType, setImageType] = useState('image/jpeg')
  const [loading, setLoading] = useState(false)
  const [spinnerMsg, setSpinnerMsg] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const fileRef = useRef()
  const spinnerInterval = useRef()

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    setImageType(file.type || 'image/jpeg')
    const reader = new FileReader()
    reader.onload = (ev) => {
      setImageData(ev.target.result)
      setResult(null)
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  async function generate() {
    if (!imageData) return
    setLoading(true)
    setError(null)
    setResult(null)

    const msgs = SPINNER_MSGS[mode]
    let idx = 0
    setSpinnerMsg(msgs[0])
    spinnerInterval.current = setInterval(() => {
      idx = (idx + 1) % msgs.length
      setSpinnerMsg(msgs[idx])
    }, 1800)

    try {
      const base64 = imageData.split(',')[1]
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, imageType, mode, persona: persona.value }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'API error')

      const fullText = data.result
      const scoreMatch = fullText.match(/DRIP:(\d+)\s+(?:CHAOS|BOLDNESS):(\d+)/i)
      const cleanText = fullText.replace(/DRIP:\d+\s+(?:CHAOS|BOLDNESS):\d+/i, '').trim()
      const scores = scoreMatch
        ? { drip: parseInt(scoreMatch[1]), second: parseInt(scoreMatch[2]) }
        : null

      setResult({ text: cleanText, scores })
    } catch (err) {
      setError(err.message)
    } finally {
      clearInterval(spinnerInterval.current)
      setLoading(false)
    }
  }

  function share() {
    if (!result) return
    const text = result.text + '\n\n— RoastMyFit AI'
    if (navigator.share) navigator.share({ title: 'RoastMyFit', text })
    else navigator.clipboard.writeText(text)
  }

  const isRoast = mode === 'roast'

  return (
    <main style={styles.main}>
      {/* background grain */}
      <div style={styles.grain} />

      <div style={styles.card}>
        {/* header */}
        <div style={styles.header}>
          <h1 style={styles.logo}>RoastMyFit</h1>
          <p style={styles.tagline}>Real AI. Real opinions. Zero mercy.</p>
        </div>

        {/* mode toggle */}
        <div style={styles.toggle}>
          <button
            onClick={() => { setMode('roast'); setResult(null) }}
            style={{ ...styles.toggleBtn, ...(isRoast ? styles.toggleActive : {}) }}
          >
            🔥 Roast me
          </button>
          <button
            onClick={() => { setMode('hype'); setResult(null) }}
            style={{ ...styles.toggleBtn, ...(!isRoast ? styles.toggleHype : {}) }}
          >
            Hype me up
          </button>
        </div>

        {/* upload */}
        <div
          onClick={() => fileRef.current.click()}
          style={{
            ...styles.uploadZone,
            ...(imageData ? styles.uploadZoneHasImg : {}),
          }}
        >
          {imageData ? (
            <img src={imageData} alt="Your outfit" style={styles.previewImg} />
          ) : (
            <div style={styles.uploadPlaceholder}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>👗</div>
              <p style={styles.uploadLabel}>Tap to upload your fit</p>
              <p style={styles.uploadSub}>JPG or PNG — be brave</p>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

        {/* personas */}
        <div style={styles.personaRow}>
          {PERSONAS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPersona(p)}
              style={{
                ...styles.chip,
                ...(persona.value === p.value ? styles.chipSelected : {}),
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* go button */}
        <button
          onClick={generate}
          disabled={!imageData || loading}
          style={{
            ...styles.goBtn,
            background: isRoast ? '#f0f0f0' : '#D4537E',
            color: isRoast ? '#0a0a0a' : '#fff',
            opacity: !imageData || loading ? 0.4 : 1,
            cursor: !imageData || loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? spinnerMsg : isRoast ? 'ROAST MY FIT' : 'HYPE MY FIT'}
        </button>

        {/* error */}
        {error && (
          <div style={styles.errorBox}>
            Something went wrong: {error}
          </div>
        )}

        {/* result */}
        {result && (
          <div style={styles.resultCard}>
            <p style={styles.resultPersona}>{persona.label} says:</p>
            <p style={styles.resultText}>{result.text}</p>
            {result.scores && (
              <div style={styles.scoreRow}>
                <span style={styles.scoreChipBlue}>Drip score: {result.scores.drip}/100</span>
                <span style={styles.scoreChipGray}>
                  {isRoast ? 'Chaos level' : 'Boldness'}: {result.scores.second}/100
                </span>
              </div>
            )}
            <button onClick={share} style={styles.shareBtn}>
              Share this result ↗
            </button>
          </div>
        )}

        <p style={styles.disclaimer}>Your photo is sent to Claude AI for analysis and is not stored.</p>
      </div>
    </main>
  )
}

const styles = {
  main: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    padding: '2rem 1rem',
    position: 'relative',
  },
  grain: {
    position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat',
  },
  card: {
    position: 'relative', zIndex: 1,
    width: '100%', maxWidth: 460,
    display: 'flex', flexDirection: 'column', gap: 16,
  },
  header: { textAlign: 'center', paddingBottom: 4 },
  logo: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 52, letterSpacing: 3, lineHeight: 1,
    color: '#f0f0f0',
  },
  tagline: { fontSize: 13, color: '#888', marginTop: 4, letterSpacing: 0.5 },

  toggle: {
    display: 'flex', background: '#1a1a1a',
    borderRadius: 999, padding: 4, gap: 4,
    border: '1px solid #2a2a2a', alignSelf: 'center',
  },
  toggleBtn: {
    border: 'none', padding: '8px 22px', borderRadius: 999,
    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500,
    cursor: 'pointer', background: 'transparent', color: '#666', transition: 'all 0.2s',
  },
  toggleActive: { background: '#f0f0f0', color: '#0a0a0a' },
  toggleHype: { background: '#D4537E', color: '#fff' },

  uploadZone: {
    border: '2px dashed #2a2a2a', borderRadius: 16,
    padding: '2.5rem 1rem', textAlign: 'center',
    cursor: 'pointer', background: '#111',
    transition: 'border-color 0.2s',
  },
  uploadZoneHasImg: { padding: 0, borderStyle: 'solid', overflow: 'hidden' },
  previewImg: { width: '100%', maxHeight: 340, objectFit: 'cover', display: 'block', borderRadius: 14 },
  uploadPlaceholder: {},
  uploadLabel: { fontSize: 14, color: '#888', marginBottom: 4 },
  uploadSub: { fontSize: 12, color: '#555' },

  personaRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  chip: {
    border: '1px solid #2a2a2a', borderRadius: 999, padding: '6px 16px',
    fontSize: 13, cursor: 'pointer', background: '#111', color: '#888',
    fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s',
  },
  chipSelected: { background: '#f0f0f0', color: '#0a0a0a', borderColor: '#f0f0f0' },

  goBtn: {
    width: '100%', padding: 16, borderRadius: 14, border: 'none',
    fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: 2,
    transition: 'transform 0.15s, opacity 0.2s',
  },

  errorBox: {
    fontSize: 13, color: '#f09595', background: '#1a0a0a',
    borderRadius: 10, padding: '10px 14px', border: '1px solid #3a1515',
  },

  resultCard: {
    border: '1px solid #2a2a2a', borderRadius: 14, padding: '1.25rem',
    background: '#111', display: 'flex', flexDirection: 'column', gap: 12,
    animation: 'fadeUp 0.3s ease',
  },
  resultPersona: { fontSize: 11, color: '#555', letterSpacing: 1, textTransform: 'uppercase' },
  resultText: { fontSize: 16, lineHeight: 1.75, color: '#e0e0e0', whiteSpace: 'pre-wrap' },
  scoreRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  scoreChipBlue: {
    fontSize: 13, padding: '4px 14px', borderRadius: 999, fontWeight: 500,
    background: '#0C447C22', color: '#85B7EB', border: '1px solid #0C447C44',
  },
  scoreChipGray: {
    fontSize: 13, padding: '4px 14px', borderRadius: 999, fontWeight: 500,
    background: '#2a2a2a', color: '#888', border: '1px solid #333',
  },
  shareBtn: {
    width: '100%', padding: 10, borderRadius: 10,
    border: '1px solid #2a2a2a', background: 'transparent',
    fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500,
    cursor: 'pointer', color: '#f0f0f0',
  },

  disclaimer: { fontSize: 11, color: '#444', textAlign: 'center', paddingTop: 4 },
}
