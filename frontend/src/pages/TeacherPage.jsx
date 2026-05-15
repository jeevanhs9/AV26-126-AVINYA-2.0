import React from "react";
import { useLocation } from "react-router-dom";
import { useStudent } from "../context/StudentContext";
import AIClassroom from "../components/teacher/AIClassroom";

export default function TeacherPage() {
  const { student } = useStudent();
  const location = useLocation();
  const topic = location.state?.topic?.trim() || "Introduction to the lesson";
  const mode = location.state?.mode || student?.preferences?.teaching_mode || "beginner";

  return <AIClassroom student={student} topic={topic} initialMode={mode} />;
}

