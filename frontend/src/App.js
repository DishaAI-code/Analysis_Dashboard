import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./App.css";
import AgentDashboard from "./pages/AgentDashboard";
import AgentDetail from "./pages/AgentDetail";
import EvaluationResult from "./pages/EvaluationResult";

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <div className="header-brand">
            <h1>🎙️ Vocarix</h1>
            <p>Voice Call Analysis Platform</p>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<AgentDashboard />} />
          <Route path="/agents/:id" element={<AgentDetail />} />
          <Route
            path="/agents/:agentId/evaluations/:evalId"
            element={<EvaluationResult />}
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
