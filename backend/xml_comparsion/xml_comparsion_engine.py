"""
XML Comparison Engine
This module contains all logic for comparing two XML files efficiently.
Supports large XML files, namespaces, attributes, and text content comparison.
"""

import hashlib
import json
import os
from lxml import etree
from xmldiff import main as xmldiff_main


class XMLComparisonEngine:
    """
    Handles XML file comparison with multiple strategies:
    1. Hash comparison for quick identification of identical files
    2. Tree-based structural comparison
    3. Detailed change detection using xmldiff
    4. JSON report generation
    """
    
    def __init__(self, uploads_dir="uploads", reports_dir="reports"):
        """
        Initialize the XML comparison engine.
        
        Args:
            uploads_dir: Directory to store uploaded files
            reports_dir: Directory to store comparison reports
        """
        self.uploads_dir = uploads_dir
        self.reports_dir = reports_dir
        self.file1_path = None
        self.file2_path = None
        self.changes = []
        self.summary = {
            "total_changes": 0,
            "added_nodes": 0,
            "removed_nodes": 0,
            "text_changes": 0,
            "attribute_changes": 0,
            "type_changes": 0
        }
    
    def save_files(self, file1, file2, file1_name="file1.xml", file2_name="file2.xml"):
        """
        Save uploaded files to disk.
        
        Args:
            file1: File object from request (first XML file)
            file2: File object from request (second XML file)
            file1_name: Name for first file
            file2_name: Name for second file
        
        Returns:
            Tuple of (file1_path, file2_path)
        """
        # Ensure uploads directory exists
        os.makedirs(self.uploads_dir, exist_ok=True)
        
        self.file1_path = os.path.join(self.uploads_dir, file1_name)
        self.file2_path = os.path.join(self.uploads_dir, file2_name)
        
        # Save files
        file1.save(self.file1_path)
        file2.save(self.file2_path)
        
        return self.file1_path, self.file2_path
    
    def file_hash(self, file_path, algorithm="md5"):
        """
        Calculate hash of a file using specified algorithm.
        Efficient for large files using chunked reading.
        
        Args:
            file_path: Path to the file
            algorithm: Hash algorithm (default: md5)
        
        Returns:
            Hash string in hexadecimal format
        """
        hash_func = hashlib.new(algorithm)
        
        # Read file in chunks to handle large files efficiently
        chunk_size = 8192
        with open(file_path, 'rb') as f:
            while True:
                chunk = f.read(chunk_size)
                if not chunk:
                    break
                hash_func.update(chunk)
        
        return hash_func.hexdigest()
    
    def hash_compare(self, file1_path, file2_path):
        """
        Quick comparison using file hashes.
        
        Args:
            file1_path: Path to first file
            file2_path: Path to second file
        
        Returns:
            Boolean indicating if files are identical
        """
        hash1 = self.file_hash(file1_path)
        hash2 = self.file_hash(file2_path)
        return hash1 == hash2
    
    def parse_xml(self, file_path):
        """
        Parse XML file using lxml parser.
        Handles namespaces and large files efficiently.
        
        Args:
            file_path: Path to XML file
        
        Returns:
            Parsed XML tree root element
        
        Raises:
            etree.XMLSyntaxError: If XML is malformed
        """
        try:
            parser = etree.XMLParser(remove_blank_text=True)
            tree = etree.parse(file_path, parser)
            return tree.getroot()
        except etree.XMLSyntaxError as e:
            raise ValueError(f"Invalid XML file: {str(e)}")
    
    def normalize_text(self, text):
        """
        Normalize whitespace in text for comparison.
        
        Args:
            text: Text to normalize
        
        Returns:
            Normalized text string
        """
        if text is None:
            return ""
        return text.strip()
    
    def get_element_tag(self, element):
        """
        Extract tag name without namespace.
        
        Args:
            element: XML element
        
        Returns:
            Tag name string
        """
        tag = element.tag
        # Remove namespace if present
        if '}' in tag:
            return tag.split('}')[1]
        return tag
    
    def compare_attributes(self, elem1, elem2, path):
        """
        Compare attributes of two elements.
        
        Args:
            elem1: First XML element
            elem2: Second XML element
            path: XPath for context
        
        Returns:
            List of attribute changes
        """
        changes = []
        
        # Get attributes from both elements
        attrs1 = elem1.attrib
        attrs2 = elem2.attrib
        
        # Find removed and changed attributes
        for attr_name, attr_value in attrs1.items():
            if attr_name not in attrs2:
                changes.append({
                    "type": "attribute_removed",
                    "path": path,
                    "tag": self.get_element_tag(elem1),
                    "attribute": attr_name,
                    "old_value": attr_value,
                    "new_value": None
                })
            elif attrs2[attr_name] != attr_value:
                changes.append({
                    "type": "attribute_changed",
                    "path": path,
                    "tag": self.get_element_tag(elem1),
                    "attribute": attr_name,
                    "old_value": attr_value,
                    "new_value": attrs2[attr_name]
                })
        
        # Find added attributes
        for attr_name, attr_value in attrs2.items():
            if attr_name not in attrs1:
                changes.append({
                    "type": "attribute_added",
                    "path": path,
                    "tag": self.get_element_tag(elem2),
                    "attribute": attr_name,
                    "old_value": None,
                    "new_value": attr_value
                })
        
        return changes
    
    def compare_text(self, elem1, elem2, path):
        """
        Compare text content of two elements.
        
        Args:
            elem1: First XML element
            elem2: Second XML element
            path: XPath for context
        
        Returns:
            List of text changes
        """
        changes = []
        
        text1 = self.normalize_text(elem1.text) if elem1.text else ""
        text2 = self.normalize_text(elem2.text) if elem2.text else ""
        
        if text1 != text2:
            changes.append({
                "type": "text_changed",
                "path": path,
                "tag": self.get_element_tag(elem1),
                "old_value": text1 if text1 else None,
                "new_value": text2 if text2 else None
            })
        
        return changes
    
    def compare_elements(self, elem1, elem2, path=""):
        """
        Recursively compare two XML elements and their children.
        
        Args:
            elem1: First XML element
            elem2: Second XML element
            path: XPath for context
        
        Returns:
            List of all changes found
        """
        changes = []
        
        # Build current path
        tag1 = self.get_element_tag(elem1)
        tag2 = self.get_element_tag(elem2)
        current_path = f"{path}/{tag1}" if path else f"/{tag1}"
        
        # Check if tags match
        if tag1 != tag2:
            changes.append({
                "type": "tag_changed",
                "path": path,
                "old_tag": tag1,
                "new_tag": tag2
            })
            return changes
        
        # Compare attributes
        changes.extend(self.compare_attributes(elem1, elem2, current_path))
        
        # Compare text content
        changes.extend(self.compare_text(elem1, elem2, current_path))
        
        # Compare children
        children1 = list(elem1)
        children2 = list(elem2)
        
        max_children = max(len(children1), len(children2))
        
        for i in range(max_children):
            if i < len(children1) and i < len(children2):
                # Both have child at this index - compare them
                changes.extend(self.compare_elements(children1[i], children2[i], current_path))
            elif i < len(children1):
                # Only first has child - removed
                child_tag = self.get_element_tag(children1[i])
                changes.append({
                    "type": "node_removed",
                    "path": current_path,
                    "tag": child_tag,
                    "position": i
                })
            else:
                # Only second has child - added
                child_tag = self.get_element_tag(children2[i])
                changes.append({
                    "type": "node_added",
                    "path": current_path,
                    "tag": child_tag,
                    "position": i
                })
        
        return changes
    
    def tree_compare(self, file1_path, file2_path):
        """
        Perform tree-based comparison of two XML files.
        
        Args:
            file1_path: Path to first XML file
            file2_path: Path to second XML file
        
        Returns:
            List of structural changes
        """
        try:
            root1 = self.parse_xml(file1_path)
            root2 = self.parse_xml(file2_path)
            return self.compare_elements(root1, root2)
        except ValueError as e:
            return [{"type": "error", "message": str(e)}]
    
    def xmldiff_compare(self, file1_path, file2_path):
        """
        Use xmldiff library for detailed change detection.
        Provides alternative perspective on changes.
        
        Args:
            file1_path: Path to first XML file
            file2_path: Path to second XML file
        
        Returns:
            List of changes from xmldiff
        """
        try:
            # xmldiff returns a list of operations
            diff = xmldiff_main.diff_files(file1_path, file2_path, diff_options={'ratio_mode': 'fast'})
            return diff
        except Exception as e:
            return []
    
    def classify_changes(self, changes):
        """
        Classify and count changes by type.
        
        Args:
            changes: List of change dictionaries
        
        Returns:
            Tuple of (classified_changes, summary)
        """
        classified = []
        
        for change in changes:
            change_type = change.get("type", "unknown")
            
            if change_type == "attribute_added":
                self.summary["attribute_changes"] += 1
                classified.append(change)
            elif change_type == "attribute_removed":
                self.summary["attribute_changes"] += 1
                classified.append(change)
            elif change_type == "attribute_changed":
                self.summary["attribute_changes"] += 1
                classified.append(change)
            elif change_type == "text_changed":
                self.summary["text_changes"] += 1
                classified.append(change)
            elif change_type == "node_added":
                self.summary["added_nodes"] += 1
                classified.append(change)
            elif change_type == "node_removed":
                self.summary["removed_nodes"] += 1
                classified.append(change)
            elif change_type == "tag_changed":
                self.summary["type_changes"] += 1
                classified.append(change)
            elif change_type == "error":
                classified.append(change)
        
        self.summary["total_changes"] = len(classified)
        return classified
    
    def format_xml_pretty(self, file_path):
        """
        Format XML file as pretty-printed string with indentation.
        Preserves structure for side-by-side diff display.
        
        Args:
            file_path: Path to XML file
        
        Returns:
            Pretty-printed XML string (split into lines)
        """
        try:
            parser = etree.XMLParser(remove_blank_text=False)
            tree = etree.parse(file_path, parser)
            # Pretty print with 2-space indentation
            xml_str = etree.tostring(
                tree.getroot(),
                pretty_print=True,
                encoding='unicode'
            )
            # Return as list of lines, stripped of trailing whitespace
            lines = xml_str.split('\n')
            # Remove empty last line if present
            if lines and lines[-1].strip() == '':
                lines = lines[:-1]
            return lines
        except Exception as e:
            return [f"<!-- Error formatting XML: {str(e)} -->"]
    
    def generate_json_report(self, file1_path, file2_path):
        """
        Generate complete JSON report of XML comparison.
        
        Args:
            file1_path: Path to first XML file
            file2_path: Path to second XML file
        
        Returns:
            Dictionary containing summary, changes, and formatted XML content
        """
        # Reset state
        self.changes = []
        self.summary = {
            "total_changes": 0,
            "added_nodes": 0,
            "removed_nodes": 0,
            "text_changes": 0,
            "attribute_changes": 0,
            "type_changes": 0
        }
        
        # Format XML content for side-by-side display
        xml1_lines = self.format_xml_pretty(file1_path)
        xml2_lines = self.format_xml_pretty(file2_path)
        
        # Step 1: Hash comparison
        if self.hash_compare(file1_path, file2_path):
            return {
                "summary": {
                    "status": "identical",
                    "total_changes": 0,
                    "added_nodes": 0,
                    "removed_nodes": 0,
                    "text_changes": 0,
                    "attribute_changes": 0,
                    "type_changes": 0
                },
                "changes": [],
                "message": "Files are identical",
                "xml1_lines": xml1_lines,
                "xml2_lines": xml2_lines
            }
        
        # Step 2-3: Tree comparison
        changes = self.tree_compare(file1_path, file2_path)
        
        # Step 4: Classify and summarize changes
        classified_changes = self.classify_changes(changes)
        
        # Step 5: Generate report with XML content
        report = {
            "summary": self.summary,
            "changes": classified_changes,
            "xml1_lines": xml1_lines,
            "xml2_lines": xml2_lines
        }
        
        return report
    
    def save_report(self, report, report_name="report.json"):
        """
        Save JSON report to disk.
        
        Args:
            report: Dictionary containing report data
            report_name: Name of report file
        
        Returns:
            Path to saved report
        """
        os.makedirs(self.reports_dir, exist_ok=True)
        
        report_path = os.path.join(self.reports_dir, report_name)
        
        with open(report_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        return report_path
    
    def compare(self, file1, file2):
        """
        Main comparison method - handles entire workflow.
        
        Args:
            file1: File object (first XML file)
            file2: File object (second XML file)
        
        Returns:
            Dictionary with comparison results
        """
        try:
            # Save files
            self.save_files(file1, file2)
            
            # Generate comparison report
            report = self.generate_json_report(self.file1_path, self.file2_path)
            
            # Save report to disk
            self.save_report(report)
            
            return {
                "success": True,
                "report": report
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
