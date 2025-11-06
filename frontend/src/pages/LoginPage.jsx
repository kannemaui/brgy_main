import React, { useState } from "react";
import { Box, Button, Card, CardContent, TextField, Typography, Alert, CircularProgress, FormControl, InputLabel, MenuItem, Select } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); // default
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        // Register new user, then treat response like a login
        const reg = await axios.post("/api/auth/register", { email, password, role });
        const regToken = reg?.data?.token;
        const regRole = reg?.data?.role || role;
        if (!regToken) throw new Error("Registration failed: no token returned");
        login(regToken, regRole);
        navigate(regRole === "user" ? "/dashboard" : "/residents");
        return;
      }

      // Attempt real backend auth if available
      const res = await axios.post("/api/auth/login", { email, password });
      const token = res?.data?.token || res?.data?.accessToken;
      const serverRole = res?.data?.role;
      const finalRole = serverRole || role;
      if (!token) throw new Error("No token returned from server");
      login(token, finalRole);
      navigate(finalRole === "user" ? "/dashboard" : "/residents");
    } catch (err) {
      const apiMsg = err?.response?.data?.message
      setError(apiMsg || (isRegister ? "Registration failed. Please try again." : "Login failed. Please check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
      <Card sx={{ width: "100%", maxWidth: 420 }} elevation={4}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            {isRegister ? "Create account" : "Sign in"}
          </Typography>
          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
          ) : null}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              margin="normal"
              required
            />
            <FormControl fullWidth margin="normal">
              <InputLabel id="role-label">Role</InputLabel>
              <Select
                labelId="role-label"
                label="Role"
                value={isRegister ? "user" : role}
                onChange={(e) => setRole(e.target.value)}
                disabled={isRegister}
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 2 }}
              disabled={loading}
            >
              {loading ? (
                <CircularProgress color="inherit" size={24} />
              ) : (
                isRegister ? "Register" : "Login"
              )}
            </Button>
            <Button
              type="button"
              variant="text"
              color="inherit"
              fullWidth
              sx={{ mt: 1 }}
              onClick={() => setIsRegister((v) => !v)}
            >
              {isRegister ? "Have an account? Sign in" : "New here? Create an account"}
            </Button>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Tip: Without a backend auth route, any non-empty email/password will sign you in (demo).
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}


