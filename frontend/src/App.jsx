import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Header from "./components/common/Header";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/Dashboard";
import AppointmentBookingPage from "./pages/appointmentPage/AppointmentBookingPage";
// import AppointmentsList from './components/AppointmentsList';
import MedicalRecords from "./pages/medical/MedicalRecords";
import AppointmentsPage from "./pages/appointmentPage/AppointmentsPage";
import DoctorProfilePage from "./pages/doctor/DoctorProfilePage";

import "./index.css";

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <div style={{ minHeight: "100vh" }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Header />
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book-appointment"
                element={
                  <ProtectedRoute>
                    <Header />
                    <AppointmentBookingPage />
                  </ProtectedRoute>
                }
              />
              {/* <Route
              path="/appointments"
              element={
                <ProtectedRoute>
                  <Header />
                  <AppointmentsList />
                </ProtectedRoute>
              }
            /> */}
              <Route
                path="/medical-records"
                element={
                  <ProtectedRoute>
                    <Header />
                    <MedicalRecords />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute>
                    <Header />
                    <AppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor-profile"
                element={
                  <ProtectedRoute>
                    <Header />
                    <DoctorProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Catch all route */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
