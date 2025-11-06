import React from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Container } from "@mui/material";

// ✅ Import Pages
import ResidentsPage from "./pages/ResidentsPage";
import HouseholdsPage from "./pages/HouseholdsPage";
import IncidentsPage from "./pages/IncidentsPage";
import DocumentsPage from "./pages/DocumentsPage";
import CertificatePage from "./pages/CertificatePage";
import { useReactToPrint } from "react-to-print";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

function AppShell() {
  const { isAuthenticated, logout, role } = useAuth();
  return (
    <>
      {isAuthenticated ? (
        <AppBar position="static" color="primary">
          <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="h6">Barangay Information System</Typography>

            <div>
              {/* Users only see Dashboard link */}
              {role === "user" ? (
                <Button color="inherit" component={Link} to="/dashboard">
                  Dashboard
                </Button>
              ) : null}
              {/* Admin-only links */}
              {role === "admin" ? (
                <>
                  <Button color="inherit" component={Link} to="/residents">
                    Residents
                  </Button>
                  <Button color="inherit" component={Link} to="/documents">
                    Documents
                  </Button>
                  <Button color="inherit" component={Link} to="/households">
                    Households
                  </Button>
                  <Button color="inherit" component={Link} to="/incidents">
                    Incidents
                  </Button>
                  <Button color="inherit" component={Link} to="/certificate">
                    Certificate
                  </Button>
                </>
              ) : null}
              <Button color="inherit" onClick={logout}>
                Logout
              </Button>
            </div>
          </Toolbar>
        </AppBar>
      ) : null}

      <Container sx={{ marginTop: 4 }}>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              role === "admin" ? (
                <Navigate to="/residents" replace />
              ) : (
                <Navigate to="/dashboard" replace />
              )
            }
          />

          {/* Protected (any authenticated user) */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute element={<DashboardPage />} allowedRoles={["user"]} />}
          />

          {/* Admin-only */}
          <Route
            path="/households"
            element={<ProtectedRoute element={<HouseholdsPage />} allowedRoles={["admin"]} />}
          />
          <Route
            path="/incidents"
            element={<ProtectedRoute element={<IncidentsPage />} allowedRoles={["admin"]} />}
          />
          <Route
            path="/certificate"
            element={<ProtectedRoute element={<CertificatePage />} allowedRoles={["admin"]} />}
          />
          <Route
            path="/residents"
            element={<ProtectedRoute element={<ResidentsPage />} allowedRoles={["admin"]} />}
          />
          <Route
            path="/documents"
            element={<ProtectedRoute element={<DocumentsPage />} allowedRoles={["admin"]} />}
          />
        </Routes>
      </Container>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
