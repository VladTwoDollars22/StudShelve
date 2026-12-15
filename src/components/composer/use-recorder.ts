"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_AUDIO_SECONDS } from "@/lib/parse/schema";

/** RMS level (0..1) a sample must reach to count as voice. */
const VOICE_RMS = 0.02;
/** How much voice is needed before we send anything: ~0.3 s in total. */
const MIN_VOICE_MS = 300;
const SAMPLE_EVERY_MS = 50;

export type Recording = { blob: Blob; durationSec: number; heardVoice: boolean };

export type RecorderError = "unsupported" | "insecure" | "denied" | "no-mic" | "failed";

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  // Chrome/Android/desktop → webm; iPhone Safari → mp4.
  for (const type of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return undefined;
}

/**
 * Microphone recording with a live level meter.
 * Audio stays in memory only; nothing is written to disk or storage.
 */
export function useRecorder(onDone: (rec: Recording) => void) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const stop = useCallback(() => {
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }, []);

  const start = useCallback(async (): Promise<RecorderError | null> => {
    if (recorderRef.current) return null;
    if (!window.isSecureContext) return "insecure";
    const mimeType = pickMimeType();
    if (!navigator.mediaDevices?.getUserMedia || !mimeType) return "unsupported";

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError" || name === "SecurityError") return "denied";
      if (name === "NotFoundError" || name === "OverconstrainedError") return "no-mic";
      return "failed";
    }

    // Level meter: counts how long the input is louder than VOICE_RMS.
    const audioCtx = new AudioContext();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    audioCtx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    let voiceMs = 0;
    const startedAt = performance.now();

    const meter = window.setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      if (rms > VOICE_RMS) voiceMs += SAMPLE_EVERY_MS;
      setLevel(Math.min(1, rms * 8));
      const secs = (performance.now() - startedAt) / 1000;
      setElapsed(secs);
      if (secs >= MAX_AUDIO_SECONDS) stop();
    }, SAMPLE_EVERY_MS);

    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream, { mimeType });
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    rec.onstop = () => {
      const durationSec = Math.min((performance.now() - startedAt) / 1000, MAX_AUDIO_SECONDS);
      cleanupRef.current?.();
      const blob = new Blob(chunks, { type: rec.mimeType || mimeType });
      onDoneRef.current({ blob, durationSec, heardVoice: voiceMs >= MIN_VOICE_MS });
    };

    cleanupRef.current = () => {
      window.clearInterval(meter);
      stream.getTracks().forEach((t) => t.stop());
      audioCtx.close().catch(() => {});
      recorderRef.current = null;
      cleanupRef.current = null;
      setRecording(false);
      setLevel(0);
    };

    recorderRef.current = rec;
    rec.start();
    setElapsed(0);
    setRecording(true);
    return null;
  }, [stop]);

  /** Stop without sending (e.g. component unmount). */
  const cancel = useCallback(() => {
    const rec = recorderRef.current;
    if (rec) {
      rec.onstop = null;
      if (rec.state !== "inactive") rec.stop();
    }
    cleanupRef.current?.();
  }, []);

  useEffect(() => cancel, [cancel]);

  return { recording, elapsed, level, start, stop, cancel };
}
