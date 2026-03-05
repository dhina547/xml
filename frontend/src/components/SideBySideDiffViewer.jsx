/**
 * SideBySideDiffViewer Component
 * Custom side-by-side XML diff viewer with semantic highlighting
 * Shows changed text in yellow on BOTH sides, not as added/removed
 */

import React from "react";
import "../styles/SideBySideDiffViewer.css";

const SideBySideDiffViewer = ({ xml1Lines, xml2Lines, changes }) => {
  /**
   * Build a map of which lines have which changes
   * Uses improved matching to correctly classify text vs node changes
   */
  const buildChangeMap = () => {
    const changeMap = {
      left: {},
      right: {},
    };

    if (!changes || changes.length === 0) {
      return changeMap;
    }

    // Track which line numbers have been matched to avoid duplicates
    const matchedLeftLines = new Set();
    const matchedRightLines = new Set();

    // Process text_changed and attribute changes first (higher priority/more specific)
    changes.forEach((change) => {
      const changeType = change.type;

      if (changeType === "text_changed") {
        const tag = change.tag;
        const oldValue = String(change.old_value || "");
        const newValue = String(change.new_value || "");

        if (oldValue && newValue && oldValue !== newValue) {
          // Find in left file: line with tag and oldValue
          for (let i = 0; i < xml1Lines.length; i++) {
            if (matchedLeftLines.has(i)) continue;
            const line = xml1Lines[i];
            if (line.includes(`<${tag}`) && line.includes(oldValue)) {
              if (!changeMap.left[i]) changeMap.left[i] = [];
              changeMap.left[i].push(change);
              matchedLeftLines.add(i);
              break;
            }
          }

          // Find in right file: line with tag and newValue
          for (let i = 0; i < xml2Lines.length; i++) {
            if (matchedRightLines.has(i)) continue;
            const line = xml2Lines[i];
            if (line.includes(`<${tag}`) && line.includes(newValue)) {
              if (!changeMap.right[i]) changeMap.right[i] = [];
              changeMap.right[i].push(change);
              matchedRightLines.add(i);
              break;
            }
          }
        }
      } else if (
        changeType === "attribute_changed" ||
        changeType === "attribute_added" ||
        changeType === "attribute_removed"
      ) {
        const tag = change.tag;
        const attr = change.attribute;
        const oldVal = change.old_value ? String(change.old_value) : null;
        const newVal = change.new_value ? String(change.new_value) : null;

        // Find in left file if old value exists
        if (oldVal) {
          const attrPattern = `${attr}="${oldVal}"`;
          for (let i = 0; i < xml1Lines.length; i++) {
            if (matchedLeftLines.has(i)) continue;
            const line = xml1Lines[i];
            if (line.includes(`<${tag}`) && line.includes(attrPattern)) {
              if (!changeMap.left[i]) changeMap.left[i] = [];
              changeMap.left[i].push(change);
              matchedLeftLines.add(i);
              break;
            }
          }
        }

        // Find in right file if new value exists
        if (newVal) {
          const attrPattern = `${attr}="${newVal}"`;
          for (let i = 0; i < xml2Lines.length; i++) {
            if (matchedRightLines.has(i)) continue;
            const line = xml2Lines[i];
            if (line.includes(`<${tag}`) && line.includes(attrPattern)) {
              if (!changeMap.right[i]) changeMap.right[i] = [];
              changeMap.right[i].push(change);
              matchedRightLines.add(i);
              break;
            }
          }
        }
      } else if (changeType === "tag_changed") {
        const oldTag = change.old_tag;
        const newTag = change.new_tag;

        // Find in left file
        for (let i = 0; i < xml1Lines.length; i++) {
          if (matchedLeftLines.has(i)) continue;
          const line = xml1Lines[i];
          if (line.includes(`<${oldTag}`) || line.includes(`</${oldTag}>`)) {
            if (!changeMap.left[i]) changeMap.left[i] = [];
            changeMap.left[i].push(change);
            matchedLeftLines.add(i);
            break;
          }
        }

        // Find in right file
        for (let i = 0; i < xml2Lines.length; i++) {
          if (matchedRightLines.has(i)) continue;
          const line = xml2Lines[i];
          if (line.includes(`<${newTag}`) || line.includes(`</${newTag}>`)) {
            if (!changeMap.right[i]) changeMap.right[i] = [];
            changeMap.right[i].push(change);
            matchedRightLines.add(i);
            break;
          }
        }
      }
    });

    // Process node_added and node_removed (lower priority)
    // These need to highlight ALL lines of the element (opening to closing tag)
    changes.forEach((change) => {
      const changeType = change.type;

      if (changeType === "node_added") {
        const tag = change.tag;

        // Find opening tag that doesn't exist in left file
        for (let i = 0; i < xml2Lines.length; i++) {
          if (matchedRightLines.has(i)) continue;
          const line = xml2Lines[i];

          // Look for an opening tag line like <tag or <tag ...>
          if (line.includes(`<${tag}`) && !line.includes(`</${tag}>`)) {
            // Check if this exact line doesn't exist in xml1
            if (!xml1Lines.includes(line)) {
              // Get indentation level
              const indentMatch = line.match(/^(\s*)</);
              const indent = indentMatch ? indentMatch[1].length : 0;

              // Mark opening tag line
              if (!changeMap.right[i]) changeMap.right[i] = [];
              changeMap.right[i].push(change);
              matchedRightLines.add(i);

              // If this is a self-closing tag <tag/> we're done
              if (!line.includes(`<${tag}`) || line.includes("/>")) {
                break;
              }

              // Find and mark all lines until matching closing tag
              for (let j = i + 1; j < xml2Lines.length; j++) {
                if (matchedRightLines.has(j)) break;
                const nextLine = xml2Lines[j];

                if (!changeMap.right[j]) changeMap.right[j] = [];
                changeMap.right[j].push(change);
                matchedRightLines.add(j);

                // Check if this is the closing tag with matching indentation
                if (
                  nextLine.includes(`</${tag}>`) &&
                  nextLine.match(/^(\s*)</)[1].length === indent
                ) {
                  break;
                }
              }
              break;
            }
          }
        }
      } else if (changeType === "node_removed") {
        const tag = change.tag;

        // Find opening tag that doesn't exist in right file
        for (let i = 0; i < xml1Lines.length; i++) {
          if (matchedLeftLines.has(i)) continue;
          const line = xml1Lines[i];

          // Look for an opening tag line like <tag or <tag ...>
          if (line.includes(`<${tag}`) && !line.includes(`</${tag}>`)) {
            // Check if this exact line doesn't exist in xml2
            if (!xml2Lines.includes(line)) {
              // Get indentation level
              const indentMatch = line.match(/^(\s*)</);
              const indent = indentMatch ? indentMatch[1].length : 0;

              // Mark opening tag line
              if (!changeMap.left[i]) changeMap.left[i] = [];
              changeMap.left[i].push(change);
              matchedLeftLines.add(i);

              // If this is a self-closing tag <tag/> we're done
              if (!line.includes(`<${tag}`) || line.includes("/>")) {
                break;
              }

              // Find and mark all lines until matching closing tag
              for (let j = i + 1; j < xml1Lines.length; j++) {
                if (matchedLeftLines.has(j)) break;
                const nextLine = xml1Lines[j];

                if (!changeMap.left[j]) changeMap.left[j] = [];
                changeMap.left[j].push(change);
                matchedLeftLines.add(j);

                // Check if this is the closing tag with matching indentation
                if (
                  nextLine.includes(`</${tag}>`) &&
                  nextLine.match(/^(\s*)</)[1].length === indent
                ) {
                  break;
                }
              }
              break;
            }
          }
        }
      }
    });

    return changeMap;
  };

  /**
   * Get CSS class for a line based on its changes
   */
  const getLineClass = (lineChanges) => {
    if (!lineChanges || lineChanges.length === 0) return "";

    const types = lineChanges.map((c) => c.type);

    if (types.includes("node_added")) return "line-added";
    if (types.includes("node_removed")) return "line-removed";
    if (types.includes("text_changed")) return "line-text-changed";
    if (types.some((t) => t.startsWith("attribute")))
      return "line-attr-changed";
    if (types.includes("tag_changed")) return "line-tag-changed";

    return "";
  };

  /**
   * Render line with highlighted changes
   */
  const renderLine = (content, lineChanges) => {
    if (!lineChanges || lineChanges.length === 0) {
      return content;
    }

    let highlighted = content;

    lineChanges.forEach((change) => {
      if (change.type === "text_changed") {
        const valueToHighlight = change.old_value || change.new_value || "";
        if (
          valueToHighlight &&
          highlighted.includes(String(valueToHighlight))
        ) {
          highlighted = highlighted.replace(
            String(valueToHighlight),
            `<mark class="text-change">${valueToHighlight}</mark>`,
          );
        }
      } else if (
        change.type === "attribute_changed" ||
        change.type === "attribute_added" ||
        change.type === "attribute_removed"
      ) {
        const attrStr = `${change.attribute}="${change.old_value || change.new_value || ""}"`;
        if (highlighted.includes(attrStr)) {
          highlighted = highlighted.replace(
            attrStr,
            `<mark class="attr-change">${attrStr}</mark>`,
          );
        }
      } else if (change.type === "tag_changed") {
        const oldTag = change.old_tag;
        const newTag = change.new_tag;
        const tagToReplace = oldTag || newTag;

        highlighted = highlighted.replace(
          new RegExp(`<${tagToReplace}([\\s>])`, "g"),
          `<mark class="tag-change"><$${tagToReplace}$1</mark>`,
        );
      }
    });

    return highlighted;
  };

  const changeMap = buildChangeMap();
  const maxLines = Math.max(xml1Lines.length, xml2Lines.length);

  return (
    <div className="side-by-side-container">
      {/* Header */}
      <div className="diff-header">
        <div className="diff-column-header left">
          <span className="file-label">📄 File 1 (Original)</span>
          <span className="line-count">{xml1Lines.length} lines</span>
        </div>
        <div className="diff-column-header right">
          <span className="file-label">📄 File 2 (Modified)</span>
          <span className="line-count">{xml2Lines.length} lines</span>
        </div>
      </div>

      {/* Side-by-side diff viewer */}
      <div className="diff-content">
        <div className="diff-column left">
          {xml1Lines.map((line, idx) => {
            const lineChanges = changeMap.left[idx];
            const lineClass = getLineClass(lineChanges);

            return (
              <div key={`left-${idx}`} className={`diff-line ${lineClass}`}>
                <span className="line-number">{idx + 1}</span>
                <span className="line-content">
                  <code>{line}</code>
                </span>
              </div>
            );
          })}
        </div>

        <div className="diff-column right">
          {xml2Lines.map((line, idx) => {
            const lineChanges = changeMap.right[idx];
            const lineClass = getLineClass(lineChanges);

            return (
              <div key={`right-${idx}`} className={`diff-line ${lineClass}`}>
                <span className="line-number">{idx + 1}</span>
                <span className="line-content">
                  <code>{line}</code>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="diff-legend">
        <div className="legend-item">
          <span className="legend-color added">⬜</span>
          <span>Added Nodes (Green)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color removed">⬜</span>
          <span>Removed Nodes (Red)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color text-changed">⬜</span>
          <span>Changed Text (Yellow)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color attribute-changed">⬜</span>
          <span>Attribute Changes (Blue)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color tag-changed">⬜</span>
          <span>Tag Changes (Purple)</span>
        </div>
      </div>
    </div>
  );
};

export default SideBySideDiffViewer;
