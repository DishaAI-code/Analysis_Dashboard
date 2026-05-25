import React from "react";
import "./TestCaseList.css";

function TestCaseList({ testCases }) {
  if (!testCases || testCases.length === 0) {
    return <p className="tc-empty">No test cases generated.</p>;
  }

  return (
    <ol className="tc-list">
      {testCases.map((tc, i) => (
        <li key={tc.id} className="tc-item">
          <div className="tc-number">{i + 1}</div>
          <div className="tc-content">
            <p className="tc-description">{tc.description}</p>
            <p className="tc-criterion">{tc.criterion}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default TestCaseList;
