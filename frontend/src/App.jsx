import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { StudentProvider, useStudent } from "./context/StudentContext";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TeacherPage from "./pages/TeacherPage";
import QuizPage from "./pages/QuizPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import "./index.css";

const ProtectedRoute = ({ children }) => {
  const { student } = useStudent();
  return student ? children : <Navigate to="/login" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/teach" element={<ProtectedRoute><TeacherPage /></ProtectedRoute>} />
      <Route path="/quiz" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <StudentProvider>
      <BrowserRouter>
        <div className="noise-bg">
          <AppRoutes />
        </div>
      </BrowserRouter>
    </StudentProvider>
  );
}
