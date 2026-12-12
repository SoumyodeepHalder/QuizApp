import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import ErrorAlert from "../components/ErrorAlert.jsx";

export default function Play() {
  const quiz = useLocation().state?.quiz;
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!quiz) return <Navigate to="/" replace />;

  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const isLast = index === total - 1;
  const selected = answers[index];

  function choose(option) {
    const next = [...answers];
    next[index] = option;
    setAnswers(next);
  }

  async function finish() {
    setBusy(true);
    setError("");
    try {
      const result = await api(`quiz/${quiz.id}/submit/`, {
        answers: quiz.questions.map((_, i) => answers[i] ?? null),
      });
      navigate(`/result/${result.id}`, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between small text-secondary mb-2">
          <span>Question {index + 1} of {total}</span>
          <span className="text-capitalize">{question.category} · {question.difficulty}</span>
        </div>
        <div className="progress mb-4" style={{ height: 6 }}>
          <div className="progress-bar" style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
        <h1 className="h5 mb-3">{question.question}</h1>
        <div className="list-group mb-4">
          {question.options.map((option) => (
            <button
              key={option} type="button" aria-pressed={selected === option}
              className={`list-group-item list-group-item-action ${selected === option ? "active" : ""}`}
              onClick={() => choose(option)}
            >
              {option}
            </button>
          ))}
        </div>
        <ErrorAlert message={error} />
        <div className="d-flex justify-content-between">
          <button className="btn btn-outline-secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous
          </button>
          {isLast ? (
            <button className="btn btn-success" disabled={busy} onClick={finish}>Submit quiz</button>
          ) : (
            <button className="btn btn-primary" onClick={() => setIndex(index + 1)}>
              {selected ? "Next" : "Skip"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
