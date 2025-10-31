// src/App.jsx
import React from "react";
import { Routes, Route, NavLink, Navigate } from "react-router-dom";

import { JobsProvider } from "./context/JobsContext";
import { CandidatesProvider } from "./context/CandidatesContext";
import { AssessmentsProvider } from "./context/AssessmentsContext";

import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import JobsBoard from "./pages/Jobs/JobsBoard";
import JobDetails from "./pages/Jobs/JobDetails";
import CandidatesPage from "./pages/Candidates/CandidatesPage";
import CandidateDetailsPage from "./pages/Candidates/CandidateDetailsPage";
import CandidateProfilePage from "./pages/Candidates/CandidateProfile";
import AssessmentsPage from "./pages/Assessments/AssessmentsPage";
import AssessmentBuilderPage from "./pages/Assessments/AssessmentBuilderPage";
import AssessmentPreviewPage from "./pages/Assessments/AssessmentPreviewPage";

export default function App() {
  return (
    <JobsProvider>
      <CandidatesProvider>
        <AssessmentsProvider>
          <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
            {/* 🔹 HEADER */}
            <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
              <div className="container mx-auto px-8 py-5 flex items-center justify-between">
                {/* 🌿 Logo / Branding */}
                <div className="flex items-center gap-3 cursor-pointer select-none group transition-transform duration-300 hover:scale-105">
                  {/* Gradient Icon Box */}
                  <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-600 via-teal-500 to-emerald-400 shadow-md group-hover:shadow-lg transition-shadow">
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-tr from-teal-400 to-emerald-500 opacity-20 blur-lg"></span>
                    <span className="text-white text-lg font-extrabold tracking-tighter">TF</span>
                  </div>

                  {/* Animated Brand Text */}
                  <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400 bg-clip-text text-transparent animate-gradient-x group-hover:brightness-110 transition-all duration-500">
                    Talent
                    <span className="ml-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 bg-clip-text text-transparent">
                      Flow
                    </span>
                  </h1>
                </div>


                {/* 🧭 Navigation */}
                <nav className="flex items-center gap-6 text-base font-semibold">
                  {[
                    { to: "/dashboard", label: "Dashboard" },
                    { to: "/jobs", label: "Jobs" },
                    { to: "/candidates", label: "Candidates" },
                    { to: "/assessments", label: "Assessments" },
                  ].map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      className={({ isActive }) =>
                        `relative px-4 py-2 rounded-full transition-all duration-200 ${
                          isActive
                            ? "bg-emerald-100 text-emerald-700 shadow-sm"
                            : "text-gray-700 hover:text-emerald-600 hover:bg-emerald-50"
                        }`
                      }
                    >
                      {link.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
            </header>

            {/* 🔹 MAIN CONTENT */}
            <main className="container mx-auto flex-1 p-6">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/jobs" element={<JobsBoard />} />
                <Route path="/jobs/:jobId" element={<JobDetails />} />
                <Route path="/candidates" element={<CandidatesPage />} />
                <Route path="/candidates/:id" element={<CandidateDetailsPage />} />
                <Route
                  path="/candidates/:id/profile"
                  element={<CandidateProfilePage />}
                />
                <Route path="/assessments" element={<AssessmentsPage />} />
                <Route
                  path="/assessments/builder/:jobId"
                  element={<AssessmentBuilderPage />}
                />
                <Route
                  path="/assessments/preview/:jobId"
                  element={<AssessmentPreviewPage />}
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </AssessmentsProvider>
      </CandidatesProvider>
    </JobsProvider>
  );
}
