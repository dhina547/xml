/**
 * Page Component
 * Manages application state and API communication with Flask backend
 * Handles file upload, comparison, and report download
 */

import React, { useState } from "react";
import UploadPage from "../components/UploadPage";
import CompareView from "../components/CompareView";
import "../styles/Page.css";

const Page = () => {
  // State management
  const [currentPage, setCurrentPage] = useState("upload"); // 'upload' or 'compare'
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [comparisonReport, setComparisonReport] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({
    file1: null,
    file2: null,
  });

  // API base URL - adjust if Flask backend is on different host
  const API_BASE_URL = "http://localhost:5000";

  /**
   * Handle file comparison
   * Sends files to Flask backend via FormData
   */
  const handleCompare = async (file1, file2) => {
    setIsLoading(true);
    setError("");

    try {
      // Create FormData for multipart/form-data request
      const formData = new FormData();
      formData.append("file1", file1);
      formData.append("file2", file2);

      // Send POST request to Flask backend
      const response = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData,
      });

      // Parse response
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Comparison failed");
      }

      if (data.success) {
        // Store results and switch to comparison view
        setComparisonReport(data.report);
        setUploadedFiles({ file1, file2 });
        setCurrentPage("compare");
      } else {
        throw new Error(data.error || "Unknown error occurred");
      }
    } catch (err) {
      setError(`Error: ${err.message}`);
      console.error("Comparison error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle report download
   * Downloads the JSON report from Flask backend
   */
  const handleDownloadReport = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/download-report`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Download failed");
      }

      // Get the blob from response
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "comparison_report.json";

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err) {
      setError(`Download error: ${err.message}`);
      console.error("Download error:", err);
    }
  };

  /**
   * Handle back to upload page
   */
  const handleBack = () => {
    setCurrentPage("upload");
    setComparisonReport(null);
    setUploadedFiles({ file1: null, file2: null });
    setError("");
  };

  return (
    <div className="page-container">
      {/* Global Error Message */}
      {error && (
        <div className="global-error">
          <div className="error-content">
            <span className="error-icon">⚠️</span>
            <span className="error-text">{error}</span>
            <button className="error-close" onClick={() => setError("")}>
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Render appropriate page based on state */}
      {currentPage === "upload" ? (
        <UploadPage onCompare={handleCompare} isLoading={isLoading} />
      ) : (
        <CompareView
          report={comparisonReport}
          onDownload={handleDownloadReport}
          onBack={handleBack}
        />
      )}
    </div>
  );
};

export default Page;
