import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { saveAuth } from "../store/auth";
import { Link } from "react-router-dom";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const register = useMutation({
    mutationFn: async () =>
      api<{ token: string; user: { id: string; username: string } }>(
        "/api/auth/register",
        { method: "POST", body: JSON.stringify({ username, password }) }
      ),
    onSuccess: (data) => {
      saveAuth(data.token, data.user);
      window.location.href = "/";
    },
    onError: () => setError("Registration failed. Check requirements."),
  });

  const valid =
    username.length >= 3 && username.length <= 32 && password.length >= 6;

  return (
    <div>
      <h2>Register</h2>
      <label>
        Username
        <input
          placeholder="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </label>
      <p style={{ color: "#666", marginTop: 4 }}>3–32 characters.</p>
      <label>
        Password
        <input
          placeholder="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <p style={{ color: "#666", marginTop: 4 }}>At least 6 characters.</p>
      <button onClick={() => register.mutate()} disabled={!valid}>
        Register
      </button>
      {error && <p style={{ color: "#c00" }}>{error}</p>}
      <p style={{ marginTop: 12 }}>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
