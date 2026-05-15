import React, { createContext, useContext, useState, useEffect } from "react";

const StudentContext = createContext(null);

export const StudentProvider = ({ children }) => {
  const [student, setStudent] = useState(() => {
    const saved = localStorage.getItem("ai_teacher_student");
    return saved ? JSON.parse(saved) : null;
  });

  const [session, setSession] = useState(null);

  useEffect(() => {
    if (student) localStorage.setItem("ai_teacher_student", JSON.stringify(student));
    else localStorage.removeItem("ai_teacher_student");
  }, [student]);

  const logout = () => {
    setStudent(null);
    setSession(null);
  };

  return (
    <StudentContext.Provider value={{ student, setStudent, session, setSession, logout }}>
      {children}
    </StudentContext.Provider>
  );
};

export const useStudent = () => useContext(StudentContext);
