import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import TestCaseList from "../components/TestCaseList";
import "./AgentDetail.css";

function AgentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    Promise.all([
      axios.get(`/api/agents/${id}`),
      axios.get(`/api/agents/${id}/evaluations`),
    ])
      .then(([agentRes, evalsRes]) => {
        setAgent(agentRes.data.data);
        setEvaluations(evalsRes.data.data);
      })
      .catch(() => setError("Failed to load agent."))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleFileUpload(file) {
    if (!file || !file.type.startsWith("audio/")) {
      setUploadError("Please upload an audio file (MP3, WAV, M4A, OGG).");
      return;
    }
    setUploading(true);
    setUploadError(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await axios.post(`/api/agents/${id}/evaluate`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/agents/${id}/evaluations/${res.data.data.id}`);
    } catch (err) {
      setUploadError(
        err.response?.data?.error || "Evaluation failed. Please try again.",
      );
      setUploading(false);
    }
  }

  function onFileInputChange(e) {
    if (e.target.files[0]) handleFileUpload(e.target.files[0]);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }

  function passRate(results) {
    if (!results || results.length === 0) return null;
    const passed = results.filter((r) => r.passed).length;
    return `${passed}/${results.length}`;
  }

  if (loading)
    return (
      <div className="detail-container">
        <div className="loading-center">
          <div className="spinner"></div>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="detail-container">
        <div className="error-message">{error}</div>
        <Link to="/agents" className="back-link">
          ← Back to Dashboard
        </Link>
      </div>
    );

  return (
    <div className="detail-container">
      <Link to="/agents" className="back-link">
        ← Back to Dashboard
      </Link>

      <div className="agent-header">
        <div>
          <h2 className="agent-name">{agent.name}</h2>
          <p className="agent-meta">
            Registered {new Date(agent.createdAt).toLocaleDateString()} &middot;{" "}
            {agent.testCases.length} test cases
          </p>
        </div>
      </div>

      <button
        className="prompt-toggle"
        onClick={() => setShowPrompt((v) => !v)}
      >
        {showPrompt ? "Hide" : "Show"} System Prompt
      </button>
      {showPrompt && (
        <pre className="system-prompt-box">{agent.systemPrompt}</pre>
      )}

      <section className="section">
        <h3 className="section-title">Test Cases</h3>
        <TestCaseList testCases={agent.testCases} />
      </section>

      <section className="section">
        <h3 className="section-title">Evaluate a Recording</h3>
        <p className="section-hint">
          Upload a call recording to evaluate the agent against all test cases.
        </p>

        {uploading ? (
          <div className="upload-loading">
            <div className="spinner"></div>
            <p>Transcribing & evaluating against {agent.testCases.length} test cases...</p>
          </div>
        ) : (
          <div
            className={`upload-zone ${dragOver ? "drag-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => document.getElementById("eval-file-input").click()}
          >
            <div className="upload-icon">🎙️</div>
            <p className="upload-label">
              Drop an audio file here or <span className="upload-link">browse</span>
            </p>
            <p className="upload-formats">MP3, WAV, M4A, OGG</p>
            <input
              id="eval-file-input"
              type="file"
              accept="audio/*"
              style={{ display: "none" }}
              onChange={onFileInputChange}
            />
          </div>
        )}

        {uploadError && (
          <div className="error-message" style={{ marginTop: 12 }}>
            {uploadError}
          </div>
        )}
      </section>

      <section className="section">
        <h3 className="section-title">Past Evaluations</h3>
        {evaluations.length === 0 ? (
          <p className="empty-hint">No evaluations yet. Upload a recording above.</p>
        ) : (
          <div className="eval-list">
            {evaluations.map((ev) => {
              const rate = passRate(ev.results);
              const passed = ev.results.filter((r) => r.passed).length;
              const total = ev.results.length;
              const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
              return (
                <Link
                  key={ev.id}
                  to={`/agents/${id}/evaluations/${ev.id}`}
                  className="eval-row"
                >
                  <div className="eval-info">
                    <span className="eval-file">🎵 {ev.recordingName}</span>
                    <span className="eval-date">
                      {new Date(ev.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="eval-badge-wrap">
                    <span
                      className={`eval-badge ${pct === 100 ? "badge-pass" : pct >= 50 ? "badge-warn" : "badge-fail"}`}
                    >
                      {rate} passed ({pct}%)
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AgentDetail;
