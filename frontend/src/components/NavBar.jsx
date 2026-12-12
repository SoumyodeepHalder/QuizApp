import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function NavBar() {
  const { user, logout } = useAuth();
  const link = (to, label) => (
    <li className="nav-item">
      <NavLink className="nav-link" to={to} end>{label}</NavLink>
    </li>
  );

  return (
    <nav className="navbar navbar-expand navbar-dark bg-primary">
      <div className="container flex-wrap" style={{ maxWidth: 760 }}>
        <Link className="navbar-brand fw-bold" to="/">QuizApp</Link>
        <ul className="navbar-nav me-auto">
          {user ? (
            <>
              {link("/", "Play")}
              {link("/history", "History")}
              {link("/leaderboard", "Leaderboard")}
            </>
          ) : (
            <>
              {link("/login", "Log in")}
              {link("/signup", "Sign up")}
            </>
          )}
        </ul>
        {user && (
          <div className="d-flex align-items-center gap-2 ms-auto">
            <span className="navbar-text text-white">{user.username}</span>
            <button className="btn btn-outline-light btn-sm" onClick={logout}>Log out</button>
          </div>
        )}
      </div>
    </nav>
  );
}
