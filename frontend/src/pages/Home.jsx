import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import ErrorAlert from "../components/ErrorAlert.jsx";

export default function Home() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [options, setOptions] = useState({ amount: 10, category: "", difficulty: "", type: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("categories/").then(setCategories).catch((err) => setError(err.message));
  }, []);

  async function start(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const quiz = await api("quiz/start/", {
        ...options,
        amount: Number(options.amount),
        category: options.category ? Number(options.category) : null,
      });
      navigate("/play", { state: { quiz } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const select = (name, label, choices) => (
    <div className="col-sm-6">
      <label className="form-label" htmlFor={name}>{label}</label>
      <select
        id={name} className="form-select" value={options[name]}
        onChange={(e) => setOptions({ ...options, [name]: e.target.value })}
      >
        {choices.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  );

  return (
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <h1 className="h4 mb-3">Start a new quiz</h1>
        <ErrorAlert message={error} />
        <form className="row g-3" onSubmit={start}>
          {select("category", "Category", [["", "Any category"], ...categories.map((c) => [c.id, c.name])])}
          {select("difficulty", "Difficulty", [["", "Any"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]])}
          {select("type", "Question type", [["", "Any"], ["multiple", "Multiple choice"], ["boolean", "True / False"]])}
          {select("amount", "Number of questions", [5, 10, 15, 20].map((n) => [n, n]))}
          <div className="col-12">
            <button className="btn btn-primary w-100" disabled={busy}>
              {busy ? "Fetching questions…" : "Start quiz"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
