import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import EvaluationResultRow from "../components/EvaluationResultRow";
import ChatDisplay from "../components/ChatDisplay";
import "./EvaluationResult.css";

function EvaluationResult() {
  const { agentId, evalId } = useParams();
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    axios
      .get(`/api/agents/${agentId}/evaluations/${evalId}`)
      .then((res) => setEvaluation(res.data.data))
      .catch(() => setError("Failed to load evaluation."))
      .finally(() => setLoading(false));
  }, [agentId, evalId]);

  if (loading)
    return (
      <div className="result-container">
        <div className="loading-center">
          <div className="spinner"></div>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="result-container">
        <div className="error-message">{error}</div>
        <Link to={`/agents/${agentId}`} className="back-link">
          ← Back to Agent
        </Link>
      </div>
    );

  const passed = evaluation.results.filter((r) => r.passed).length;
  const total = evaluation.results.length;
  const pct = total > 0 ? Math.round((passed / total) * 100) : 0;
  const allPass = passed === total;
  const mostPass = pct >= 50;

  return (
    <div className="result-container">
      <Link to={`/agents/${agentId}`} className="back-link">
        ← Back to {evaluation.agentName || "Agent"}
      </Link>

      <div className="result-header">
        <div className="result-title-row">
          <h2 className="result-title">Evaluation Results</h2>
          <span
            className={`score-badge ${allPass ? "badge-pass" : mostPass ? "badge-warn" : "badge-fail"}`}
          >
            {passed}/{total} passed ({pct}%)
          </span>
        </div>
        <p className="result-meta">
          🎵 {evaluation.recordingName} &middot;{" "}
          {new Date(evaluation.createdAt).toLocaleString()}
        </p>
      </div>

      <div className="results-table">
        <div className="table-header">
          <span className="col-desc">Test Case</span>
          <span className="col-status">Result</span>
          <span className="col-reason">Reason</span>
        </div>
        {evaluation.results.map((r) => (
          <EvaluationResultRow key={r.testCaseId} result={r} />
        ))}
      </div>

      {evaluation.analyzerCheckResults && evaluation.analyzerCheckResults.length > 0 && (
        <div className="results-table" style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 12 }}>Conversation Robustness Checks</h3>
          <div className="table-header">
            <span className="col-desc">Check</span>
            <span className="col-status">Result</span>
            <span className="col-reason">Reason</span>
          </div>
          {evaluation.analyzerCheckResults.map((r) => (
            <EvaluationResultRow
              key={r.id}
              result={{
                description: r.label,
                criterion: r.criterion,
                passed: r.passed,
                reason: r.reason,
              }}
            />
          ))}
        </div>
      )}

      <div className="transcript-section">
        <button
          className="prompt-toggle"
          onClick={() => setShowTranscript((v) => !v)}
        >
          {showTranscript ? "Hide" : "Show"} Conversation Transcript
        </button>
        {showTranscript && (
          <div className="transcript-box">
            {evaluation.chatMessages && evaluation.chatMessages.length > 1 ? (
              <ChatDisplay messages={evaluation.chatMessages} />
            ) : (
              <pre className="raw-transcript">{evaluation.transcript}</pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default EvaluationResult;
