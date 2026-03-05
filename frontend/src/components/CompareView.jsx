/**
 * CompareView Component
 * Displays XML comparison results with side-by-side diff viewer
 */

import React from "react";
import DiffHighlight from "./DiffHighlight";
import SideBySideDiffViewer from "./SideBySideDiffViewer";
import "../styles/CompareView.css";

const CompareView = ({ report, onDownload, onBack }) => {
  // State for active view
  const [activeView, setActiveView] = React.useState("diff"); // 'diff' or 'summary'

  /**
   * Get icon for change type
   */
  const getChangeIcon = (changeType) => {
    switch (changeType) {
      case "node_added":
        return "➕";
      case "node_removed":
        return "➖";
      case "text_changed":
        return "✏️";
      case "attribute_added":
      case "attribute_removed":
      case "attribute_changed":
        return "🏷️";
      case "tag_changed":
        return "🔄";
      default:
        return "❓";
    }
  };

  /**
   * Get color class for change type
   */
  const getChangeColorClass = (changeType) => {
    switch (changeType) {
      case "node_added":
        return "change-added";
      case "node_removed":
        return "change-removed";
      case "text_changed":
        return "change-text";
      case "attribute_added":
      case "attribute_removed":
      case "attribute_changed":
        return "change-attribute";
      case "tag_changed":
        return "change-type";
      default:
        return "";
    }
  };

  /**
   * Format change description for display
   */
  const formatChangeDescription = (change) => {
    switch (change.type) {
      case "node_added":
        return `Added node: <${change.tag}> at position ${change.position}`;
      case "node_removed":
        return `Removed node: <${change.tag}> at position ${change.position}`;
      case "text_changed":
        return `Text in <${change.tag}>: "${change.old_value || "(empty)"}" → "${change.new_value || "(empty)"}"`;
      case "attribute_added":
        return `Added attribute ${change.attribute}="${change.new_value}" in <${change.tag}>`;
      case "attribute_removed":
        return `Removed attribute ${change.attribute}="${change.old_value}" from <${change.tag}>`;
      case "attribute_changed":
        return `Changed attribute ${change.attribute} in <${change.tag}>: "${change.old_value}" → "${change.new_value}"`;
      case "tag_changed":
        return `Tag changed from <${change.old_tag}> to <${change.new_tag}>`;
      default:
        return "Unknown change";
    }
  };

  // Check if files are identical
  const isIdentical = report.summary.total_changes === 0;

  return (
    <div className="compare-view">
      {/* Header */}
      <div className="compare-header">
        <h1>Comparison Results</h1>
        <div className="header-actions">
          <button className="btn-back" onClick={onBack}>
            ← Back to Upload
          </button>
          <button className="btn-download" onClick={onDownload}>
            ⬇️ Download Report
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <div className="view-tabs">
        <button
          className={`tab-button ${activeView === "diff" ? "active" : ""}`}
          onClick={() => setActiveView("diff")}
        >
          📊 Side-by-Side Diff
        </button>
        <button
          className={`tab-button ${activeView === "summary" ? "active" : ""}`}
          onClick={() => setActiveView("summary")}
        >
          📋 Summary & Changes
        </button>
      </div>

      {/* Diff View */}
      {activeView === "diff" && (
        <div className="diff-view-container">
          {report.xml1_lines && report.xml2_lines ? (
            <SideBySideDiffViewer
              xml1Lines={report.xml1_lines}
              xml2Lines={report.xml2_lines}
              changes={report.changes}
            />
          ) : (
            <div className="no-content-message">
              XML content not available for display
            </div>
          )}
        </div>
      )}

      {/* Summary View */}
      {activeView === "summary" && (
        <div className="summary-view-container">
          <div className="summary-section">
            <h2>Summary</h2>
            <div
              className={`summary-box ${isIdentical ? "identical" : "different"}`}
            >
              {isIdentical ? (
                <div className="identical-message">
                  <h3>✅ Files are Identical</h3>
                  <p>No differences detected between the two XML files.</p>
                </div>
              ) : (
                <div className="summary-stats">
                  <div className="stat">
                    <span className="stat-label">Total Changes:</span>
                    <span className="stat-value">
                      {report.summary.total_changes}
                    </span>
                  </div>
                  {report.summary.added_nodes > 0 && (
                    <div className="stat added">
                      <span className="stat-label">Added Nodes:</span>
                      <span className="stat-value">
                        {report.summary.added_nodes}
                      </span>
                    </div>
                  )}
                  {report.summary.removed_nodes > 0 && (
                    <div className="stat removed">
                      <span className="stat-label">Removed Nodes:</span>
                      <span className="stat-value">
                        {report.summary.removed_nodes}
                      </span>
                    </div>
                  )}
                  {report.summary.text_changes > 0 && (
                    <div className="stat text">
                      <span className="stat-label">Text Changes:</span>
                      <span className="stat-value">
                        {report.summary.text_changes}
                      </span>
                    </div>
                  )}
                  {report.summary.attribute_changes > 0 && (
                    <div className="stat attribute">
                      <span className="stat-label">Attribute Changes:</span>
                      <span className="stat-value">
                        {report.summary.attribute_changes}
                      </span>
                    </div>
                  )}
                  {report.summary.type_changes > 0 && (
                    <div className="stat type">
                      <span className="stat-label">Type Changes:</span>
                      <span className="stat-value">
                        {report.summary.type_changes}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Changes List */}
          {!isIdentical && (
            <div className="changes-section">
              <h2>Detailed Changes</h2>
              <div className="changes-list">
                {report.changes.map((change, index) => (
                  <div
                    key={index}
                    className={`change-item ${getChangeColorClass(change.type)}`}
                  >
                    <div className="change-header">
                      <span className="change-icon">
                        {getChangeIcon(change.type)}
                      </span>
                      <span className="change-type">
                        {change.type.replace(/_/g, " ").toUpperCase()}
                      </span>
                    </div>
                    <div className="change-description">
                      {formatChangeDescription(change)}
                    </div>
                    {change.path && (
                      <div className="change-path">
                        <strong>Path:</strong> {change.path}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="legend-section">
        <h3>Legend</h3>
        <div className="legend">
          <div className="legend-item">
            <span className="legend-color added">⬜</span>
            <span>Added Nodes (Green)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color removed">⬜</span>
            <span>Removed Nodes (Red)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color text">⬜</span>
            <span>Changed Text (Yellow)</span>
          </div>
          <div className="legend-item">
            <span className="legend-color attribute">⬜</span>
            <span>Attribute Changes (Blue)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompareView;
