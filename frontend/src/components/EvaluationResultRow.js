import React from "react";
import "./EvaluationResultRow.css";

function EvaluationResultRow({ result }) {
  return (
    <div className={`result-row ${result.passed ? "row-pass" : "row-fail"}`}>
      <div className="col-desc">
        <p className="row-description">{result.description}</p>
        <p className="row-criterion">{result.criterion}</p>
      </div>
      <div className="col-status">
        <span className={`status-badge ${result.passed ? "badge-pass" : "badge-fail"}`}>
          {result.passed ? "✓ PASS" : "✗ FAIL"}
        </span>
      </div>
      <div className="col-reason">
        <p className="row-reason">{result.reason}</p>
      </div>
    </div>
  );
}

export default EvaluationResultRow;
