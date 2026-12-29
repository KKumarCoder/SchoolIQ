"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
} from "lucide-react";

type VoicePhase = "IDLE" | "LISTENING" | "THINKING" | "SPEAKING";

interface VoiceStatus {
  enabled: boolean;
  assistantName: string;
  scope: "MASTER_ADMIN" | "SCHOOL";
  schoolName: string;
  role: string;
  greeting: string;
}

interface PendingAction {
  label: string;
  description: string;
  payload: Record<string, unknown>;
}

type SpeechRecInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (e: {
    results: ArrayLike<{ isFinal?: boolean } & ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: (err?: { error?: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

export const AnvayVoiceAssistant: React.FC = () => {
  const router = useRouter();
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<VoicePhase>("IDLE");
  const [muted, setMuted] = useState(false);
  const [micPaused, setMicPaused] = useState(false);
  const [caption, setCaption] = useState("");
  const [userCaption, setUserCaption] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const openRef = useRef(false);
  const mutedRef = useRef(false);
  const micPausedRef = useRef(false);
  const recognitionRef = useRef<SpeechRecInstance | null>(null);
  const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const startListeningRef = useRef<() => void>(() => {});
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pickProfessionalFemaleVoice = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const preferredPatterns = [
      /neerja/i,
      /heera/i,
      /swara/i,
      /google uk english female/i,
      /google .*hindi/i,
      /samantha/i,
      /aria/i,
      /jenny/i,
      /zira/i,
      /female/i,
    ];

    for (const pattern of preferredPatterns) {
      const match = voices.find((v) => pattern.test(v.name));
      if (match) return match;
    }

    return (
      voices.find((v) => /^en-IN/i.test(v.lang)) ||
      voices.find((v) => /^hi-IN/i.test(v.lang)) ||
      voices.find((v) => /^en-/i.test(v.lang)) ||
      voices[0]
    );
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoice = () => {
      selectedVoiceRef.current = pickProfessionalFemaleVoice();
    };
    loadVoice();
    window.speechSynthesis.onvoiceschanged = loadVoice;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [pickProfessionalFemaleVoice]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    micPausedRef.current = micPaused;
  }, [micPaused]);

  useEffect(() => {
    let active = true;
    fetch("/api/v1/voice-ai/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.enabled) setStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    recognitionRef.current = null;
  }, []);

  const stopSpeaking = useCallback(() => {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }, []);

  const speakAndThen = useCallback(
    (text: string, onDone?: () => void) => {
      setCaption(text);
      if (restartTimerRef.current) {
        clearTimeout(restartTimerRef.current);
        restartTimerRef.current = null;
      }
      if (mutedRef.current || typeof window === "undefined" || !("speechSynthesis" in window)) {
        setPhase("IDLE");
        if (onDone) {
          restartTimerRef.current = setTimeout(onDone, 250);
        }
        return;
      }
      try {
        stopListening();
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voice = selectedVoiceRef.current || pickProfessionalFemaleVoice();
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang || "en-IN";
        } else {
          utter.lang = "en-IN";
        }
        utter.rate = 1.06;
        utter.pitch = 1.08;
        utter.volume = 1.0;
        setPhase("SPEAKING");
        const finish = () => {
          if (openRef.current && onDone) {
            restartTimerRef.current = setTimeout(onDone, 250);
          } else {
            setPhase("IDLE");
          }
        };
        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
      } catch {
        setPhase("IDLE");
        if (onDone) {
          restartTimerRef.current = setTimeout(onDone, 250);
        }
      }
    },
    [pickProfessionalFemaleVoice, stopListening]
  );

  const sendCommand = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      setUserCaption(text);
      setPendingAction(null);
      setPhase("THINKING");

      try {
        const res = await fetch("/api/v1/voice-ai/command", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        const data = await res.json().catch(() => ({}));
        const reply =
          data?.reply ||
          data?.message ||
          "Sorry, main samajh nahi paya. Ek baar phir boliye.";

        if (data?.pendingAction) {
          setPendingAction(data.pendingAction);
        }

        if (data?.navigateTo) {
          router.push(data.navigateTo);
        }

        speakAndThen(data?.speakText || reply, () => {
          if (!micPausedRef.current && openRef.current) {
            startListeningRef.current();
          } else {
            setPhase("IDLE");
          }
        });
      } catch {
        speakAndThen("Network error. Kripya dobara boliye.", () => {
          if (!micPausedRef.current && openRef.current) {
            startListeningRef.current();
          }
        });
      }
    },
    [router, speakAndThen]
  );

  const startListening = useCallback(() => {
    if (!openRef.current || micPausedRef.current) return;
    if (typeof window === "undefined") return;

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setCaption("Voice recognition Chrome ya Edge browser me chalta hai.");
      setPhase("IDLE");
      return;
    }

    stopSpeaking();
    stopListening();

    const rec = new SpeechRec();
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalTranscript = "";
    rec.onresult = (event) => {
      let interim = "";
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        const t = res?.[0]?.transcript || "";
        if (res?.isFinal) {
          finalTranscript += t;
        } else {
          interim += t;
        }
      }
      setUserCaption((finalTranscript || interim).trim());
    };

    rec.onerror = (err?: { error?: string }) => {
      const code = String(err?.error || "");
      if (code === "not-allowed" || code === "service-not-allowed") {
        setCaption("Mic permission allow karein (browser address bar lock icon se).");
        setMicPaused(true);
        setPhase("IDLE");
        return;
      }
      if (code === "no-speech" && openRef.current && !micPausedRef.current) {
        // Keep listening gracefully if user paused briefly
        restartTimerRef.current = setTimeout(() => {
          if (openRef.current && !micPausedRef.current) startListeningRef.current();
        }, 300);
        return;
      }
      setPhase("IDLE");
    };

    rec.onend = () => {
      recognitionRef.current = null;
      const spoken = finalTranscript.trim();
      if (spoken && openRef.current) {
        void sendCommand(spoken);
      } else if (openRef.current && !micPausedRef.current) {
        // Never stop listening while panel is open — auto-restart hands-free
        restartTimerRef.current = setTimeout(() => {
          if (openRef.current && !micPausedRef.current) {
            startListeningRef.current();
          }
        }, 250);
      } else {
        setPhase("IDLE");
      }
    };

    recognitionRef.current = rec;
    setPhase("LISTENING");
    try {
      rec.start();
    } catch {
      setPhase("IDLE");
    }
  }, [sendCommand, stopListening, stopSpeaking]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleOpen = () => {
    setOpen(true);
    setMicPaused(false);
    setPendingAction(null);
    setUserCaption("");
    const greeting =
      status?.greeting || "Namaste! Main Anvay AI hoon. Aap mujhse bol kar kuch bhi pooch sakte hain.";
    speakAndThen(greeting, () => {
      if (!micPausedRef.current && openRef.current) {
        startListeningRef.current();
      }
    });
  };

  const handleClose = () => {
    setOpen(false);
    setPhase("IDLE");
    stopListening();
    stopSpeaking();
    setPendingAction(null);
  };

  const handleOrbTap = () => {
    if (phase === "SPEAKING") {
      stopSpeaking();
      setMicPaused(false);
      startListening();
    } else if (phase === "LISTENING") {
      stopListening();
      setPhase("IDLE");
    } else if (phase === "IDLE") {
      setMicPaused(false);
      startListening();
    }
  };

  const confirmAction = async () => {
    if (!pendingAction) return;
    const action = pendingAction;
    setPendingAction(null);
    setPhase("THINKING");
    try {
      const res = await fetch("/api/v1/voice-ai/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload: action.payload }),
      });
      const data = await res.json().catch(() => ({}));
      speakAndThen(data?.speakText || data?.reply || "Done!", () => {
        if (!micPausedRef.current && openRef.current) {
          startListeningRef.current();
        }
      });
    } catch {
      speakAndThen("Action complete nahi ho paya.");
    }
  };

  if (!status?.enabled) return null;

  const phaseLabel =
    phase === "LISTENING"
      ? "Listening..."
      : phase === "THINKING"
        ? "Thinking..."
        : phase === "SPEAKING"
          ? "Speaking..."
          : "Tap orb to speak";

  return (
    <div className="print:hidden fixed bottom-20 right-4 z-50 lg:bottom-6 lg:right-6">
      {!open ? (
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Start Anvay AI Voice Mode"
          title="Talk to Anvay AI"
          className="group flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#06345C] via-[#0878D1] to-[#00A896] text-white shadow-xl ring-4 ring-sky-400/30 transition hover:scale-105 hover:shadow-2xl"
        >
          <Sparkles className="h-6 w-6 transition group-hover:rotate-12" />
        </button>
      ) : (
        <div className="flex w-[320px] max-w-[calc(100vw-2rem)] flex-col items-center overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#061838] via-[#07264D] to-[#06345C] px-5 py-6 text-white shadow-2xl">
          {/* Header */}
          <div className="flex w-full items-center justify-between">
            <div>
              <p className="text-sm font-extrabold tracking-tight">Anvay AI</p>
              <p className="text-[10.5px] font-medium text-sky-200/80">
                {status.scope === "MASTER_ADMIN" ? "Master Voice Console" : status.schoolName}
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-teal-300">
              LIVE VOICE
            </span>
          </div>

          {/* Animated Voice Orb */}
          <div className="relative my-8 flex items-center justify-center">
            {phase === "LISTENING" && (
              <>
                <span className="absolute h-36 w-36 animate-ping rounded-full bg-teal-400/20" />
                <span className="absolute h-32 w-32 animate-pulse rounded-full bg-sky-400/25" />
              </>
            )}
            {phase === "SPEAKING" && (
              <>
                <span className="absolute h-36 w-36 animate-pulse rounded-full bg-cyan-300/25" />
                <span className="absolute h-32 w-32 rounded-full bg-sky-400/20 blur-md" />
              </>
            )}
            {phase === "THINKING" && (
              <span className="absolute h-32 w-32 animate-spin rounded-full border-2 border-transparent border-t-teal-300 border-r-sky-400" />
            )}

            <button
              type="button"
              onClick={handleOrbTap}
              aria-label="Tap to speak or interrupt"
              className={`relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full shadow-2xl transition-transform duration-300 ${
                phase === "LISTENING"
                  ? "scale-105 bg-gradient-to-br from-teal-300 via-sky-400 to-blue-600"
                  : phase === "SPEAKING"
                    ? "scale-105 bg-gradient-to-br from-cyan-300 via-blue-400 to-indigo-600"
                    : phase === "THINKING"
                      ? "bg-gradient-to-br from-sky-500 to-indigo-700"
                      : "bg-gradient-to-br from-[#0878D1] to-[#00A896] hover:scale-105"
              }`}
            >
              <Sparkles className="h-9 w-9 text-white drop-shadow-md" />
            </button>
          </div>

          {/* Live Status & Spoken Captions */}
          <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
            {phaseLabel}
          </p>

          {userCaption && (
            <p className="mt-2 line-clamp-2 text-center text-[11px] font-medium text-sky-200/80">
              &ldquo;{userCaption}&rdquo;
            </p>
          )}

          {caption && (
            <p className="mt-2 line-clamp-3 min-h-[44px] text-center text-xs font-semibold leading-relaxed text-white/95">
              {caption}
            </p>
          )}

          {/* Optional 1-tap Confirm for Write Actions */}
          {pendingAction && (
            <button
              type="button"
              onClick={confirmAction}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-emerald-600"
            >
              <CheckCircle2 className="h-4 w-4" />
              {pendingAction.label}
            </button>
          )}

          {/* Minimal Voice Controls (ChatGPT Voice Mode Style) */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                const next = !micPaused;
                setMicPaused(next);
                if (next) {
                  stopListening();
                  setPhase("IDLE");
                } else {
                  startListening();
                }
              }}
              aria-label={micPaused ? "Resume Mic" : "Mute Mic"}
              className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition ${
                micPaused
                  ? "bg-white/15 text-rose-300 hover:bg-white/25"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {micPaused ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !muted;
                setMuted(next);
                if (next) stopSpeaking();
              }}
              aria-label={muted ? "Unmute Voice" : "Mute Voice"}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label="End Voice Session"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-rose-600 text-white shadow-lg transition hover:bg-rose-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
