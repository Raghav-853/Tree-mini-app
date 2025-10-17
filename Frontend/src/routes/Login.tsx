import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { saveAuth } from "../store/auth";
import { Link } from "react-router-dom";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const login = useMutation({
    mutationFn: async () =>
      api<{ token: string; user: { id: string; username: string } }>(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify({ username, password }) }
      ),
    onSuccess: (data) => {
      saveAuth(data.token, data.user);
      window.location.href = "/";
    },
    onError: () => setError("Login failed. Check your credentials."),
  });

  return (
    <div>
      <h2>Login</h2>
      <input
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={() => login.mutate()} disabled={!username || !password}>
        Login
      </button>
      {error && <p style={{ color: "#c00" }}>{error}</p>}
      <p style={{ marginTop: 12 }}>
        Don’t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
