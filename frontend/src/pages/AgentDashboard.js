import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AgentCard from "../components/AgentCard";
import "./AgentDashboard.css";

function AgentDashboard() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formPrompt, setFormPrompt] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState(null);

  useEffect(() => {
    fetchAgents();
  }, []);

  async function fetchAgents() {
    try {
      const res = await axios.get("/api/agents");
      setAgents(res.data.data);
    } catch {
      setError("Failed to load agents.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!formName.trim() || !formPrompt.trim()) return;
    setCreating(true);
    setCreateError(null);
    try {
      const res = await axios.post("/api/agents", {
        name: formName.trim(),
        systemPrompt: formPrompt.trim(),
      });
      navigate(`/agents/${res.data.data.id}`);
    } catch (err) {
      setCreateError(
        err.response?.data?.error || "Failed to create agent. Please try again.",
      );
      setCreating(false);
    }
  }

  async function handleDelete(agentId) {
    try {
      await axios.delete(`/api/agents/${agentId}`);
      setAgents((prev) => prev.filter((a) => a.id !== agentId));
    } catch {
      alert("Failed to delete agent.");
    }
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h2 className="dashboard-title">Agent Dashboard</h2>
          <p className="dashboard-subtitle">
            Register AI agents and evaluate their performance with auto-generated test cases
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setShowForm((v) => !v);
            setCreateError(null);
          }}
        >
          {showForm ? "Cancel" : "+ Register Agent"}
        </button>
      </div>

      {showForm && (
        <div className="register-form-card">
          <h3 className="form-title">Register New Agent</h3>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Agent Name</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g. Customer Support Bot"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                disabled={creating}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">System Prompt</label>
              <textarea
                className="form-textarea"
                placeholder="Paste the agent's system prompt here. Test cases will be generated based on this."
                value={formPrompt}
                onChange={(e) => setFormPrompt(e.target.value)}
                rows={6}
                disabled={creating}
                required
              />
            </div>
            {createError && (
              <div className="error-message" style={{ marginBottom: 16 }}>
                {createError}
              </div>
            )}
            <button
              type="submit"
              className="btn-primary"
              disabled={creating || !formName.trim() || !formPrompt.trim()}
            >
              {creating ? (
                <>
                  <span className="btn-spinner"></span>
                  Generating test cases...
                </>
              ) : (
                "Register & Generate Test Cases"
              )}
            </button>
          </form>
        </div>
      )}

      {loading && (
        <div className="loading-center">
          <div className="spinner"></div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {!loading && agents.length === 0 && !showForm && (
        <div className="empty-state">
          <div className="empty-icon">🤖</div>
          <p>No agents registered yet.</p>
          <p className="empty-hint">
            Click "Register Agent" to add your first agent.
          </p>
        </div>
      )}

      <div className="agents-grid">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}

export default AgentDashboard;
