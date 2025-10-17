import { Link, Outlet } from "react-router-dom";
import { getToken, clearAuth } from "./store/auth";

export default function App() {
  const authed = !!getToken();
  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: 24 }}>
      <nav style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <Link to="/">Home</Link>
        {authed ? (
          <button
            onClick={() => {
              clearAuth();
              window.location.href = "/";
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <Outlet />
    </div>
  );
}
