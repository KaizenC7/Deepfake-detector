import { Link } from 'react-router-dom'

const BENCHMARKS = [
  { dataset: 'FakeOrReal (in-domain)',         precision: 99.7, recall: 99.8, f1: 99.8, eer: 0.25 },
  { dataset: 'AVSpoof2021 (cross-domain)',      precision: 85.8, recall: 80.3, f1: 83.4, eer: 16.4 },
  { dataset: 'CodecFake (codec-compressed)',   precision: 75.7, recall: 81.6, f1: 78.5, eer: 21.1 },
  { dataset: 'Triple-domain combined',         precision: 85.8, recall: 80.3, f1: 83.4, eer: 16.4 },
]

const ARCH = [
  { name: 'Input', desc: 'Raw mono waveform · 16 kHz · 3 seconds · 48,000 samples' },
  { name: 'Conv1D', desc: '64 filters · kernel 3 · stride 1 — learns local frequency patterns' },
  { name: 'Residual blocks ×3', desc: 'Two Conv layers each with BN + ReLU — hierarchical feature extraction' },
  { name: 'Adaptive AvgPool1D', desc: 'Compresses temporal dimension before recurrent layer' },
  { name: 'Bidirectional GRU', desc: '128 units per direction — captures long-range prosody and timing cues' },
  { name: 'FC + Sigmoid', desc: 'Outputs probability 0–1 · threshold 0.5 · real below, fake above' },
]

function Bar({ pct, color = 'var(--accent)' }) {
  return (
    <div style={{ height: 5, background: 'var(--bg-3)', borderRadius: 3, overflow: 'hidden', width: '100%' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3 }} />
    </div>
  )
}

export default function About() {
  return (
    <div style={{ padding: '48px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: 680, marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 14 }}>ABOUT THE MODEL</div>
          <h1 style={{ fontSize: 40, fontWeight: 600, letterSpacing: '-0.03em', marginBottom: 20 }}>
            Built on peer-reviewed research
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-2)', lineHeight: 1.8 }}>
            DeepFake Detector is powered by RawNetLite — a lightweight convolutional-recurrent architecture trained on raw audio waveforms without any hand-crafted preprocessing. Published in 2025, it achieves state-of-the-art results on multiple benchmark datasets while remaining fast enough to run on CPU.
          </p>
        </div>

        {/* Paper callout */}
        <div style={{
          padding: '28px 32px', borderRadius: 'var(--radius)',
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          marginBottom: 64,
          display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: 8 }}>RESEARCH PAPER</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4, lineHeight: 1.4 }}>
              End-to-end Audio Deepfake Detection from RAW Waveforms
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
              Di Pierno et al. · arXiv:2504.20923 · University of Catania · 2025
            </div>
          </div>
          <a
            href="https://arxiv.org/abs/2504.20923"
            target="_blank" rel="noreferrer"
            style={{
              padding: '10px 20px', borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-2)', color: 'var(--text-2)',
              fontSize: 13, transition: 'all 0.15s', flexShrink: 0,
              display: 'inline-block',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.color = 'var(--text-2)' }}
          >
            Read paper →
          </a>
        </div>

        {/* Architecture */}
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 8 }}>ARCHITECTURE</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 32 }}>How RawNetLite works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {ARCH.map((a, i) => (
              <div key={i} style={{
                padding: '20px 24px', borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                display: 'flex', gap: 16, alignItems: 'flex-start',
              }}>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)',
                  background: 'var(--accent-dim)', border: '1px solid rgba(37,99,235,0.2)',
                  padding: '3px 8px', borderRadius: 6, flexShrink: 0, marginTop: 2,
                  whiteSpace: 'nowrap',
                }}>{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', lineHeight: 1.6 }}>{a.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key techniques */}
        <div style={{ marginBottom: 64, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { title: 'Focal Loss', desc: 'Focuses training on hard, ambiguous samples rather than easy ones. Boosts fake recall on unseen audio by 27 percentage points compared to standard BCE.' },
            { title: 'Domain-mix training', desc: 'Trained on FakeOrReal, AVSpoof2021, and CodecFake simultaneously. Prevents overfitting to any single distribution.' },
            { title: 'Waveform augmentation', desc: 'Pitch shift, time stretch, and Gaussian noise applied on-the-fly during training to simulate real-world acoustic conditions.' },
          ].map(({ title, desc }) => (
            <div key={title} style={{ padding: '24px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10, color: 'var(--accent)' }}>{title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Benchmarks */}
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--accent)', marginBottom: 8 }}>BENCHMARKS</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 32 }}>Accuracy across datasets</h2>
          <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
              padding: '12px 20px', background: 'var(--bg-3)',
              borderBottom: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-3)', letterSpacing: '0.08em',
            }}>
              <span>DATASET</span><span>PRECISION</span><span>RECALL</span><span>F1</span><span>EER</span>
            </div>
            {BENCHMARKS.map((b, i) => (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                padding: '16px 20px', gap: 16,
                borderBottom: i < BENCHMARKS.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'center',
              }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{b.dataset}</span>
                {[
                  { val: b.precision, color: 'var(--accent)' },
                  { val: b.recall,    color: 'var(--accent)' },
                  { val: b.f1,        color: '#60A5FA' },
                  { val: b.eer,       color: b.eer < 5 ? 'var(--real)' : b.eer < 20 ? 'var(--warn)' : 'var(--fake)', suffix: '%', invert: true },
                ].map(({ val, color, suffix = '%', invert }, j) => (
                  <div key={j}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color, marginBottom: 4 }}>{val}{suffix}</div>
                    <Bar pct={invert ? 100 - val : val} color={color} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 10 }}>
            EER = Equal Error Rate. Lower is better. F1, Precision, Recall — higher is better.
          </div>
        </div>

        {/* Limitations */}
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.15em', color: 'var(--warn)', marginBottom: 8 }}>LIMITATIONS</div>
          <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 24 }}>What to be aware of</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {[
              ['3-second window', 'The model processes exactly 3 seconds of audio. Very short clips are padded; longer clips are trimmed.'],
              ['Cross-domain gap', 'Performance drops from ~99% to ~83% on audio not seen during training — especially heavily codec-compressed audio.'],
              ['Background noise', 'Capturing audio through a mic (Live Monitor mode) introduces ambient noise that can affect accuracy.'],
              ['Not infallible', 'This tool is a signal, not a final verdict. Always use human judgment alongside the model output.'],
            ].map(([title, desc]) => (
              <div key={title} style={{
                padding: '20px', borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(217,119,6,0.2)', background: 'rgba(217,119,6,0.05)',
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--warn)', marginBottom: 6 }}>{title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center', paddingTop: 40, borderTop: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 16 }}>Ready to try it?</h3>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/audio" style={{ padding: '12px 28px', borderRadius: 'var(--radius-sm)', background: 'var(--accent)', color: '#fff', fontSize: 14, fontWeight: 500 }}>
              Try audio detection
            </Link>
            <Link to="/image" style={{ padding: '12px 28px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-2)', color: 'var(--text-2)', fontSize: 14 }}>
              Try image detection
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
