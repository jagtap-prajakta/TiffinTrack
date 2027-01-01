
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import StudentDashboard from './pages/StudentDashboard'
import MealPlans from './pages/MealPlans'
import Register from './pages/Register'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import StudentMealSkips from './pages/StudentMealSkips'
import StudentBilling from './pages/StudentBilling'
import ProviderDashboard from './pages/ProviderDashboard'
import AdminDashboard from './pages/AdminDashboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRole="Student">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-meal-plans"
          element={
            <ProtectedRoute allowedRole="Student">
              <MealPlans />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-meal-skips"
          element={
            <ProtectedRoute allowedRole="Student">
              <StudentMealSkips />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-billing"
          element={
            <ProtectedRoute allowedRole="Student">
              <StudentBilling />
            </ProtectedRoute>
          }
        />

        <Route
          path="/provider-dashboard"
          element={
            <ProtectedRoute allowedRole="Provider">
              <ProviderDashboard />
            </ProtectedRoute>
          }
        />

        <Route
        path="/admin-dashboard"
        element={
        <ProtectedRoute allowedRole="Admin">
          <AdminDashboard />
        </ProtectedRoute>
      }
      />

      </Routes>
    </BrowserRouter>
  )
}

export default App
