import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const auth = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (isSignup && form.password !== form.confirm) return setError("Passwords do not match.");
    setError("");
    setBusy(true);
    const { confirm, email, ...credentials } = form;
    try {
      await (isSignup ? auth.signup({ ...credentials, email }) : auth.login(credentials));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const field = (name, label, type, autoComplete) => (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input
        id={name} type={type} className="form-control" autoComplete={autoComplete} required
        value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="card shadow-sm mx-auto" style={{ maxWidth: 420 }}>
      <div className="card-body p-4">
        <h1 className="h4 mb-3">{isSignup ? "Create an account" : "Log in"}</h1>
        <ErrorAlert message={error} />
        <form onSubmit={submit}>
          {field("username", "Username", "text", "username")}
          {isSignup && field("email", "Email", "email", "email")}
          {field("password", "Password", "password", isSignup ? "new-password" : "current-password")}
          {isSignup && field("confirm", "Confirm password", "password", "new-password")}
          <button className="btn btn-primary w-100" disabled={busy}>
            {busy ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
          </button>
        </form>
        <p className="text-center mt-3 mb-0">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Sign up"}</Link>
        </p>
      </div>
    </div>
  );
}
