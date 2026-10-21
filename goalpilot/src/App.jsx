import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider } from "./context/UserContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Onboarding from "./pages/Onboarding";
import ProfileSetup from "./pages/ProfileSetup";
import Dashboard from "./pages/Dashboard";
import GoalAnalysis from "./pages/GoalAnalysis";
import AIChatAssistant from "./pages/AIChatAssistant";
import Tasks from "./pages/Tasks";
import PersonalizedRoadmap from "./pages/PersonalizedRoadmap";
import CareerAssessment from "./pages/CareerAssessment";
import ProgressTracker from "./pages/ProgressTracker";
import Settings from "./pages/Settings";
import Applications from "./pages/Applications";
import SkillsLab from "./pages/SkillsLab";
import SkillGapAnalysis from "./pages/SkillGapAnalysis";
import GoalBooks from "./pages/GoalBooks";
import LegalPolicy from "./pages/LegalPolicy";
import SupportCenter from "./pages/SupportCenter";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<Home />} />
        
        {/* Legal & Support Pages */}
        <Route path="/privacy" element={<LegalPolicy />} />
        <Route path="/terms" element={<LegalPolicy />} />
        <Route path="/cookies" element={<LegalPolicy />} />
        <Route path="/support" element={<SupportCenter />} />
        <Route path="/help" element={<SupportCenter />} />
        
        {/* Public Auth Screens */}
        <Route path="/signin" element={<Login initialTab="login" />} />
        <Route path="/login" element={<Login initialTab="login" />} />
        <Route path="/signup" element={<Login initialTab="signup" />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />

        {/* Authenticated Core Screens */}
        <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/goal-analysis" element={<ProtectedRoute><GoalAnalysis /></ProtectedRoute>} />
        <Route path="/assistant" element={<ProtectedRoute><AIChatAssistant /></ProtectedRoute>} />
        <Route path="/ai-assistant" element={<ProtectedRoute><AIChatAssistant /></ProtectedRoute>} />
        <Route path="/ai" element={<ProtectedRoute><AIChatAssistant /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><AIChatAssistant /></ProtectedRoute>} />
        <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
        <Route path="/career-map" element={<ProtectedRoute><PersonalizedRoadmap /></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><PersonalizedRoadmap /></ProtectedRoute>} />
        <Route path="/career-selection" element={<ProtectedRoute><CareerAssessment /></ProtectedRoute>} />
        <Route path="/assessment" element={<ProtectedRoute><CareerAssessment /></ProtectedRoute>} />
        <Route path="/careertest" element={<ProtectedRoute><CareerAssessment /></ProtectedRoute>} />
        <Route path="/progress" element={<ProtectedRoute><ProgressTracker /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
        <Route path="/skills" element={<ProtectedRoute><SkillsLab /></ProtectedRoute>} />
        <Route path="/skill-gap" element={<ProtectedRoute><SkillGapAnalysis /></ProtectedRoute>} />
        <Route path="/skillgap" element={<ProtectedRoute><SkillGapAnalysis /></ProtectedRoute>} />
        <Route path="/books" element={<ProtectedRoute><GoalBooks /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;