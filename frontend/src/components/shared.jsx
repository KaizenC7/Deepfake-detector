import { useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'

/* ── Navbar ──────────────────────────────────────────────────────────────── */
export function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/audio',     label: 'Audio' },
    { to: '/image',     label: 'Image' },
    { to: '/about',     label: 'About' },
    { to: '/extension', label: 'Extension' },
  ]

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      borderBottom: '1px solid var(--border)',
      background: 'rgba(8,12,16,0.85)',
      backdropFilter: 'blur(12px)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 60, gap: 32 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'var(--accent)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 14,
          }}>🔍</div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, letterSpacing: '-0.02em' }}>
            deepfake<span style={{ color: 'var(--accent)' }}>detector</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 14,
              color: pathname === l.to ? 'var(--text-1)' : 'var(--text-2)',
              background: pathname === l.to ? 'var(--bg-3)' : 'transparent',
              transition: 'all 0.15s',
              fontWeight: pathname === l.to ? 500 : 400,
            }}
            onMouseEnter={e => { if (pathname !== l.to) e.target.style.color = 'var(--text-1)' }}
            onMouseLeave={e => { if (pathname !== l.to) e.target.style.color = 'var(--text-2)' }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <Link to="/extension" style={{
          padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 500,
          background: 'var(--accent)', color: '#fff',
          transition: 'opacity 0.15s', flexShrink: 0,
        }}
        onMouseEnter={e => e.target.style.opacity = '0.85'}
        onMouseLeave={e => e.target.style.opacity = '1'}
        >
          Get Extension
        </Link>
      </div>
    </nav>
  )
}

/* ── Footer ──────────────────────────────────────────────────────────────── */
export function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      padding: '40px 0',
      marginTop: 80,
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-3)' }}>
          deepfake<span style={{ color: 'var(--accent)' }}>detector</span> — built on RawNetLite
        </span>
        <div style={{ display: 'flex', gap: 24 }}>
          {[['/', 'Home'], ['/audio', 'Audio'], ['/image', 'Image'], ['/about', 'About'], ['/extension', 'Extension']].map(([to, label]) => (
            <Link key={to} to={to} style={{ fontSize: 13, color: 'var(--text-3)', transition: 'color 0.15s' }}
              onMouseEnter={e => e.target.style.color = 'var(--text-2)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-3)'}
            >{label}</Link>
          ))}
        </div>
      </div>
    </footer>
  )
}

/* ── StatusDot ───────────────────────────────────────────────────────────── */
export function StatusDot({ status }) {
  const colors = { ready: 'var(--real)', missing: 'var(--fake)', checking: 'var(--warn)' }
  const labels = { ready: 'Model ready', missing: 'No model', checking: 'Connecting…' }
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 12px', borderRadius: 20, border: '1px solid var(--border-2)', background: 'var(--bg-3)', fontSize: 12 }}>
      <div style={{
        width: 7, height: 7, borderRadius: '50%',
        background: colors[status] || 'var(--text-3)',
        animation: status === 'checking' ? 'pulse-dot 1.2s ease infinite' : status === 'ready' ? 'pulse-dot 2.5s ease infinite' : 'none',
      }} />
      <span style={{ color: 'var(--text-2)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{labels[status]}</span>
    </div>
  )
}

/* ── WaveformBars ────────────────────────────────────────────────────────── */
export function WaveformBars({ active, color = 'var(--accent)', count = 32 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 44 }}>
      <style>{`.wb { transform-origin: center; }`}</style>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="wb" style={{
          width: 3, borderRadius: 2,
          background: active ? color : 'var(--border-2)',
          height: `${active ? 14 + Math.sin(i * 0.8) * 12 + Math.cos(i * 0.5) * 8 : 4 + Math.sin(i * 1.1) * 3}px`,
          animation: active ? `wave-bar ${0.5 + (i % 5) * 0.12}s ease-in-out infinite` : 'none',
          animationDelay: `${i * 0.035}s`,
          transition: 'background 0.3s, height 0.4s',
        }} />
      ))}
    </div>
  )
}

/* ── ConfidenceBar ───────────────────────────────────────────────────────── */
export function ConfidenceBar({ fakeProbability, animate = true }) {
  const pct = Math.round(fakeProbability * 100)
  const hue = Math.round(120 - fakeProbability * 120)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: 'var(--real)', fontFamily: 'var(--font-mono)' }}>REAL {100 - pct}%</span>
        <span style={{ fontSize: 12, color: 'var(--fake)', fontFamily: 'var(--font-mono)' }}>FAKE {pct}%</span>
      </div>
      <div style={{ height: 8, background: 'var(--bg-3)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, height: '100%',
          width: `${100 - pct}%`,
          background: `hsl(${hue}, 65%, 42%)`,
          borderRadius: 4,
          animation: animate ? 'bar-fill 0.8s cubic-bezier(0.4,0,0.2,1) forwards' : 'none',
          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  )
}

/* ── ResultCard ──────────────────────────────────────────────────────────── */
export function ResultCard({ result, type = 'audio' }) {
  if (!result) return null
  const isFake = result.label === 'fake'
  const pct = Math.round((isFake ? result.fake_prob : result.real_prob) * 100)

  return (
    <div style={{
      border: `1px solid ${isFake ? 'rgba(220,38,38,0.3)' : 'rgba(22,163,74,0.3)'}`,
      borderRadius: 'var(--radius)',
      padding: '24px',
      background: isFake ? 'rgba(220,38,38,0.05)' : 'rgba(22,163,74,0.05)',
      animation: 'fadeUp 0.4s ease forwards',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.15em',
            color: isFake ? 'var(--fake)' : 'var(--real)', marginBottom: 6,
          }}>
            {type === 'audio' ? 'AUDIO ANALYSIS RESULT' : 'IMAGE ANALYSIS RESULT'}
          </div>
          <div style={{
            fontSize: 36, fontWeight: 600, lineHeight: 1,
            color: isFake ? 'var(--fake)' : 'var(--real)',
          }}>
            {isFake ? 'FAKE' : 'REAL'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 6 }}>
            {pct}% confidence · {isFake ? (type === 'audio' ? 'AI-generated speech detected' : 'AI-generated image detected') : 'Appears to be authentic'}
          </div>
        </div>
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: isFake ? 'var(--fake-dim)' : 'var(--real-dim)',
          border: `1px solid ${isFake ? 'rgba(220,38,38,0.3)' : 'rgba(22,163,74,0.3)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
          flexShrink: 0,
        }}>
          {isFake ? '⚠' : '✓'}
        </div>
      </div>

      <ConfidenceBar fakeProbability={result.fake_prob} />

      {isFake && (
        <div style={{
          marginTop: 16, padding: '12px 16px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.2)',
          fontSize: 13, color: '#FCA5A5', lineHeight: 1.6,
        }}>
          ⚠ This {type === 'audio' ? 'audio' : 'image'} shows strong indicators of AI generation.
          {type === 'audio' ? ' If received during a call, consider hanging up and verifying through another channel.' : ' Verify the source before sharing or acting on this content.'}
        </div>
      )}
    </div>
  )
}

/* ── DropZone ────────────────────────────────────────────────────────────── */
export function DropZone({ accept, onFile, file, children, disabled }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) onFile(f)
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        border: `1.5px dashed ${dragging ? 'var(--accent)' : file ? 'var(--border-2)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)',
        padding: '40px 24px',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: dragging ? 'var(--accent-dim)' : 'var(--bg-card)',
        transition: 'all 0.2s',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <input
        ref={inputRef} type="file" accept={accept}
        style={{ display: 'none' }}
        onChange={e => onFile(e.target.files[0])}
      />
      {children}
    </div>
  )
}

/* ── HistoryItem ─────────────────────────────────────────────────────────── */
export function HistoryItem({ item, thumbnail }) {
  const isFake = item.result.label === 'fake'
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 14px', borderRadius: 'var(--radius-sm)',
      background: 'var(--bg-card)', border: '1px solid var(--border)',
    }}>
      {thumbnail && (
        <img src={thumbnail} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
      )}
      {!thumbnail && (
        <div style={{
          width: 36, height: 36, borderRadius: 6, background: 'var(--bg-3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
        }}>🎵</div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {item.filename}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-2)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
          <span style={{ color: isFake ? 'var(--fake)' : 'var(--real)' }}>{isFake ? 'FAKE' : 'REAL'}</span>
          {' · '}{Math.round((isFake ? item.result.fake_prob : item.result.real_prob) * 100)}% · {item.time}
        </div>
      </div>
    </div>
  )
}

/* ── Btn ─────────────────────────────────────────────────────────────────── */
export function Btn({ children, onClick, disabled, variant = 'primary', style: s = {} }) {
  const styles = {
    primary: {
      background: 'var(--accent)', color: '#fff', border: 'none',
    },
    ghost: {
      background: 'transparent', color: 'var(--text-2)',
      border: '1px solid var(--border-2)',
    },
    danger: {
      background: 'var(--fake-dim)', color: 'var(--fake)',
      border: '1px solid rgba(220,38,38,0.3)',
    },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '11px 24px', borderRadius: 'var(--radius-sm)',
        fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-body)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'all 0.15s',
        ...styles[variant],
        ...s,
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.opacity = '0.85' }}
      onMouseLeave={e => { if (!disabled) e.currentTarget.style.opacity = '1' }}
    >
      {children}
    </button>
  )
}
