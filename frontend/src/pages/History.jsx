import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";

export default function History() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("history/").then(setRows).catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorAlert message={error} />;
  if (!rows) return <Spinner />;

  return (
    <>
      <h1 className="h4 mb-3">Your quiz history</h1>
      {rows.length === 0 ? (
        <p>No quizzes yet. <Link to="/">Play your first one.</Link></p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover bg-white">
            <thead>
              <tr><th>Date</th><th>Category</th><th>Difficulty</th><th>Score</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.completed_at).toLocaleString()}</td>
                  <td>{r.category}</td>
                  <td className="text-capitalize">{r.difficulty}</td>
                  <td>{r.score}/{r.total}</td>
                  <td><Link to={`/result/${r.id}`}>Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
