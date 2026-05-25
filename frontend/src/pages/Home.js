import React, { useState } from "react";
import axios from "axios";
import UploadForm from "../components/UploadForm";
import ResultsDisplay from "../components/ResultsDisplay";

function Home() {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (file) => {
    setLoading(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResults(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "An error occurred during processing",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-content">
      <UploadForm onUpload={handleFileUpload} loading={loading} />

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Processing your audio file...</p>
        </div>
      )}

      {results && <ResultsDisplay results={results} />}
    </main>
  );
}

export default Home;
