import { useState, useContext } from "react";
import { MyContext } from "./MyContext";
import "./AuthModal.css";

export default function AuthModal() {
  const { setUser, setShowAuth } = useContext(MyContext);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const API = "http://localhost:3000";

  const submit = async () => {
    const res = await fetch(`${API}/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error);

    localStorage.setItem("viora-token", data.token);
    setUser(data.user);
    setShowAuth(false);
  };

  return (
    <div className="authOverlay">
      <div className="authModal">
        <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>

        <input placeholder="Email" onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />

        <button onClick={submit}>
          {mode === "login" ? "Login" : "Register"}
        </button>

        <p onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Create account" : "Already have account?"}
        </p>
      </div>
    </div>
  );
}
