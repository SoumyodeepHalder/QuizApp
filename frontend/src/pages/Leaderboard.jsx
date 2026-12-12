import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";

export default function Leaderboard() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("leaderboard/").then(setRows).catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorAlert message={error} />;
  if (!rows) return <Spinner />;

  return (
    <>
      <h1 className="h4 mb-3">Top 10 players</h1>
      {rows.length === 0 ? (
        <p>No scores yet.</p>
      ) : (
        <table className="table bg-white">
          <thead>
            <tr><th>#</th><th>Player</th><th>Points</th><th>Quizzes</th><th>Accuracy</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.username} className={r.username === user.username ? "table-primary" : ""}>
                <td>{i + 1}</td>
                <td>{r.username}</td>
                <td>{r.points}</td>
                <td>{r.quizzes}</td>
                <td>{r.accuracy}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
