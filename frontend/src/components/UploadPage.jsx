/**
 * UploadPage Component
 * Handles XML file uploads and initiates comparison
 */

import React, { useState, useRef } from "react";
import "../styles/UploadPage.css";

const UploadPage = ({ onCompare, isLoading }) => {
  // State for file inputs
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [error, setError] = useState("");

  // Refs for file inputs
  const fileInput1 = useRef(null);
  const fileInput2 = useRef(null);

  /**
   * Handle file selection for first file
   */
  const handleFile1Change = (e) => {
    const selectedFile = e.target.files[0];

    // Validate file type
    if (selectedFile && !selectedFile.name.endsWith(".xml")) {
      setError("File 1 must be an XML file");
      setFile1(null);
      return;
    }

    setFile1(selectedFile);
    setError("");
  };

  /**
   * Handle file selection for second file
   */
  const handleFile2Change = (e) => {
    const selectedFile = e.target.files[0];

    // Validate file type
    if (selectedFile && !selectedFile.name.endsWith(".xml")) {
      setError("File 2 must be an XML file");
      setFile2(null);
      return;
    }

    setFile2(selectedFile);
    setError("");
  };

  /**
   * Handle compare button click
   */
  const handleCompare = (e) => {
    e.preventDefault();

    // Validate both files are selected
    if (!file1 || !file2) {
      setError("Please select both XML files");
      return;
    }

    // Call parent callback with files
    onCompare(file1, file2);
  };

  /**
   * Reset form
   */
  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setError("");
    fileInput1.current.value = "";
    fileInput2.current.value = "";
  };

  /**
   * Trigger file input click
   */
  const triggerFileInput = (inputRef) => {
    inputRef.current.click();
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        <h1>XML Comparison Tool</h1>
        <p className="subtitle">
          Upload two XML files to compare their differences
        </p>

        <form className="upload-form" onSubmit={handleCompare}>
          {/* File 1 Upload */}
          <div className="file-input-group">
            <label>File 1 (XML)</label>
            <div className="file-input-wrapper">
              <input
                ref={fileInput1}
                type="file"
                accept=".xml"
                onChange={handleFile1Change}
                disabled={isLoading}
                className="hidden-input"
              />
              <button
                type="button"
                className="file-input-button"
                onClick={() => triggerFileInput(fileInput1)}
                disabled={isLoading}
              >
                {file1 ? "✓ " + file1.name : "Choose File"}
              </button>
            </div>
            {file1 && (
              <p className="file-info">
                Size: {(file1.size / 1024).toFixed(2)} KB
              </p>
            )}
          </div>

          {/* File 2 Upload */}
          <div className="file-input-group">
            <label>File 2 (XML)</label>
            <div className="file-input-wrapper">
              <input
                ref={fileInput2}
                type="file"
                accept=".xml"
                onChange={handleFile2Change}
                disabled={isLoading}
                className="hidden-input"
              />
              <button
                type="button"
                className="file-input-button"
                onClick={() => triggerFileInput(fileInput2)}
                disabled={isLoading}
              >
                {file2 ? "✓ " + file2.name : "Choose File"}
              </button>
            </div>
            {file2 && (
              <p className="file-info">
                Size: {(file2.size / 1024).toFixed(2)} KB
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}

          {/* Buttons */}
          <div className="button-group">
            <button
              type="submit"
              className="btn-primary"
              disabled={!file1 || !file2 || isLoading}
            >
              {isLoading ? "Comparing..." : "Compare XML Files"}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
              disabled={isLoading}
            >
              Reset
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="info-box">
          <h3>Features</h3>
          <ul>
            <li>✓ Compare XML structure and content</li>
            <li>✓ Detect added, removed, and changed elements</li>
            <li>✓ Highlight attribute differences</li>
            <li>✓ Support for large files (up to 50MB)</li>
            <li>✓ Download comparison report as JSON</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
