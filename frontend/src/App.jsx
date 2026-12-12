import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import NavBar from "./components/NavBar.jsx";
import Spinner from "./components/Spinner.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import History from "./pages/History.jsx";
import Home from "./pages/Home.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Play from "./pages/Play.jsx";
import Result from "./pages/Result.jsx";

function Private() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

function GuestOnly() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Navigate to={location.state?.from || "/"} replace /> : <Outlet />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <Spinner />;

  return (
    <>
      <NavBar />
      <main className="container py-4" style={{ maxWidth: 760 }}>
        <Routes>
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
          </Route>
          <Route element={<Private />}>
            <Route path="/" element={<Home />} />
            <Route path="/play" element={<Play />} />
            <Route path="/result/:id" element={<Result />} />
            <Route path="/history" element={<History />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
