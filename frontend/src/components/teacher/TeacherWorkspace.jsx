import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useStudent } from "../../context/StudentContext";
import TeacherNavSidebar from "./TeacherNavSidebar";
import TeacherChatHeader from "./TeacherChatHeader";
import TeachingModeSelector from "./TeachingModeSelector";
import AITeacherMessage from "./AITeacherMessage";
import StudentMessageBubble from "./StudentMessageBubble";
import TypingIndicator from "./TypingIndicator";
import ChatComposer from "./ChatComposer";
import QuizPopup from "./QuizPopup";
import { TEACHING_MODES } from "./constants";

let idSeq = 0;
const nextId = () => `m-${++idSeq}`;

const openingMessage = (topic, modeLabel) =>
  `Welcome! We are studying ${topic} together.\n\nI will teach in ${modeLabel} mode: short sections, checks for understanding, and space for your questions anytime.\n\nThis screen is a frontend-only prototype — type a message below to see the chat layout respond with placeholder text.`;

function mockTeacherReply(userText, topic, mode) {
  return `You said: “${userText.slice(0, 120)}${userText.length > 120 ? "…" : ""}”\n\nThis is a UI-only preview — no backend is called yet. In the real app, I would answer in ${mode} style about ${topic}.\n\nFor now, imagine I just explained the next step clearly, checked your understanding, and offered a quick practice question. Want to try the quiz popup?`;
}

export default function TeacherWorkspace() {
  const { student } = useStudent();
  const location = useLocation();
  const navigate = useNavigate();
  const { topic: stateTopic, mode: stateMode } = location.state || {};

  const topic = stateTopic?.trim() || "Introduction";
  const initialMode = TEACHING_MODES.some((m) => m.id === stateMode) ? stateMode : "beginner";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modePanelOpen, setModePanelOpen] = useState(true);
  const [teachingMode, setTeachingMode] = useState(initialMode);
  const [quizOpen, setQuizOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);

  const modeMeta = TEACHING_MODES.find((m) => m.id === teachingMode) || TEACHING_MODES[0];

  useEffect(() => {
    setTeachingMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const label = TEACHING_MODES.find((m) => m.id === initialMode)?.label || "Beginner";
    setMessages([
      {
        id: nextId(),
        role: "model",
        headline: "Lesson start",
        content: openingMessage(topic, label),
      },
    ]);
  }, [topic, initialMode]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const appendUser = useCallback((text) => {
    const t = text.trim();
    if (!t) return;
    const label = TEACHING_MODES.find((m) => m.id === teachingMode)?.label || "Beginner";
    setMessages((prev) => [...prev, { id: nextId(), role: "user", content: t }]);
    setLoading(true);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "model",
          headline: "Tutor reply (preview)",
          content: mockTeacherReply(t, topic, label),
        },
      ]);
      setLoading(false);
    }, 700);
  }, [topic, teachingMode]);

  const handleSend = useCallback(() => {
    if (!input.trim() || loading) return;
    const t = input;
    setInput("");
    appendUser(t);
  }, [input, loading, appendUser]);

  const handleVoice = useCallback(() => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      window.alert("Voice input is not supported in this browser.");
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening]);

  return (
    <div className="relative flex min-h-screen flex-col bg-ink text-[#E8E9F0] lg:flex-row">
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity lg:hidden ${
          sidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!sidebarOpen}
        onClick={() => setSidebarOpen(false)}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-full w-[min(100%,280px)] transform border-r border-ink-muted/80 transition-transform duration-300 ease-out lg:static lg:z-0 lg:w-64 lg:translate-x-0 lg:shrink-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <TeacherNavSidebar onNavigate={() => setSidebarOpen(false)} />
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <TeacherChatHeader
          topic={topic}
          modeLabel={modeMeta.label}
          onOpenQuiz={() => setQuizOpen(true)}
          onMenu={() => setSidebarOpen(true)}
          modePanelOpen={modePanelOpen}
          onToggleModePanel={() => setModePanelOpen((v) => !v)}
        />

        <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="border-b border-ink-muted/60 bg-ink-soft/80 px-3 py-3 backdrop-blur-md xl:hidden">
              <TeachingModeSelector
                variant="scroll"
                value={teachingMode}
                onChange={setTeachingMode}
                disabled={loading}
              />
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-5">
                {messages.map((msg) =>
                  msg.role === "model" ? (
                    <AITeacherMessage
                      key={msg.id}
                      content={msg.content}
                      headline={msg.headline}
                    />
                  ) : (
                    <StudentMessageBubble key={msg.id} content={msg.content} />
                  )
                )}
                {loading && <TypingIndicator />}
                <div ref={bottomRef} className="h-px w-full shrink-0" />
              </div>
            </div>

            <ChatComposer
              value={input}
              onChange={setInput}
              onSend={handleSend}
              onVoiceToggle={handleVoice}
              isListening={isListening}
              disabled={loading}
              placeholder={`Message ARIA about ${topic}…`}
            />
          </main>

          {/* Teaching modes — desktop side panel; stacked on smaller xl */}
          <aside
            className={`shrink-0 border-t border-ink-muted/80 bg-ink-soft/50 backdrop-blur-md transition-all xl:w-80 xl:border-l xl:border-t-0 ${
              modePanelOpen ? "block" : "hidden xl:block"
            }`}
          >
            <div className="sticky top-0 space-y-4 p-4 sm:p-5">
              <TeachingModeSelector
                value={teachingMode}
                onChange={setTeachingMode}
                disabled={loading}
              />
              <div className="rounded-xl border border-dashed border-ink-muted/80 bg-ink-muted/30 p-3 text-xs leading-relaxed text-[#9499B7]">
                Signed in as{" "}
                <span className="font-medium text-white">{student?.name || "Student"}</span>.
                Backend hooks can replace the preview replies later.
              </div>
              <button
                type="button"
                onClick={() => navigate("/", { state: { topic } })}
                className="w-full rounded-xl border border-ink-muted/80 py-2.5 text-sm font-medium text-[#9499B7] transition-colors hover:border-white/20 hover:text-white"
              >
                ← Back to dashboard
              </button>
            </div>
          </aside>
        </div>
      </div>

      <QuizPopup open={quizOpen} onClose={() => setQuizOpen(false)} topicLabel={topic} />
    </div>
  );
}
