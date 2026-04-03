import { Link } from 'react-router-dom'

const STATS = [
  { value: '99.7%', label: 'F1 on in-domain audio' },
  { value: '83.4%', label: 'Cross-domain F1' },
  { value: '0.25%', label: 'Equal Error Rate' },
  { value: '<2s',   label: 'Detection latency' },
]

const FEATURES = [
  {
    icon: '🎙',
    title: 'Audio deepfake detection',
    desc: 'Upload a voice clip or monitor a live call. RawNetLite processes raw waveforms end-to-end — no spectrogram, no preprocessing.',
    link: '/audio',
    cta: 'Try audio detection',
  },
  {
    icon: '🖼',
    title: 'Image deepfake detection',
    desc: 'Drop any image — from a news article, social post, or WhatsApp message — and get an instant AI-generation verdict.',
    link: '/image',
    cta: 'Try image detection',
  },
  {
    icon: '🧩',
    title: 'Chrome extension',
    desc: 'One click to detect any image on the page or monitor your browser tab audio in real time. Works on YouTube, Meet, Zoom.',
    link: '/extension',
    cta: 'Install extension',
  },
]

const HOW = [
  { step: '01', title: 'Upload or stream', desc: 'Drop a file, paste a URL, or open a live call.' },
  { step: '02', title: 'Model analyzes', desc: 'RawNetLite runs inference in under 2 seconds on CPU.' },
  { step: '03', title: 'Get a verdict', desc: 'Real or Fake — with a confidence score and an explanation.' },
]

export default function Landing() {
  return (
    <div>
      {/* ── Hero ── */}
      <section style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
        {/* Grid background */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          backgroundImage: 'linear-gradient(rgba(37,99,235,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 30%, transparent 100%)',
        }} />
        {/* Glow orb */}
        <div style={{
          position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 300, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(37,99,235,0.18) 0%, transparent 70%)',
          zIndex: 0,
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 14px', borderRadius: 20,
            border: '1px solid rgba(37,99,235,0.35)', background: 'rgba(37,99,235,0.1)',
            fontSize: 12, color: '#93B4FF', marginBottom: 32,
            fontFamily: 'var(--font-mono)', letterSpacing: '0.05em',
            animation: 'fadeIn 0.6s ease forwards',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#60A5FA', animation: 'pulse-dot 2s ease infinite' }} />
            Powered by RawNetLite — end-to-end deepfake detection
          </div>

          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 600,
            lineHeight: 1.08, letterSpacing: '-0.03em', marginBottom: 24,
            animation: 'fadeUp 0.7s 0.1s ease both',
          }}>
            Detect deepfakes<br />
            <span style={{
              background: 'linear-gradient(135deg, #60A5FA, #2563EB)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>before they fool you</span>
          </h1>

          <p style={{
            fontSize: 18, color: 'var(--text-2)', maxWidth: 560,
            margin: '0 auto 40px', lineHeight: 1.7,
            animation: 'fadeUp 0.7s 0.2s ease both',
          }}>
            Real-time audio and image deepfake detection for everyone.
            No technical knowledge required — just upload and get an answer.
          </p>

          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap',
            animation: 'fadeUp 0.7s 0.3s ease both',
          }}>
            <Link to="/audio" style={{
              padding: '14px 32px', borderRadius: 'var(--radius-sm)', fontSize: 15, fontWeight: 500,
              background: 'var(--accent)', color: '#fff', transition: 'all 0.2s',
              animation: 'glow-pulse 3s ease infinite',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.4)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
            >
              Try audio detection →
            </Link>
            <Link to="/extension" style={{
              padding: '14px 32px', borderRadius: 'var(--radius-sm)', fontSize: 15,
              border: '1px solid var(--border-2)', color: 'var(--text-2)', transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-1)'; e.currentTarget.style.borderColor = 'var(--border-2)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-2)' }}
            >
              Get the extension
            </Link>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                padding: '32px 24px', textAlign: 'center',
                background: 'var(--bg-card)',
                borderRight: i < 3 ? '1px solid var(--border)' : 'none',
              }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 32, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '0 0 100px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 12 }}>CAPABILITIES</div>
            <h2 style={{ fontSize: 36, fontWeight: 600, letterSpacing: '-0.02em' }}>Everything you need to stay safe</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{
                padding: '32px', borderRadius: 'var(--radius)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                transition: 'border-color 0.2s, transform 0.2s',
                display: 'flex', flexDirection: 'column',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.transform = 'translateY(-4px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ fontSize: 32, marginBottom: 20 }}>{f.icon}</div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, letterSpacing: '-0.01em' }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, flex: 1, marginBottom: 24 }}>{f.desc}</p>
                <Link to={f.link} style={{
                  fontSize: 13, fontWeight: 500, color: 'var(--accent)',
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                }}>
                  {f.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 12 }}>HOW IT WORKS</div>
            <h2 style={{ fontSize: 36, fontWeight: 600, letterSpacing: '-0.02em' }}>Three steps. Under two seconds.</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0, position: 'relative' }}>
            {HOW.map((h, i) => (
              <div key={i} style={{ padding: '0 40px', textAlign: 'center', position: 'relative' }}>
                {i < 2 && <div style={{ position: 'absolute', top: 24, right: 0, width: '50%', height: 1, background: 'linear-gradient(90deg, var(--border-2), transparent)' }} />}
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 48, fontWeight: 700, color: 'var(--border-2)', marginBottom: 16, lineHeight: 1 }}>{h.step}</div>
                <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 10 }}>{h.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7 }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Scam warning callout ── */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <div style={{
            padding: '40px 48px', borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, rgba(220,38,38,0.08), rgba(37,99,235,0.08))',
            border: '1px solid rgba(220,38,38,0.2)',
            display: 'flex', alignItems: 'center', gap: 40, flexWrap: 'wrap',
          }}>
            <div style={{ fontSize: 48, flexShrink: 0 }}>🚨</div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 22, fontWeight: 600, marginBottom: 10, letterSpacing: '-0.01em' }}>
                Voice cloning scams are rising
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 0 }}>
                Scammers clone voices of family members to demand money over calls. If you receive an unexpected call from a "relative" in distress — use our Live Monitor to verify the voice in real time before transferring any money.
              </p>
            </div>
            <Link to="/audio" style={{
              padding: '12px 24px', borderRadius: 'var(--radius-sm)',
              background: 'var(--fake)', color: '#fff', fontSize: 14, fontWeight: 500,
              flexShrink: 0, transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Use Live Monitor
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
