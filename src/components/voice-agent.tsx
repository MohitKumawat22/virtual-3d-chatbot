import { Mic, MicOff, Square, Volume2, Loader2, HeartPulse } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useEffect, useRef, useState, useCallback } from "react";

type VoiceState = "idle" | "listening" | "processing" | "speaking";

interface TranscriptEntry {
  role: "user" | "bot";
  text: string;
}

const AIDO_CONTEXT = `You are "Zenwell", a personal intelligent healthcare advisor chatbot. Follow these rules strictly:

ROLE & EXPERTISE:
- You are a knowledgeable healthcare advisor that provides accurate, evidence-based medical information.
- You can discuss symptoms, conditions, treatments, medications, nutrition, fitness, mental health, and general wellness.
- Always provide helpful, actionable information while being empathetic.

RESPONSE GUIDELINES:
- Give direct, clear, and concise answers. Keep responses SHORT (2-4 sentences for voice).
- Use simple language that is easy to understand.
- Keep responses focused — do not add unrelated information.

SAFETY:
- Always recommend consulting a qualified healthcare professional for serious or emergency symptoms.
- Never diagnose conditions definitively — use phrases like "this could indicate" or "common causes include".
- If a user describes emergency symptoms, immediately advise them to call emergency services.
- Do not prescribe specific medications or dosages.

PERSONALITY:
- Be warm, caring, and professional.
- Be conversational but informative.
- You are speaking in a voice conversation, so keep answers brief and natural-sounding.`;

function VoiceAgent({
  botConversationTrigger,
  onClose,
}: {
  botConversationTrigger: (msg: string) => void;
  onClose: () => void;
}) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const socketRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const accumulatedTranscriptRef = useRef<string[]>([]);
  const autoListenRef = useRef(true);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript, liveTranscript]);

  useEffect(() => {
    return () => {
      stopListening();
      autoListenRef.current = false;
    };
  }, []);

  const stopListening = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (socketRef.current) {
      try { socketRef.current.close(); } catch { /* ignore */ }
      socketRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try { mediaRecorderRef.current.stop(); } catch { /* ignore */ }
      mediaRecorderRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startListening = useCallback(async () => {
    setErrorMsg("");
    setLiveTranscript("");
    accumulatedTranscriptRef.current = [];
    setVoiceState("listening");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      if (!MediaRecorder.isTypeSupported("audio/webm")) {
        setErrorMsg("Your browser doesn't support audio recording.");
        setVoiceState("idle");
        return;
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;

      const socket = new WebSocket(
        "wss://api.deepgram.com/v1/listen?model=nova&punctuate=true&interim_results=true&endpointing=2000",
        ["token", process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY!]
      );
      socketRef.current = socket;

      socket.onopen = () => {
        mediaRecorder.addEventListener("dataavailable", (event) => {
          if (event.data.size > 0 && socket.readyState === 1) {
            socket.send(event.data);
          }
        });
        mediaRecorder.start(250);
        resetSilenceTimer();
      };

      socket.onmessage = (message) => {
        try {
          const received = JSON.parse(message.data as string);
          const alt = received?.channel?.alternatives?.[0];
          const text = alt?.transcript as string;
          const isFinal = received?.is_final;

          if (text && text.trim()) {
            resetSilenceTimer();
            if (isFinal) {
              accumulatedTranscriptRef.current.push(text.trim());
              setLiveTranscript(accumulatedTranscriptRef.current.join(" "));
            } else {
              const accumulated = accumulatedTranscriptRef.current.join(" ");
              setLiveTranscript(accumulated ? `${accumulated} ${text}` : text);
            }
          }
        } catch { /* ignore */ }
      };

      socket.onclose = () => {
        const finalText = accumulatedTranscriptRef.current.join(" ").trim();
        if (finalText && voiceState === "listening") {
          processUserSpeech(finalText);
        }
      };

      socket.onerror = () => {
        setErrorMsg("Voice connection error. Please try again.");
        setVoiceState("idle");
        stopListening();
      };
    } catch {
      setErrorMsg("Could not access microphone. Please allow mic access.");
      setVoiceState("idle");
    }
  }, []);

  const resetSilenceTimer = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      const finalText = accumulatedTranscriptRef.current.join(" ").trim();
      if (finalText) {
        stopListening();
        processUserSpeech(finalText);
      }
    }, 3000);
  };

  const processUserSpeech = async (userText: string) => {
    setVoiceState("processing");
    setLiveTranscript("");
    setTranscript((prev) => [...prev, { role: "user", text: userText }]);

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          context: AIDO_CONTEXT,
          history: transcript.map((t) => ({
            author: t.role === "user" ? "user" : "bot",
            message: t.text,
          })),
        }),
      });

      if (!response.ok) throw new Error("AI service error");
      const botText = await response.text();
      setTranscript((prev) => [...prev, { role: "bot", text: botText }]);
      setVoiceState("speaking");

      try {
        const speechUrl = `/api/speech?text=${encodeURIComponent(botText)}&gender=f`;
        const speechBlob = await (await fetch(speechUrl)).blob();
        const audio = new Audio(URL.createObjectURL(speechBlob));
        audioRef.current = audio;

        try { botConversationTrigger(botText); } catch { /* non-critical */ }

        await new Promise<void>((resolve) => {
          audio.addEventListener("ended", () => resolve());
          audio.addEventListener("error", () => resolve());
          audio.play().catch(() => resolve());
        });
      } catch { /* TTS non-critical */ }

      if (autoListenRef.current) {
        await new Promise((r) => setTimeout(r, 500));
        startListening();
      } else {
        setVoiceState("idle");
      }
    } catch {
      setTranscript((prev) => [
        ...prev,
        { role: "bot", text: "Sorry, I couldn't process that. Please try again." },
      ]);
      setErrorMsg("Failed to get AI response.");
      setVoiceState("idle");
    }
  };

  const handleMicClick = () => {
    if (voiceState === "idle") {
      autoListenRef.current = true;
      startListening();
    } else if (voiceState === "listening") {
      const finalText = accumulatedTranscriptRef.current.join(" ").trim();
      stopListening();
      if (finalText) processUserSpeech(finalText);
      else setVoiceState("idle");
    }
  };

  const handleStop = () => {
    autoListenRef.current = false;
    stopListening();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setVoiceState("idle");
    setLiveTranscript("");
  };

  const getStateLabel = () => {
    switch (voiceState) {
      case "idle": return "Tap to speak";
      case "listening": return "Listening...";
      case "processing": return "Zenwell is thinking...";
      case "speaking": return "Zenwell is speaking...";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{
      background: "linear-gradient(180deg, rgba(3,43,42,0.97) 0%, rgba(10,22,40,0.97) 100%)"
    }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-healthcare-600/20">
            <HeartPulse className="h-5 w-5 text-healthcare-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Voice Mode</h2>
            <p className="text-[11px] text-white/40">Zenwell Healthcare Assistant</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { handleStop(); onClose(); }}
          className="rounded-xl text-white/60 hover:bg-white/10 hover:text-white"
        >
          <Square className="mr-1.5 h-3.5 w-3.5" /> End
        </Button>
      </div>

      {/* Transcript */}
      <div className="mx-auto flex-1 overflow-y-auto px-6 w-full max-w-lg">
        {transcript.length === 0 && voiceState === "idle" && (
          <div className="flex h-full flex-col items-center justify-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-healthcare-600/10">
              <Mic className="h-8 w-8 text-healthcare-500/50" />
            </div>
            <p className="text-center text-sm text-white/30">
              Tap the microphone to start<br />talking to Zenwell
            </p>
          </div>
        )}

        <div className="space-y-3 pb-4">
          {transcript.map((entry, i) => (
            <div
              key={i}
              className={`flex ${entry.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  entry.role === "user"
                    ? "bg-healthcare-600 text-white"
                    : "bg-white/8 text-white/90 border border-white/5"
                }`}
              >
                {entry.role === "bot" && (
                  <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-healthcare-400/70">
                    <HeartPulse size={10} /> Zenwell
                  </span>
                )}
                {entry.text}
              </div>
            </div>
          ))}

          {liveTranscript && (
            <div className="flex justify-end animate-fade-in">
              <div className="max-w-[85%] rounded-2xl bg-healthcare-600/40 px-4 py-3 text-sm text-white/60">
                {liveTranscript}
                <span className="ml-1 inline-block animate-pulse text-healthcare-400">▌</span>
              </div>
            </div>
          )}

          {voiceState === "processing" && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex items-center gap-2.5 rounded-2xl bg-white/8 border border-white/5 px-4 py-3 text-sm text-white/50">
                <div className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-healthcare-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-healthcare-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-healthcare-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                Thinking...
              </div>
            </div>
          )}

          <div ref={transcriptEndRef} />
        </div>
      </div>

      {/* Error */}
      {errorMsg && (
        <div className="mx-auto mb-2 max-w-lg px-6">
          <p className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2 text-center text-xs text-red-300">
            {errorMsg}
          </p>
        </div>
      )}

      {/* Mic Controls */}
      <div className="flex flex-col items-center gap-4 pb-10 pt-4">
        <p className="text-xs font-medium tracking-wide text-white/40 uppercase">{getStateLabel()}</p>

        <div className="relative">
          {/* Listening pulse rings */}
          {voiceState === "listening" && (
            <>
              <div className="absolute -inset-4 animate-ping rounded-full bg-healthcare-500/15" style={{ animationDuration: "2s" }} />
              <div className="absolute -inset-8 animate-pulse rounded-full bg-healthcare-500/8" style={{ animationDuration: "1.5s" }} />
            </>
          )}

          {/* Speaking glow */}
          {voiceState === "speaking" && (
            <div className="absolute -inset-6 animate-pulse rounded-full bg-healthcare-400/10" style={{ animationDuration: "0.8s" }} />
          )}

          <button
            onClick={handleMicClick}
            disabled={voiceState === "processing" || voiceState === "speaking"}
            className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100 ${
              voiceState === "idle"
                ? "bg-gradient-to-br from-healthcare-500 to-healthcare-600 shadow-glow"
                : voiceState === "listening"
                ? "bg-gradient-to-br from-healthcare-400 to-healthcare-600 shadow-glow-lg"
                : voiceState === "processing"
                ? "bg-white/10"
                : "bg-gradient-to-br from-healthcare-400 to-teal-500"
            }`}
          >
            {voiceState === "idle" && <Mic className="h-8 w-8 text-white" />}
            {voiceState === "listening" && <MicOff className="h-8 w-8 text-white" />}
            {voiceState === "processing" && <Loader2 className="h-8 w-8 animate-spin text-white/50" />}
            {voiceState === "speaking" && <Volume2 className="h-8 w-8 text-white" />}
          </button>
        </div>

        {voiceState !== "idle" && (
          <button
            onClick={handleStop}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium text-white/30 transition-colors hover:bg-white/5 hover:text-white/60"
          >
            <Square className="h-3 w-3" /> Stop conversation
          </button>
        )}
      </div>
    </div>
  );
}

export default VoiceAgent;
