import { useState } from "react";
import axios from "axios";
import {
  Ship,
  Users,
  Waves,
  Sparkles,
  Activity,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [form, setForm] = useState({
    pclass: "1",
    sex: "female",
    age: "25",
    fare: "80",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const predict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(`${API}/predict`, {
        pclass: Number(form.pclass),
        sex: form.sex,
        age: form.age === "" ? null : Number(form.age),
        fare: Number(form.fare),
      });

      if (response.data.error) {
        throw new Error(response.data.error);
      }

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Prediction failed. Check whether the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resetPrediction = () => {
    setResult(null);
    setError("");
  };

  const chartData = result
    ? [
        {
          name: "Survival",
          value: result.survival_probability,
          color: "#55D6BE",
        },
        {
          name: "Non-survival",
          value: result.non_survival_probability,
          color: "#E47C89",
        },
      ]
    : [];

  return (
    <main className="page">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="brand">
          <Ship size={23} />
          TITANIC<span>AI</span>
        </div>

        <div className="nav-status">
          <span />
          MODEL ONLINE
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <p className="eyebrow">
          <Sparkles size={15} />
          MACHINE LEARNING EXPERIENCE
        </p>

        <h1>
          THE LAST VOYAGE<span>.</span>
        </h1>

        <p className="subtitle">
          A journey through history, powered by artificial intelligence.
          Discover a passenger's probability of survival.
        </p>
      </section>

      {/* DASHBOARD */}
      <section className="dashboard">
        {/* PASSENGER FORM */}
        <div className="form-panel glass">
          <div className="panel-heading">
            <div className="heading-icon">
              <Users />
            </div>

            <div>
              <h2>Passenger Details</h2>
              <p>Enter passenger information</p>
            </div>
          </div>

          <form onSubmit={predict}>
            <label>PASSENGER CLASS</label>

            <select name="pclass" value={form.pclass} onChange={update}>
              <option value="1">First Class</option>
              <option value="2">Second Class</option>
              <option value="3">Third Class</option>
            </select>

            <label>GENDER</label>

            <div className="gender-options">
              <button
                type="button"
                className={form.sex === "female" ? "selected" : ""}
                onClick={() => setForm({ ...form, sex: "female" })}
              >
                Female
              </button>

              <button
                type="button"
                className={form.sex === "male" ? "selected" : ""}
                onClick={() => setForm({ ...form, sex: "male" })}
              >
                Male
              </button>
            </div>

            <label>AGE</label>

            <input
              name="age"
              type="number"
              min="0"
              max="120"
              placeholder="Enter age"
              value={form.age}
              onChange={update}
            />

            <label>TICKET FARE (£)</label>

            <input
              name="fare"
              type="number"
              min="0"
              step="0.01"
              placeholder="Enter fare"
              value={form.fare}
              onChange={update}
              required
            />

            <button className="predict-btn" type="submit" disabled={loading}>
              {loading ? "ANALYZING..." : "PREDICT SURVIVAL →"}
            </button>
          </form>
        </div>

        {/* RESULT PANEL */}
        <div className="result-panel glass">
          <div className="result-top">
            <Waves size={20} />
            <span>AI PREDICTION</span>
          </div>

          {!result && !loading && (
            <div className="empty-state">
              <Ship size={65} strokeWidth={1} />
              <h2>Awaiting Passenger</h2>
              <p>Submit passenger details to reveal the prediction.</p>
            </div>
          )}

          {loading && (
            <div className="empty-state">
              <div className="loader" />
              <h2>Analyzing passenger...</h2>
              <p>Our machine-learning model is processing the details.</p>
            </div>
          )}

          {error && (
            <p className="error">
              <AlertCircle size={17} />
              {error}
            </p>
          )}

          {result && (
            <div className="prediction">
              {/* PREDICTION STATUS */}
              <div
                className={`result-icon ${
                  result.prediction ? "survived" : "not-survived"
                }`}
              >
                {result.prediction ? "✓" : "×"}
              </div>

              <p className="result-label">PREDICTION RESULT</p>

              <h2>{result.survival_status}</h2>

              <div className="probability">
                <div>
                  <span>Survival probability</span>
                  <strong>{result.survival_probability}%</strong>
                </div>

                <div className="progress">
                  <span
                    style={{
                      width: `${result.survival_probability}%`,
                    }}
                  />
                </div>

                <div className="probability-foot">
                  <span>Survival chance</span>
                  <span>{result.survival_probability}%</span>
                </div>
              </div>

              {/* GRAPH SECTION */}
              <div className="chart-section">
                <h3>
                  <Activity size={18} />
                  Probability Analysis
                </h3>

                <div className="chart-container">
                  <div className="donut-chart">
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={90}
                          paddingAngle={4}
                          animationDuration={1200}
                          stroke="none"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>

                        <Tooltip
                          formatter={(value) => [`${value}%`, "Probability"]}
                          contentStyle={{
                            background: "#102438",
                            border: "1px solid #396078",
                            borderRadius: "10px",
                            color: "#fff",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-legend">
                    <div className="legend-item">
                      <span className="legend-name">
                        <i className="survival-dot" />
                        Survival
                      </span>
                      <strong>{result.survival_probability}%</strong>
                    </div>

                    <div className="legend-item">
                      <span className="legend-name">
                        <i className="death-dot" />
                        Non-survival
                      </span>
                      <strong>{result.non_survival_probability}%</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* INSIGHT */}
              <div className="insight-card">
                {result.prediction ? (
                  <ShieldCheck size={21} />
                ) : (
                  <AlertCircle size={21} />
                )}

                <div>
                  <strong>Model Insight</strong>
                  <p>
                    {result.prediction
                      ? "The model estimates a higher probability of survival for this passenger."
                      : "The model estimates a higher probability of non-survival for this passenger."}
                  </p>
                </div>
              </div>

              <p className="disclaimer">
                This is a machine-learning estimate, not a historical passenger
                record.
              </p>

              <button
                className="reset-btn"
                onClick={resetPrediction}
                type="button"
              >
                <RotateCcw size={15} />
                NEW PREDICTION
              </button>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        RMS TITANIC · 1912
        <span>•</span>
        POWERED BY MACHINE LEARNING
      </footer>
    </main>
  );
}

export default App;
