/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 * This code is the property of ExamDNA. Unauthorized copying,
 * distribution, or modification is strictly prohibited.
 */
import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Quiz from './pages/Quiz'
import SubjectQuiz from './pages/SubjectQuiz'
import BrainMap from './pages/BrainMap'
import StudyPlan from './pages/StudyPlan'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import ParentLogin from './pages/ParentLogin'
import ParentDashboard from './pages/ParentDashboard'
import ErrorFingerprint from './pages/ErrorFingerprint'
import SpacedReview from './pages/SpacedReview'
import PostExamAnalysis from './pages/PostExamAnalysis'
import ConceptWeb from './pages/ConceptWeb'
import TeacherDashboard from './pages/TeacherDashboard'
import MockTest from './pages/MockTest'
import ConceptTest from './pages/ConceptTest'
import GradePrediction from './pages/GradePrediction'

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })

  const [parentUser, setParentUser] = useState(() => {
  const saved = localStorage.getItem('parentUser')
  return saved ? JSON.parse(saved) : null
})

  const handleLogin = (userData) => setUser(userData)

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

 const handleParentLogin = (data) => setParentUser(data)

  const handleParentLogout = () => {
  localStorage.removeItem('parentToken')
  localStorage.removeItem('parentUser')
  setParentUser(null)
}

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
        } />
        <Route path="/register" element={
          user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />
        } />
        <Route path="/dashboard" element={
          user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />
        } />
        <Route path="/quiz" element={
          user ? <Quiz /> : <Navigate to="/" />
        } />
        <Route path="/practice" element={
          user ? <SubjectQuiz /> : <Navigate to="/" />
        } />
        <Route path="/brainmap" element={
          user ? <BrainMap /> : <Navigate to="/" />
        } />
        <Route path="/study-plan" element={
          user ? <StudyPlan user={user} /> : <Navigate to="/" />
        } />
        <Route path="/leaderboard" element={
          user ? <Leaderboard /> : <Navigate to="/" />
        } />
        <Route path="/profile" element={
          user ? <Profile user={user} onUpdate={setUser} /> : <Navigate to="/" />
        } />
        <Route path="/parent" element={
          parentUser ? <ParentDashboard parent={parentUser} onLogout={handleParentLogout} />
          : <ParentLogin onLogin={handleParentLogin} />
        } />
        <Route path="/error-fingerprint" element={user ? <ErrorFingerprint /> : <Navigate to="/" />} />
        <Route path="/spaced-review" element={user ? <SpacedReview /> : <Navigate to="/" />} />
        <Route path="/exam-analysis" element={user ? <PostExamAnalysis /> : <Navigate to="/" />} />
        <Route path="/concept-web" element={user ? <ConceptWeb /> : <Navigate to="/" />} />
        <Route path="/teacher" element={user ? <TeacherDashboard /> : <Navigate to="/" />} />
        <Route path="/mocktest" element={user ? <MockTest /> : <Navigate to="/" />} />
        <Route path="/concept-test" element={user ? <ConceptTest /> : <Navigate to="/" />} />
        <Route path="/grade-prediction" element={user ? <GradePrediction user={user} /> : <Navigate to="/" />} />
        <Route path="*" element={
          <Navigate to={user ? "/dashboard" : "/"} />
        } />
      </Routes>
    </BrowserRouter>
  )
}