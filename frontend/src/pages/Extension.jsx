const STORES = [
  { name: 'Chrome Web Store', status: 'Available', color: 'var(--real)', badge: 'Recommended', url: '#' },
  { name: 'Microsoft Edge Add-ons', status: 'Available', color: 'var(--real)', badge: null, url: '#' },
  { name: 'Firefox Add-ons', status: 'Coming soon', color: 'var(--warn)', badge: null, url: null },
]

const FEATURES = [
  {
    icon: '🎵',
    title: 'Tab audio detection',
    desc: 'Click the extension on any tab playing audio — YouTube, Zoom, Google Meet — and it monitors the tab audio stream directly.',
    badge: 'No mic needed',
  },
  {
    icon: '🖼',
    title: 'Right-click any image',
    desc: 'Right-click any image on any webpage and select "Check with DeepFake Detector" to analyze it instantly.',
    badge: null,
  },
  {
    icon: '🗳',
    title: 'Majority voting',
    desc: 'Last 5 audio chunks are voted on. 4 or more fake → FAKE. 4 or more real → REAL. 3/2 split → UNCERTAIN.',
    badge: null,
  },
  {
    icon: '📊',
    title: 'Live results in popup',
    desc: 'A 380×520 popup shows real-time verdicts, confidence scores, and the last 5 predictions as you browse.',
    badge: null,
  },
]

const STEPS = [
  { num: '1', title: 'Install from store', desc: 'Click the Chrome Web Store button below and hit "Add to Chrome".' },
  { num: '2', title: 'Pin the extension', desc: 'Click the puzzle piece icon in Chrome\'s toolbar and pin DeepFake Detector for quick access.' },
  { num: '3', title: 'Click to detect', desc: 'Open any site with audio or an image, click the extension icon, and select Audio or Image tab.' },
  { num: '4', title: 'Read the verdict', desc: 'See REAL, FAKE, or UNCERTAIN with a confidence score and chunk history.' },
]

export default function Extension() {
  return (
    <div style={{ padding: '48px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 32, alignItems: 'center', marginBottom: 64, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 14 }}>BROWSER EXTENSION</div>
            <h1 style={{ fontSize: 40, fontWeight: 600, letterSpacing: '-0.03em', marginBottom: 20 }}>
              Detect deepfakes anywhere in your browser
            </h1>
            <p style={{ fontSize: 15, color: 'var(--text-2)', lineHeight: 1.8, maxWidth: 520, marginBottom: 32 }}>
              The Chrome extension monitors tab audio directly — no mic needed, no speaker bleed. Right-click any image to check it. All analysis runs on your connection to our backend.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {STORES.map(s => (
                <a
                  key={s.name}
                  href={s.url || '#'}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '12px 20px', borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${s.url ? 'var(--border-2)' : 'var(--border)'}`,
                    background: s.url ? 'var(--bg-card)' : 'var(--bg-3)',
                    color: s.url ? 'var(--text-1)' : 'var(--text-3)',
                    fontSize: 13, fontWeight: 500, transition: 'all 0.15s',
                    cursor: s.url ? 'pointer' : 'default',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => { if (s.url) e.currentTarget.style.borderColor = 'var(--accent)' }}
                  onMouseLeave={e => { if (s.url) e.currentTarget.style.borderColor = 'var(--border-2)' }}
                >
                  <span style={{ fontSize: 16 }}>{s.name.includes('Chrome') ? '🌐' : s.name.includes('Edge') ? '🔷' : '🦊'}</span>
                  <span>{s.name}</span>
                  <span style={{
                    fontSize: 10, padding: '2px 7px', borderRadius: 10,
                    background: s.url ? 'var(--real-dim)' : 'rgba(217,119,6,0.1)',
                    color: s.url ? 'var(--real)' : 'var(--warn)',
                    fontFamily: 'var(--font-mono)', letterSpacing: '0.05em',
                  }}>{s.status}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Extension mockup */}
          <div style={{
            width: 220, flexShrink: 0,
            border: '1px solid var(--border-2)', borderRadius: 'var(--radius)',
            overflow: 'hidden', background: 'var(--bg-card)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          }}>
            {/* Popup header */}
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg-3)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 18, height: 18, borderRadius: 4, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}>🔍</div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700 }}>deepfake<span style={{ color: 'var(--accent)' }}>detector</span></span>
            </div>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)' }}>
              {['Audio', 'Image'].map((t, i) => (
                <div key={t} style={{ flex: 1, textAlign: 'center', padding: '8px', fontSize: 12, fontWeight: i === 0 ? 600 : 400, color: i === 0 ? 'var(--text-1)' : 'var(--text-3)', borderBottom: i === 0 ? '2px solid var(--accent)' : 'none' }}>{t}</div>
              ))}
            </div>
            {/* Fake result */}
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--fake)', animation: 'pulse-dot 1s ease infinite' }} />
                <span style={{ fontSize: 11, color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>MONITORING TAB</span>
              </div>
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--fake)' }}>FAKE</div>
                <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>91% confidence</div>
              </div>
              {/* Mini bar */}
              <div style={{ height: 4, background: 'var(--bg-3)', borderRadius: 2, overflow: 'hidden', marginBottom: 12 }}>
                <div style={{ height: '100%', width: '91%', background: 'var(--fake)', borderRadius: 2 }} />
              </div>
              {/* Chunk dots */}
              <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                {['real', 'real', 'fake', 'fake', 'fake'].map((l, i) => (
                  <div key={i} style={{ width: 20, height: 20, borderRadius: 4, background: l === 'fake' ? 'var(--fake-dim)' : 'var(--real-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: l === 'fake' ? 'var(--fake)' : 'var(--real)' }}>
                    {l === 'fake' ? '✗' : '✓'}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* How it works: browser-tab audio vs mic */}
        <div style={{
          padding: '28px 32px', borderRadius: 'var(--radius)',
          background: 'var(--accent-dim)', border: '1px solid rgba(37,99,235,0.25)',
          marginBottom: 64,
        }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)', letterSpacing: '0.1em', marginBottom: 12 }}>WHY THE EXTENSION IS BETTER THAN THE WEB APP FOR CALLS</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)', marginBottom: 8 }}>Web app (Live Monitor)</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>
                Uses <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: 12 }}>getUserMedia</code> — captures mic input. The caller's voice reaches the mic only after passing through your speaker, introducing ambient noise and room acoustics.
              </div>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 8 }}>Extension (Tab Monitor) ✓</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>
                Uses <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: 12 }}>getDisplayMedia</code> — taps the browser tab's audio stream directly. No mic, no noise, no room acoustics. Cleaner signal = better accuracy.
              </div>
            </div>
          </div>
        </div>

        {/* Features grid */}
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 8 }}>FEATURES</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 32 }}>Everything the extension does</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {FEATURES.map(f => (
              <div key={f.title} style={{
                padding: '24px', borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                display: 'flex', gap: 16,
              }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>{f.icon}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{f.title}</div>
                    {f.badge && (
                      <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 10, background: 'var(--real-dim)', color: 'var(--real)', fontFamily: 'var(--font-mono)' }}>{f.badge}</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Install steps */}
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 8 }}>INSTALLATION</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 32 }}>Up and running in 60 seconds</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ padding: '24px 20px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border)', position: 'relative' }}>
                {i < 3 && <div style={{ position: 'absolute', top: 34, right: -8, width: 16, height: 1, background: 'var(--border-2)', zIndex: 1 }} />}
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--border-2)', marginBottom: 16, lineHeight: 1 }}>{s.num}</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>{s.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Permissions explainer */}
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--text-3)', marginBottom: 8 }}>PERMISSIONS</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 24 }}>Why we request these permissions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { perm: 'activeTab', why: 'To access the current tab\'s audio stream when you click the extension icon.' },
              { perm: 'contextMenus', why: 'To add "Check with DeepFake Detector" to the right-click menu on images.' },
              { perm: 'storage', why: 'To save your last 5 predictions and settings locally in your browser.' },
              { perm: 'scripting', why: 'To inject the detection UI into the page when needed.' },
            ].map(({ perm, why }) => (
              <div key={perm} style={{
                display: 'flex', gap: 16, padding: '14px 20px',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', alignItems: 'flex-start',
              }}>
                <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--accent)', background: 'var(--accent-dim)', padding: '3px 8px', borderRadius: 6, flexShrink: 0, marginTop: 1 }}>{perm}</code>
                <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{why}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
