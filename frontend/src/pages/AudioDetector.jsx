import { useState, useRef, useEffect } from 'react'
import { Btn, DropZone, ResultCard, StatusDot, WaveformBars, ConfidenceBar, HistoryItem } from '../components/shared'
import { useMonitor } from '../hooks/useMonitor'
import { predictAudio, checkAudioHealth } from '../lib/api'

const SUPPORTED = ['.wav', '.mp3', '.flac', '.ogg', '.m4a']
const CHUNK_MS_LABEL = '3s'

function ChunkStrip({ chunks }) {
  if (!chunks.length) return null
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)', marginBottom: 8 }}>CHUNK HISTORY (newest →)</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {chunks.map((c, i) => {
          const isFake = c.label === 'fake'
          return (
            <div key={i} title={`Chunk ${i + 1}: ${c.label} · ${Math.round(c.fake_prob * 100)}% fake`} style={{
              width: 32, height: 32, borderRadius: 8,
              background: isFake ? 'var(--fake-dim)' : 'var(--real-dim)',
              border: `1px solid ${isFake ? 'rgba(220,38,38,0.3)' : 'rgba(22,163,74,0.3)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontFamily: 'var(--font-mono)', color: isFake ? 'var(--fake)' : 'var(--real)',
            }}>
              {isFake ? '✗' : '✓'}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function MonitorPanel({ modelReady, onHistoryAdd }) {
  const monitor = useMonitor((result) => {
    onHistoryAdd({ filename: 'Live monitor session', result, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
  })

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const isListening = monitor.state === 'listening'

  if (monitor.state === 'alert') {
    return (
      <div>
        <style>{`@keyframes alert-pulse { 0%,100%{opacity:1} 50%{opacity:0.65} }`}</style>
        <div style={{
          border: '1px solid rgba(220,38,38,0.5)', borderRadius: 'var(--radius)',
          padding: '28px', background: 'rgba(220,38,38,0.06)',
          animation: 'alert-pulse 1s ease-in-out 4',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 36 }}>🚨</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--fake)' }}>AI voice detected</div>
              <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>
                {monitor.consecutiveFake} consecutive chunks classified as fake
              </div>
            </div>
          </div>
          <div style={{
            padding: '14px 16px', borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-3)', border: '1px solid var(--border)',
            fontSize: 13, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 16,
          }}>
            The voice on this call has been flagged as AI-generated multiple times in a row. If you weren't expecting an automated call, consider <strong style={{ color: 'var(--text-1)' }}>hanging up</strong> and calling back on a number you already know.
          </div>
          {monitor.liveResult && <ConfidenceBar fakeProbability={monitor.liveResult.fake_prob} animate={false} />}
          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={monitor.reset} style={{ flex: 1 }}>Dismiss</Btn>
            <Btn onClick={monitor.start} style={{ flex: 1 }}>Monitor again</Btn>
          </div>
        </div>
        <ChunkStrip chunks={monitor.chunks} />
      </div>
    )
  }

  if (monitor.state === 'idle') {
    return (
      <div style={{
        border: '1.5px dashed var(--border)', borderRadius: 'var(--radius)',
        padding: '48px 32px', textAlign: 'center',
      }}>
        <div style={{ fontSize: 44, marginBottom: 16 }}>📡</div>
        <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 10 }}>Live call monitoring</div>
        <div style={{ fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, maxWidth: 420, margin: '0 auto 24px' }}>
          Put your phone on speaker or take a video call on this device. The mic picks up the other voice and analyzes it every {CHUNK_MS_LABEL}. Two consecutive fake detections triggers an alert.
        </div>
        <div style={{
          display: 'inline-flex', gap: 20, padding: '10px 20px',
          borderRadius: 20, border: '1px solid var(--border)', background: 'var(--bg-card)',
          fontSize: 12, color: 'var(--text-3)', fontFamily: 'var(--font-mono)',
          marginBottom: 24,
        }}>
          <span>3s chunks</span><span>·</span><span>majority voting</span><span>·</span><span>no audio stored</span>
        </div>
        {monitor.error && (
          <div style={{ marginBottom: 16, padding: '12px', borderRadius: 'var(--radius-sm)', background: 'var(--fake-dim)', fontSize: 13, color: '#FCA5A5' }}>
            {monitor.error}
          </div>
        )}
        <div>
          <Btn onClick={monitor.start} disabled={!modelReady} variant="danger" style={{ padding: '12px 36px' }}>
            Start monitoring
          </Btn>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{
        border: `1px solid ${isListening ? 'rgba(37,99,235,0.3)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)', padding: '24px',
        background: isListening ? 'rgba(37,99,235,0.04)' : 'var(--bg-card)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: isListening ? 'var(--fake)' : 'var(--text-3)',
              animation: isListening ? 'pulse-dot 1s ease infinite' : 'none',
            }} />
            <span style={{ fontSize: 14, fontWeight: 500 }}>{isListening ? 'Monitoring…' : 'Stopped'}</span>
          </div>
          <div style={{ display: 'flex', gap: 16, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-2)' }}>
            <span>{fmtTime(monitor.elapsed)}</span>
            <span>{monitor.chunkCount} chunks</span>
          </div>
        </div>

        <WaveformBars
          active={isListening}
          color={monitor.consecutiveFake > 0 ? 'var(--fake)' : 'var(--accent)'}
        />

        {monitor.liveResult && (
          <div style={{ marginTop: 16 }}>
            <ConfidenceBar fakeProbability={monitor.liveResult.fake_prob} animate={false} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-2)', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
              <span>
                Latest: <span style={{ color: monitor.liveResult.label === 'fake' ? 'var(--fake)' : 'var(--real)' }}>
                  {monitor.liveResult.label.toUpperCase()}
                </span>
              </span>
              <span>
                Consecutive fake: <span style={{ color: monitor.consecutiveFake > 0 ? 'var(--fake)' : 'var(--text-2)' }}>
                  {monitor.consecutiveFake} / {monitor.ALERT_THRESHOLD}
                </span>
              </span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          {isListening ? (
            <Btn variant="danger" onClick={monitor.stop} style={{ flex: 1 }}>Stop monitoring</Btn>
          ) : (
            <>
              <Btn onClick={monitor.start} style={{ flex: 1 }}>Monitor again</Btn>
              <Btn variant="ghost" onClick={monitor.reset}>Reset</Btn>
            </>
          )}
        </div>
      </div>
      <ChunkStrip chunks={monitor.chunks} />
      <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-3)', lineHeight: 1.6 }}>
        Alert fires after {monitor.ALERT_THRESHOLD} consecutive fake chunks to reduce false positives from background noise.
      </div>
    </div>
  )
}

export default function AudioDetector() {
  const [tab, setTab] = useState('upload')
  const [file, setFile] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [modelStatus, setModelStatus] = useState('checking')
  const [recording, setRecording] = useState(false)
  const [recSecs, setRecSecs] = useState(0)

  const recRef = useRef(null)
  const recChunks = useRef([])
  const recTimer = useRef(null)
  const fileInput = useRef()

  useEffect(() => {
    checkAudioHealth()
      .then(d => setModelStatus(d.model_loaded ? 'ready' : 'missing'))
      .catch(() => setModelStatus('missing'))
  }, [])

  const addHistory = (item) => setHistory(h => [item, ...h].slice(0, 5))

  const analyze = async (f) => {
    setAnalyzing(true); setResult(null); setError(null)
    try {
      const data = await predictAudio(f)
      setResult(data)
      addHistory({ filename: f.name, result: data, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) })
      // Reset file after successful analysis in upload tab
      if (tab === 'upload') {
        setTimeout(() => setFile(null), 500)  // Small delay for better UX
      }
    } catch (e) { setError(e.message) }
    finally { setAnalyzing(false) }
  }

  const handleFile = (f) => {
    if (!f) return
    const ext = '.' + f.name.split('.').pop().toLowerCase()
    if (!SUPPORTED.includes(ext)) { setError(`Unsupported format: ${SUPPORTED.join(' ')}`); return }
    setFile(f); setResult(null); setError(null)
  }

  const startRec = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      recChunks.current = []
      recRef.current = new MediaRecorder(stream)
      recRef.current.ondataavailable = e => { if (e.data.size > 0) recChunks.current.push(e.data) }
      recRef.current.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        const blob = new Blob(recChunks.current, { type: 'audio/webm' })
        setFile(new File([blob], `recording_${Date.now()}.webm`))
        setResult(null)
      }
      recRef.current.start()
      setRecording(true); setRecSecs(0)
      recTimer.current = setInterval(() => setRecSecs(s => s + 1), 1000)
    } catch { setError('Microphone access denied.') }
  }
  const stopRec = () => {
    recRef.current?.stop()
    clearInterval(recTimer.current)
    setRecording(false)
  }

  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const TABS = [{ id: 'upload', label: 'Upload file' }, { id: 'record', label: 'Record clip' }, { id: 'monitor', label: 'Live monitor', badge: 'LIVE' }]

  return (
    <div style={{ padding: '48px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>Audio Detection</h1>
            <StatusDot status={modelStatus} />
          </div>
          <p style={{ fontSize: 15, color: 'var(--text-2)', maxWidth: 560 }}>
            Upload a voice file, record a clip, or monitor a live call to detect AI-generated speech.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>
          {/* Left */}
          <div>
            {/* Tabs */}
            <div style={{
              display: 'flex', gap: 2, padding: 4,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)', marginBottom: 24, width: 'fit-content',
            }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => { setTab(t.id); setFile(null); setResult(null); setError(null) }} style={{
                  padding: '7px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontSize: 13, fontWeight: 500,
                  background: tab === t.id ? 'var(--bg-3)' : 'transparent',
                  color: tab === t.id ? (t.id === 'monitor' ? 'var(--fake)' : 'var(--text-1)') : 'var(--text-2)',
                  transition: 'all 0.15s', display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {t.label}
                  {t.badge && (
                    <span style={{
                      fontSize: 9, padding: '2px 5px', borderRadius: 6, fontFamily: 'var(--font-mono)',
                      background: 'var(--fake-dim)', color: 'var(--fake)', letterSpacing: '0.05em',
                    }}>{t.badge}</span>
                  )}
                </button>
              ))}
            </div>

            {/* Upload tab */}
            {tab === 'upload' && (
              <>
                <DropZone accept={SUPPORTED.join(',')} onFile={handleFile} file={file}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>{file ? '🎵' : '📂'}</div>
                  {file ? (
                    <>
                      <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{file.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{(file.size / 1024).toFixed(1)} KB · Click to change</div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>Drop audio file here</div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>{SUPPORTED.join('  ·  ')}</div>
                    </>
                  )}
                </DropZone>
                {file && (
                  <div style={{ marginTop: 12 }}>
                    <Btn onClick={() => analyze(file)} disabled={analyzing || modelStatus !== 'ready'} style={{ width: '100%' }}>
                      {analyzing ? 'Analyzing…' : 'Analyze audio'}
                    </Btn>
                  </div>
                )}
              </>
            )}

            {/* Record tab */}
            {tab === 'record' && (
              <>
                <div style={{
                  border: '1px solid var(--border)', borderRadius: 'var(--radius)',
                  padding: '40px 24px', textAlign: 'center', background: 'var(--bg-card)',
                }}>
                  {recording ? (
                    <>
                      <WaveformBars active count={40} />
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 32, color: 'var(--fake)', margin: '20px 0', fontVariantNumeric: 'tabular-nums' }}>{fmtTime(recSecs)}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>Recording… stop when done</div>
                      <Btn variant="danger" onClick={stopRec}>Stop recording</Btn>
                    </>
                  ) : file ? (
                    <>
                      <div style={{ fontSize: 36, marginBottom: 12 }}>🎙</div>
                      <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{file.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 20 }}>Ready to analyze</div>
                      <Btn variant="ghost" onClick={startRec}>Record again</Btn>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: 44, marginBottom: 16 }}>🎙</div>
                      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Record a voice clip</div>
                      <div style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 24 }}>Capture audio from your mic to test for AI generation</div>
                      <Btn onClick={startRec}>Start recording</Btn>
                    </>
                  )}
                </div>
                {file && !recording && (
                  <div style={{ marginTop: 12 }}>
                    <Btn onClick={() => analyze(file)} disabled={analyzing || modelStatus !== 'ready'} style={{ width: '100%' }}>
                      {analyzing ? 'Analyzing…' : 'Analyze clip'}
                    </Btn>
                  </div>
                )}
              </>
            )}

            {/* Monitor tab */}
            {tab === 'monitor' && (
              <MonitorPanel modelReady={modelStatus === 'ready'} onHistoryAdd={addHistory} />
            )}

            {/* Analyzing */}
            {analyzing && (
              <div style={{
                marginTop: 16, padding: '16px 20px', borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)', background: 'var(--bg-card)',
                display: 'flex', alignItems: 'center', gap: 16,
              }}>
                <WaveformBars active count={20} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Processing audio</div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', fontFamily: 'var(--font-mono)' }}>resampling → normalize → inference</div>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{
                marginTop: 14, padding: '12px 16px', borderRadius: 'var(--radius-sm)',
                background: 'var(--fake-dim)', border: '1px solid rgba(220,38,38,0.3)',
                fontSize: 13, color: '#FCA5A5',
              }}>{error}</div>
            )}

            {/* Result */}
            {result && !analyzing && <div style={{ marginTop: 16 }}><ResultCard result={result} type="audio" /></div>}
          </div>

          {/* Right sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* How to use */}
            <div style={{ padding: '20px', borderRadius: 'var(--radius)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: 16 }}>
                {tab === 'monitor' ? 'HOW LIVE MONITOR WORKS' : 'SUPPORTED FORMATS'}
              </div>
              {tab === 'monitor' ? (
                [
                  ['📡', 'Put call on speaker or take it on this device'],
                  ['⏱', 'Audio is sliced into 3-second chunks automatically'],
                  ['🗳', `Alert fires after ${2} consecutive fake results`],
                  ['🚨', 'Warning fires mid-call with advice to hang up'],
                ].map(([icon, text]) => (
                  <div key={text} style={{ display: 'flex', gap: 10, marginBottom: 12, fontSize: 13, color: 'var(--text-2)' }}>
                    <span style={{ fontSize: 15 }}>{icon}</span>
                    <span>{text}</span>
                  </div>
                ))
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {SUPPORTED.map(f => (
                    <span key={f} style={{
                      fontFamily: 'var(--font-mono)', fontSize: 11, padding: '4px 10px',
                      borderRadius: 6, background: 'var(--bg-3)', border: '1px solid var(--border)',
                      color: 'var(--text-2)',
                    }}>{f}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Accuracy */}
            <div style={{ padding: '20px', borderRadius: 'var(--radius)', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: 16 }}>MODEL ACCURACY</div>
              {[
                { label: 'In-domain F1', pct: 99.7 },
                { label: 'Cross-domain F1', pct: 83.4 },
              ].map(({ label, pct }) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-2)', marginBottom: 6 }}>
                    <span>{label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>{pct}%</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--bg-3)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 2 }} />
                  </div>
                </div>
              ))}
            </div>

            {/* History */}
            {history.length > 0 && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.1em' }}>HISTORY</div>
                  <button onClick={() => setHistory([])} style={{ fontSize: 11, color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer' }}>Clear</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {history.map((item, i) => <HistoryItem key={i} item={item} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
