import React, { useRef } from "react";
import "./UploadForm.css";

function UploadForm({ onUpload, loading }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type (audio files only)
      if (!file.type.startsWith("audio/")) {
        alert("Please select an audio file");
        return;
      }
      onUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("audio/")) {
      onUpload(file);
    } else {
      alert("Please drop an audio file");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="upload-form">
      <div
        className="upload-box"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <div className="upload-content">
          <div className="upload-icon">📁</div>
          <h2>Upload Voice Recording</h2>
          <p>Drag and drop your audio file here or click to browse</p>
          <p className="supported-formats">Supported: MP3, WAV, M4A, OGG</p>
          <button
            className="browse-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            {loading ? "Processing..." : "Choose File"}
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          style={{ display: "none" }}
          disabled={loading}
        />
      </div>
    </div>
  );
}

export default UploadForm;
