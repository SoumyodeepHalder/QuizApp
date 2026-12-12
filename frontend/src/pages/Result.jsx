import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";

export default function Result() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`history/${id}/`).then(setResult).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <ErrorAlert message={error} />;
  if (!result) return <Spinner />;

  return (
    <>
      <div className="card shadow-sm text-center mb-4">
        <div className="card-body p-4">
          <h1 className="h4">Your score</h1>
          <p className="display-4 fw-bold text-primary mb-1">{result.score} / {result.total}</p>
          <p className="text-secondary">{Math.round((100 * result.score) / result.total)}% correct</p>
          <Link className="btn btn-primary" to="/">Play again</Link>
        </div>
      </div>
      {result.review.map((item, i) => {
        const right = item.your_answer === item.correct_answer;
        return (
          <div key={i} className={`card mb-3 border-${right ? "success" : "danger"}`}>
            <div className="card-body">
              <p className="fw-semibold">{i + 1}. {item.question}</p>
              <p className={`mb-1 ${right ? "text-success" : "text-danger"}`}>
                Your answer: {item.your_answer || "Skipped"} {right ? "✓" : "✗"}
              </p>
              {!right && <p className="mb-0">Correct answer: <strong>{item.correct_answer}</strong></p>}
            </div>
          </div>
        );
      })}
    </>
  );
}
