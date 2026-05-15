import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL, buildLiveSocketUrl } from "../utils/api";

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const FEMALE_VOICE_HINTS = [
  "female",
  "woman",
  "samantha",
  "victoria",
  "karen",
  "zira",
  "aria",
  "ava",
  "alloy",
  "jenny",
  "susan",
  "moira",
  "sonia",
  "neural",
];

function normalizeSpeechText(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1. $2")
    .replace(/[-–—]/g, ", ")
    .replace(/\bAI\b/g, "A I")
    .trim();
}

function pickPreferredVoice(voices) {
  if (!voices?.length) return null;

  const englishVoices = voices.filter((voice) => (voice.lang || "").toLowerCase().startsWith("en"));
  const pool = englishVoices.length ? englishVoices : voices;

  const hinted = pool.find((voice) => {
    const sample = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    return FEMALE_VOICE_HINTS.some((hint) => sample.includes(hint));
  });
  if (hinted) return hinted;

  const local = pool.find((voice) => voice.localService);
  return local || pool[0];
}

function withAlternateLoopback(urlString) {
  try {
    const url = new URL(urlString);
    if (url.hostname === "127.0.0.1") {
      url.hostname = "localhost";
      return url.toString();
    }
    if (url.hostname === "localhost") {
      url.hostname = "127.0.0.1";
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export default function useVoiceSession({ student, topic, initialMode }) {
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [teachingMode, setTeachingMode] = useState(initialMode || "beginner");
  const [lessonState, setLessonState] = useState(null);
  const [transcriptItems, setTranscriptItems] = useState([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [autoContinue, setAutoContinue] = useState(true);

  const wsRef = useRef(null);
  const sessionIdRef = useRef("");
  const playbackQueueRef = useRef([]);
  const speechActiveRef = useRef(false);
  const audioActiveRef = useRef(false);
  const currentAudioRef = useRef(null);
  const activeTeacherIdRef = useRef(null);
  const activeStreamIdRef = useRef(0);
  const processedMessageKeysRef = useRef(new Set());
  const autoContinueTimerRef = useRef(null);
  const shouldAutoContinueRef = useRef(true);
  const preferredVoiceRef = useRef(null);
  const hasRetriedRef = useRef(false);
  const connectCleanupRef = useRef(null);
  const lastTeacherTextRef = useRef("");
  const isMountedRef = useRef(true);

  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  const clearAutoContinue = useCallback(() => {
    if (autoContinueTimerRef.current) {
      window.clearTimeout(autoContinueTimerRef.current);
      autoContinueTimerRef.current = null;
    }
  }, []);

  const sendSocketEvent = useCallback((payload) => {
    const socket = wsRef.current;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
  }, []);

  const applyTeachingMode = useCallback((nextMode) => {
    setTeachingMode(nextMode);
    setLessonState((prev) =>
      prev
        ? {
            ...prev,
            teaching_mode: nextMode,
          }
        : prev
    );
    sendSocketEvent({ type: "lesson.set_mode", teachingMode: nextMode });
  }, [sendSocketEvent]);

  const stopSpeaking = useCallback(() => {
    clearAutoContinue();
    playbackQueueRef.current = [];
    speechActiveRef.current = false;
    audioActiveRef.current = false;
    shouldAutoContinueRef.current = false;
    setIsPaused(true);
    activeStreamIdRef.current += 1;
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = "";
      currentAudioRef.current = null;
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [clearAutoContinue, speechSupported]);

  const startVoicePlayback = useCallback(() => {
    setVoiceEnabled(true);
    setIsPaused(false);
  }, []);

  const resumeTeaching = useCallback(() => {
    if (connectionStatus !== "connected") return;
    setVoiceEnabled(true);
    clearAutoContinue();
    setIsPaused(false);
    shouldAutoContinueRef.current = true;
    sendSocketEvent({
      type: "lesson.continue",
      prompt: "Resume the lesson from the current step. Do not repeat the previous explanation. Continue with a fresh next part.",
    });
  }, [clearAutoContinue, connectionStatus, sendSocketEvent]);

  const playNextChunk = useCallback(() => {
    if (!voiceEnabled) return;
    if (speechActiveRef.current || audioActiveRef.current) return;

    const next = playbackQueueRef.current.shift();
    if (!next) {
      setIsSpeaking(false);
      return;
    }

    const finishPlayback = () => {
      if (playbackQueueRef.current.length) {
        playNextChunk();
      } else {
        setIsSpeaking(false);
        setIsPaused(false);
        if (autoContinue && next.final && shouldAutoContinueRef.current) {
          autoContinueTimerRef.current = window.setTimeout(() => {
            sendSocketEvent({ type: "lesson.continue", prompt: "Continue teaching the next step of this lesson." });
          }, 1600);
        }
      }
    };

    if (next.audioBase64 && next.mimeType) {
      const audio = new Audio(`data:${next.mimeType};base64,${next.audioBase64}`);
      currentAudioRef.current = audio;
      audioActiveRef.current = true;
      setIsSpeaking(true);
      audio.onended = () => {
        audioActiveRef.current = false;
        currentAudioRef.current = null;
        finishPlayback();
      };
      audio.onerror = () => {
        audioActiveRef.current = false;
        currentAudioRef.current = null;
        if (speechSupported) {
          playbackQueueRef.current.unshift({ ...next, audioBase64: null, mimeType: null });
          playNextChunk();
        } else {
          setIsSpeaking(false);
        }
      };
      audio.play().catch(() => {
        audioActiveRef.current = false;
        currentAudioRef.current = null;
        if (speechSupported) {
          playbackQueueRef.current.unshift({ ...next, audioBase64: null, mimeType: null });
          playNextChunk();
        } else {
          setIsSpeaking(false);
        }
      });
      return;
    }

    if (!speechSupported) return;

    const utterance = new SpeechSynthesisUtterance(normalizeSpeechText(next.text));
    const preferredVoice = preferredVoiceRef.current || pickPreferredVoice(window.speechSynthesis.getVoices());
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang || "en-US";
    } else {
      utterance.lang = "en-US";
    }
    utterance.rate = 0.92;
    utterance.pitch = 1.08;
    utterance.volume = 1;
    utterance.onstart = () => {
      speechActiveRef.current = true;
      setIsSpeaking(true);
    };
    utterance.onend = () => {
      speechActiveRef.current = false;
      finishPlayback();
    };
    utterance.onerror = () => {
      speechActiveRef.current = false;
      setIsSpeaking(false);
    };
    window.speechSynthesis.speak(utterance);
  }, [autoContinue, sendSocketEvent, speechSupported, voiceEnabled]);

  const queueSpeech = useCallback((text, final, audioBase64, mimeType) => {
    if (!speechSupported && !audioBase64) return;
    playbackQueueRef.current.push({ text, final, audioBase64, mimeType });
    if (voiceEnabled) {
      playNextChunk();
    }
  }, [playNextChunk, speechSupported, voiceEnabled]);

  const pushTranscript = useCallback((item) => {
    setTranscriptItems((prev) => [...prev, item]);
  }, []);

  const submitTypedMessage = useCallback(() => {
    const text = composerText.trim();
    if (!text) return;
    stopSpeaking();
    sendSocketEvent({ type: "student.interrupt" });
    pushTranscript({
      id: makeId(),
      speaker: "student",
      text,
      isFinal: true,
      timestamp: new Date().toISOString(),
    });
    sendSocketEvent({ type: "student.transcript_final", transcript: text, interrupt: true });
    setComposerText("");
  }, [composerText, pushTranscript, sendSocketEvent, stopSpeaking]);

  const connect = useCallback((overrideUrl = "") => {
    if (!student?._id || !topic) return undefined;
    setConnectionStatus("connecting");
    const url = overrideUrl || buildLiveSocketUrl({
      studentId: student._id,
      topic,
      teachingMode,
      sessionId: sessionIdRef.current,
    });
    const socket = new WebSocket(url);
    wsRef.current = socket;

    socket.onopen = () => {
      hasRetriedRef.current = false;
        if (!isMountedRef.current) return;
        setConnectionStatus("connected");
        setError("");
    };

    socket.onerror = () => {
      const retryUrl = !hasRetriedRef.current ? withAlternateLoopback(url) : null;
      if (retryUrl) {
        hasRetriedRef.current = true;
        try {
          socket.close();
        } catch {}
        connectCleanupRef.current = connect(retryUrl);
        return;
      }
      setConnectionStatus("error");
      setError("Live connection failed. The backend is running, but the classroom socket could not connect. Check whether the app should use localhost or 127.0.0.1 and make sure the live classroom backend is still open.");
    };

    socket.onclose = () => {
      if (!isMountedRef.current) return;
      setConnectionStatus("closed");
    };

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      if (payload.type === "session.ready") {
        sessionIdRef.current = payload.sessionId;
        if (!isMountedRef.current) return;
        setSessionId(payload.sessionId);
        return;
      }
      if (payload.type === "teacher.state") {
        clearAutoContinue();
        activeStreamIdRef.current = payload.streamId;
        shouldAutoContinueRef.current = true;
        setIsPaused(false);
        activeTeacherIdRef.current = makeId();
        setLessonState(payload.lessonState);
        if (payload.lessonState?.teaching_mode) {
          setTeachingMode(payload.lessonState.teaching_mode);
        }
        setTranscriptItems((prev) => {
          const last = prev[prev.length - 1];
          if (last?.speaker === "teacher" && !last.text) return prev;
          return [
            ...prev,
            {
              id: activeTeacherIdRef.current,
              speaker: "teacher",
              text: "",
              isFinal: false,
              timestamp: new Date().toISOString(),
            },
          ];
        });
        return;
      }
      if (payload.type === "teacher.chunk") {
        if (payload.streamId < activeStreamIdRef.current) return;
        setTranscriptItems((prev) => {
          const targetId = activeTeacherIdRef.current;
          if (!targetId) return prev;
          return prev.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  text: item.text.endsWith(payload.text)
                    ? item.text
                    : `${item.text}${item.text ? " " : ""}${payload.text}`.trim(),
                  isFinal: Boolean(payload.final),
                }
              : item
          );
        });
        queueSpeech(payload.text, Boolean(payload.final), payload.audioBase64, payload.mimeType);
        activeStreamIdRef.current = payload.streamId;
        return;
      }
      if (payload.type === "teacher.message") {
        const messageKey = `${payload.streamId || "no-stream"}::${(payload.text || "").trim()}`;
        const isDuplicateMessage =
          Boolean(payload.text) &&
          (payload.text === lastTeacherTextRef.current || processedMessageKeysRef.current.has(messageKey));
        processedMessageKeysRef.current.add(messageKey);
        if (processedMessageKeysRef.current.size > 40) {
          const recent = Array.from(processedMessageKeysRef.current).slice(-20);
          processedMessageKeysRef.current = new Set(recent);
        }
        lastTeacherTextRef.current = payload.text || "";
        shouldAutoContinueRef.current = Boolean(payload.autoContinueSuggested);
        setLessonState((prev) =>
          prev
            ? {
                ...prev,
                last_teacher_message: payload.text,
              }
            : prev
        );
        setTranscriptItems((prev) => {
          if (!prev.length) return prev;
          const lastIndex = prev.length - 1;
          const lastItem = prev[lastIndex];
          if (isDuplicateMessage) {
            const previousTeacher = [...prev].reverse().find((item, index) => index > 0 && item.speaker === "teacher");
            if (
              lastItem?.speaker === "teacher" &&
              (lastItem.text || "").trim() === (payload.text || "").trim() &&
              previousTeacher &&
              (previousTeacher.text || "").trim() === (payload.text || "").trim()
            ) {
              return prev.slice(0, -1);
            }
            if (lastItem?.speaker === "teacher" && !(lastItem.text || "").trim()) {
              return prev.slice(0, -1);
            }
            return prev;
          }
          if (lastItem?.speaker !== "teacher") {
            return [
              ...prev,
              {
                id: makeId(),
                speaker: "teacher",
                text: payload.text || "",
                isFinal: true,
                timestamp: new Date().toISOString(),
              },
            ];
          }
          if ((lastItem.text || "").trim() === (payload.text || "").trim()) return prev;
          const updated = [...prev];
          updated[lastIndex] = {
            ...lastItem,
            text: payload.text || lastItem.text,
            isFinal: true,
          };
          return updated;
        });
        return;
      }
      if (payload.type === "teacher.interrupted") {
        stopSpeaking();
        return;
      }
      if (payload.type === "error") {
        if (!isMountedRef.current) return;
        setError(payload.message || "Live session error.");
      }
    };

    return () => {
      socket.onopen = null;
      socket.onerror = null;
      socket.onclose = null;
      socket.onmessage = null;
      socket.close();
    };
  }, [queueSpeech, sendSocketEvent, speechSupported, stopSpeaking, student, teachingMode, topic]);

  useEffect(() => {
    const cleanup = connect();
    connectCleanupRef.current = cleanup;
    return () => {
      isMountedRef.current = false;
      if (typeof cleanup === "function") cleanup();
    };
  }, [connect]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!speechSupported) return undefined;

    const loadPreferredVoice = () => {
      preferredVoiceRef.current = pickPreferredVoice(window.speechSynthesis.getVoices());
    };

    loadPreferredVoice();
    window.speechSynthesis.onvoiceschanged = loadPreferredVoice;

    return () => {
      if (window.speechSynthesis.onvoiceschanged === loadPreferredVoice) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [speechSupported]);

  useEffect(() => {
    let cancelled = false;

    const checkBackend = async () => {
      try {
        const candidates = [`${API_BASE_URL}/health`];
        const alternate = withAlternateLoopback(`${API_BASE_URL}/health`);
        if (alternate) candidates.push(alternate);

        let ok = false;
        for (const candidate of candidates) {
          try {
            const response = await fetch(candidate);
            if (response.ok) {
              ok = true;
              break;
            }
          } catch {
            // try next candidate
          }
        }
        if (!ok) throw new Error("Health check failed");
      } catch {
        if (!cancelled) {
          setConnectionStatus("offline");
          setError("Backend is offline. Start Flask on http://127.0.0.1:5000 or http://localhost:5000 before opening the live classroom.");
        }
      }
    };

    checkBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => () => {
    clearAutoContinue();
    if (typeof connectCleanupRef.current === "function") {
      connectCleanupRef.current();
    }
    stopSpeaking();
    wsRef.current?.close();
  }, [clearAutoContinue, stopSpeaking]);

  useEffect(() => {
    if (!voiceEnabled) return;
    playNextChunk();
  }, [playNextChunk, voiceEnabled]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopSpeaking();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [stopSpeaking]);

  const classroomStats = useMemo(() => {
    const lessonProgress = lessonState?.lesson_progress || [];
    return {
      checkpoints: lessonProgress.length,
      doubts: lessonState?.previous_doubts?.length || 0,
      understanding: lessonState?.understanding_level || "warming_up",
      subtopic: lessonState?.current_subtopic || topic,
    };
  }, [lessonState, topic]);

  return {
    autoContinue,
    classroomStats,
    composerText,
    connectionStatus,
    error,
    isSpeaking,
    isPaused,
    lessonState,
    sessionId,
    setAutoContinue,
    setComposerText,
    setTeachingMode: applyTeachingMode,
    startVoicePlayback,
    stopSpeaking,
    resumeTeaching,
    submitTypedMessage,
    teachingMode,
    transcriptItems,
    voiceEnabled,
  };
}
