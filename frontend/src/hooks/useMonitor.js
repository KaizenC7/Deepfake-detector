/**
 * useMonitor.js
 *
 * Every CHUNK_MS ms a fresh MediaRecorder captures audio and POSTs it to
 * /predict. Results accumulate in `chunks` regardless of label so the UI
 * always shows activity. Alert fires after ALERT_THRESHOLD *consecutive*
 * fake results.
 */

import { useState, useRef, useCallback } from 'react'
import { predictAudio } from '../lib/api'

export const CHUNK_MS        = 3000
export const ALERT_THRESHOLD = 2

export function useMonitor(onAlert) {
  const [state,           setState]           = useState('idle')
  const [chunks,          setChunks]          = useState([])   // ALL results, not just fakes
  const [liveResult,      setLiveResult]      = useState(null)
  const [consecutiveFake, setConsecutiveFake] = useState(0)
  const [chunkCount,      setChunkCount]      = useState(0)
  const [elapsed,         setElapsed]         = useState(0)
  const [error,           setError]           = useState(null)
  const [processing,      setProcessing]      = useState(false) // true while a chunk is in-flight

  const streamRef   = useRef(null)
  const intervalRef = useRef(null)
  const timerRef    = useRef(null)
  const consecRef   = useRef(0)
  const stateRef    = useRef('idle')
  const idxRef      = useRef(0)

  const stopAll = useCallback(() => {
    clearInterval(intervalRef.current)
    clearInterval(timerRef.current)
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
  }, [])

  const sendChunk = useCallback(async (blob, mimeType) => {
    // Determine extension from mimeType so backend format detection works
    const ext  = mimeType.includes('webm') ? '.webm'
               : mimeType.includes('ogg')  ? '.ogg'
               : mimeType.includes('mp4')  ? '.mp4'
               : '.webm'
    const name = `chunk_${idxRef.current++}${ext}`
    const file = new File([blob], name, { type: mimeType })

    setProcessing(true)
    try {
      const data = await predictAudio(file)

      setLiveResult(data)
      setChunkCount(c => c + 1)
      // Keep last 10 chunks — shown as a scrolling strip
      setChunks(prev => [...prev, { ...data, idx: idxRef.current }].slice(-10))

      // Consecutive fake counter
      if (data.label === 'fake') {
        consecRef.current += 1
      } else {
        consecRef.current = 0
      }
      setConsecutiveFake(consecRef.current)

      if (consecRef.current >= ALERT_THRESHOLD && stateRef.current === 'listening') {
        stateRef.current = 'alert'
        setState('alert')
        stopAll()
        onAlert?.(data)
      }
    } catch (err) {
      // Show the error in the chunk strip so the user knows something went wrong
      setChunks(prev => [...prev, {
        label: 'error',
        fake_prob: 0,
        real_prob: 0,
        confidence: 0,
        is_fake: false,
        _error: err.message,
        idx: idxRef.current,
      }].slice(-10))
      setChunkCount(c => c + 1)
      console.warn('Chunk failed:', err.message)
    } finally {
      setProcessing(false)
    }
  }, [stopAll, onAlert])

  const start = useCallback(async () => {
    setError(null)
    setChunks([])
    setLiveResult(null)
    setConsecutiveFake(0)
    setChunkCount(0)
    setElapsed(0)
    setProcessing(false)
    consecRef.current = 0
    idxRef.current    = 0

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const startChunk = () => {
        if (!streamRef.current) return
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : ''
        const rec   = new MediaRecorder(streamRef.current, mimeType ? { mimeType } : {})
        const parts = []
        rec.ondataavailable = e => { if (e.data.size > 0) parts.push(e.data) }
        rec.onstop = () => {
          const blob = new Blob(parts, { type: rec.mimeType || 'audio/webm' })
          sendChunk(blob, rec.mimeType || 'audio/webm')
        }
        rec.start()
        setTimeout(() => { if (rec.state === 'recording') rec.stop() }, CHUNK_MS)
      }

      startChunk()
      intervalRef.current = setInterval(startChunk, CHUNK_MS)
      timerRef.current    = setInterval(() => setElapsed(s => s + 1), 1000)
      stateRef.current    = 'listening'
      setState('listening')
    } catch {
      setError('Microphone access denied. Please allow mic permissions and try again.')
    }
  }, [sendChunk])

  const stop = useCallback(() => {
    stopAll()
    stateRef.current = 'stopped'
    setState('stopped')
  }, [stopAll])

  const reset = useCallback(() => {
    stopAll()
    stateRef.current = 'idle'
    setState('idle')
    setChunks([])
    setLiveResult(null)
    setConsecutiveFake(0)
    setChunkCount(0)
    setElapsed(0)
    setError(null)
    setProcessing(false)
    consecRef.current = 0
  }, [stopAll])

  return {
    state, chunks, liveResult, consecutiveFake,
    chunkCount, elapsed, error, processing,
    start, stop, reset,
    ALERT_THRESHOLD,
  }
}