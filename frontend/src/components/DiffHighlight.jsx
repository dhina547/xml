/**
 * DiffHighlight Component
 * Highlights differences in XML content with color coding
 *
 * Colors:
 * - Green: Added nodes
 * - Red: Removed nodes
 * - Yellow: Changed text
 * - Blue: Attribute changes
 */

import React from "react";
import "../styles/DiffHighlight.css";

const DiffHighlight = ({ change }) => {
  /**
   * Determine highlight class based on change type
   */
  const getHighlightClass = () => {
    switch (change.type) {
      case "node_added":
        return "highlight-added";
      case "node_removed":
        return "highlight-removed";
      case "text_changed":
        return "highlight-changed";
      case "attribute_added":
      case "attribute_removed":
      case "attribute_changed":
        return "highlight-attribute";
      case "tag_changed":
        return "highlight-changed";
      default:
        return "";
    }
  };

  /**
   * Format change description
   */
  const getDescription = () => {
    switch (change.type) {
      case "node_added":
        return `Added node: <${change.tag}>`;
      case "node_removed":
        return `Removed node: <${change.tag}>`;
      case "text_changed":
        return `Text changed: "${change.old_value}" → "${change.new_value}"`;
      case "attribute_added":
        return `Added attribute: ${change.attribute}="${change.new_value}"`;
      case "attribute_removed":
        return `Removed attribute: ${change.attribute}="${change.old_value}"`;
      case "attribute_changed":
        return `Changed attribute: ${change.attribute}="${change.old_value}" → "${change.new_value}"`;
      case "tag_changed":
        return `Tag changed: <${change.old_tag}> → <${change.new_tag}>`;
      default:
        return "Unknown change";
    }
  };

  return (
    <div className={`diff-highlight ${getHighlightClass()}`}>
      <span className="diff-description">{getDescription()}</span>
      {change.path && <span className="diff-path">{change.path}</span>}
    </div>
  );
};

export default DiffHighlight;
