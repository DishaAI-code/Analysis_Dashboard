import React from "react";
import "./ResultsDisplay.css";
import ChatDisplay from "./ChatDisplay";

function ResultsDisplay({ results }) {
  return (
    <div className="results-container">
      <div className="results-header">
        <h2> Analysis Results</h2>
        <p>File: {results.fileName}</p>
      </div>

      <div className="results-grid">
        <div className="result-card analysis-card">
          <div className="card-header">
            <h3>Intent & Sentiment</h3>
          </div>
          <div className="card-content">
            {results.analysis ? (
              <div className="analysis-content">
                <p>
                  <strong>Intent:</strong> {results.analysis.intent}
                </p>
                <p>
                  <strong>Sentiment:</strong> {results.analysis.sentiment}{" "}
                  {results.analysis.confidence
                    ? `(${Math.round(results.analysis.confidence * 100)}%)`
                    : null}
                </p>
                {results.analysis.reason && (
                  <p className="analysis-reason">{results.analysis.reason}</p>
                )}
              </div>
            ) : (
              <p>No analysis available.</p>
            )}
          </div>
        </div>
        <div className="result-card transcript-card">
          <div className="card-header">
            <h3> Conversation</h3>
          </div>
          <div className="card-content">
            {results.chatMessages && results.chatMessages.length > 0 ? (
              <ChatDisplay messages={results.chatMessages} />
            ) : (
              <p>{results.transcript}</p>
            )}
          </div>
        </div>

        <div className="result-card summary-card">
          <div className="card-header">
            <h3>Summary</h3>
          </div>
          <div className="card-content">
            <p>{results.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResultsDisplay;
