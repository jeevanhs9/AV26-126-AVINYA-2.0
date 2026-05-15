import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BrainCircuit, Radio, Wand2 } from "lucide-react";
import { TEACHING_MODES } from "./constants";
import TeacherNavSidebar from "./TeacherNavSidebar";
import TeacherAvatar from "./TeacherAvatar";
import VoiceControls from "./VoiceControls";
import LiveTranscript from "./LiveTranscript";
import LessonRoadmap from "./LessonRoadmap";
import SubjectKnowledgePanel from "./SubjectKnowledgePanel";
import useVoiceSession from "../../hooks/useVoiceSession";

function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
      <div className="mb-2 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">{label}</div>
      <div className={`font-display text-lg font-bold ${accent}`}>{value}</div>
    </div>
  );
}

function formatUnderstandingLabel(value) {
  return String(value || "warming_up").replaceAll("_", " ");
}

export default function AIClassroom({ student, topic, initialMode }) {
  const navigate = useNavigate();
  const {
    autoContinue,
    classroomStats,
    composerText,
    connectionStatus,
    error,
    isPaused,
    isSpeaking,
    lessonState,
    resumeTeaching,
    startVoicePlayback,
    setAutoContinue,
    setComposerText,
    setTeachingMode,
    stopSpeaking,
    submitTypedMessage,
    teachingMode,
    transcriptItems,
    voiceEnabled,
  } = useVoiceSession({
    student,
    topic,
    initialMode,
  });

  const modeMeta = TEACHING_MODES.find((item) => item.id === teachingMode) || TEACHING_MODES[0];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#08161C] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-[280px] shrink-0 border-r border-[#18313A] bg-[linear-gradient(180deg,#08141A_0%,#0B1D24_100%)] xl:block">
          <TeacherNavSidebar />
        </aside>

        <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1380px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#C7CAE0] transition-colors hover:bg-white/[0.08]"
            >
              <ArrowLeft size={16} />
              Back to dashboard
            </button>
            <h1 className="font-display text-4xl font-black tracking-tight text-white">
              ARIA Live Classroom
            </h1>
            <p className="mt-2 max-w-3xl text-[#A3A8C4]">
              A guided lesson room where ARIA teaches in clear stages, answers doubts in context, and keeps the student on a visible step-by-step path.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-[#D9DCF0]">
            <Radio size={16} className="text-[#66E3B3]" />
            <span className="capitalize">{connectionStatus}</span>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-red-100">
            {error}
          </div>
        )}

        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="space-y-5">
            <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
              <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#A59DFF]">
                    <BrainCircuit size={20} />
                  </div>
                  <div>
                    <div className="font-display text-xl font-bold text-white">{topic}</div>
                    <div className="text-sm text-[#9499B7]">
                      {modeMeta.label} mode for {student?.name || "your student session"}
                    </div>
                  </div>
                </div>

                <TeacherAvatar
                  isSpeaking={isSpeaking}
                  connectionStatus={connectionStatus}
                />

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <StatCard label="Current subtopic" value={classroomStats.subtopic} accent="text-[#EDEFFF]" />
                  <StatCard label="Understanding" value={formatUnderstandingLabel(classroomStats.understanding)} accent="text-[#66E3B3]" />
                  <StatCard label="Checkpoints" value={classroomStats.checkpoints} accent="text-[#A59DFF]" />
                  <StatCard label="Student doubts" value={classroomStats.doubts} accent="text-[#FFD280]" />
                </div>
              </div>

              <VoiceControls
                autoContinue={autoContinue}
                composerText={composerText}
                connectionStatus={connectionStatus}
                isPaused={isPaused}
                isSpeaking={isSpeaking}
                modeDisabled={connectionStatus !== "connected"}
                onComposerChange={setComposerText}
                onModeChange={setTeachingMode}
                onResumeTeaching={resumeTeaching}
                onStartVoice={startVoicePlayback}
                onStopSpeaking={stopSpeaking}
                onSubmitTypedMessage={submitTypedMessage}
                onToggleAutoContinue={() => setAutoContinue((value) => !value)}
                teachingMode={teachingMode}
                voiceEnabled={voiceEnabled}
              />
            </div>

            <LessonRoadmap lessonState={lessonState} />
            <SubjectKnowledgePanel knowledge={lessonState?.subject_knowledge} />

            <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C084FC]/15 text-[#D5A9FF]">
                  <Wand2 size={18} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Teaching engine and memory</h3>
                  <p className="text-sm text-[#9499B7]">
                    ARIA tracks the active lesson step, its goal, previous doubts, and the running summary so the explanation stays structured.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-5">
                  <div className="mb-3 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Teaching mode</div>
                  <div className="font-display text-[1.75rem] font-semibold leading-none text-white">{modeMeta.label}</div>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-[#9499B7]">{modeMeta.description}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-5">
                  <div className="mb-3 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Current goal</div>
                  <p className="max-w-2xl text-base leading-8 text-[#D5D9EF]">
                    {lessonState?.current_step_goal || "The lesson goal for this step will appear here once ARIA starts teaching."}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0C0F18] p-5 lg:col-span-2">
                  <div className="mb-3 text-xs uppercase tracking-[0.18em] text-[#8E93B5]">Memory summary</div>
                  <p className="max-w-4xl text-sm leading-8 text-[#D5D9EF]">
                    {lessonState?.rolling_summary || "The live lesson summary will build as ARIA teaches."}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="min-h-0 min-w-0">
            <LiveTranscript items={transcriptItems} partialTranscript="" />
          </section>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}
