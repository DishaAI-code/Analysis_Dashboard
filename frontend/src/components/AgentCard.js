import React from "react";
import { Link } from "react-router-dom";
import "./AgentCard.css";

function AgentCard({ agent, onDelete }) {
  function handleDelete(e) {
    e.preventDefault();
    if (window.confirm(`Delete agent "${agent.name}"? This cannot be undone.`)) {
      onDelete(agent.id);
    }
  }

  return (
    <Link to={`/agents/${agent.id}`} className="agent-card">
      <div className="agent-card-body">
        <div className="agent-card-icon">🤖</div>
        <div className="agent-card-info">
          <h3 className="agent-card-name">{agent.name}</h3>
          <p className="agent-card-meta">
            {agent.testCases.length} test case{agent.testCases.length !== 1 ? "s" : ""}
          </p>
          <p className="agent-card-date">
            Added {new Date(agent.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <button className="agent-card-delete" onClick={handleDelete} title="Delete agent">
        ✕
      </button>
    </Link>
  );
}

export default AgentCard;
