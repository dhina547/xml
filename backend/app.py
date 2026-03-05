"""
Flask Backend for XML Comparison Application

This application provides API endpoints for:
- Uploading two XML files
- Comparing them using the XMLComparisonEngine
- Returning structured JSON results
- Downloading comparison reports
"""

import os
import json
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from xml_comparsion.xml_comparsion_engine import XMLComparisonEngine

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
REPORTS_FOLDER = 'reports'
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB max file size

# Create required directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(REPORTS_FOLDER, exist_ok=True)

# Initialize comparison engine
comparison_engine = XMLComparisonEngine(
    uploads_dir=UPLOAD_FOLDER,
    reports_dir=REPORTS_FOLDER
)


@app.route('/', methods=['GET'])
def health_check():
    """
    Health check endpoint to verify API is running.
    
    Returns:
        JSON with status
    """
    return jsonify({
        "status": "ok",
        "message": "XML Comparison API is running",
        "version": "1.0.0"
    }), 200


@app.route('/upload', methods=['POST'])
def upload_files():
    """
    API endpoint to upload and compare two XML files.
    
    Expected request:
    - Form data with 'file1' and 'file2' file inputs
    
    Returns:
        JSON with comparison results or error message
    """
    try:
        # Validate files are present
        if 'file1' not in request.files or 'file2' not in request.files:
            return jsonify({
                "success": False,
                "error": "Missing files. Please upload both file1 and file2"
            }), 400
        
        file1 = request.files['file1']
        file2 = request.files['file2']
        
        # Validate files are not empty
        if file1.filename == '' or file2.filename == '':
            return jsonify({
                "success": False,
                "error": "Files must have names"
            }), 400
        
        # Validate file extensions are XML
        if not (file1.filename.endswith('.xml') and file2.filename.endswith('.xml')):
            return jsonify({
                "success": False,
                "error": "Both files must be XML files (.xml)"
            }), 400
        
        # Check file sizes
        file1.seek(0, 2)  # Seek to end
        file1_size = file1.tell()
        file1.seek(0)  # Reset
        
        file2.seek(0, 2)
        file2_size = file2.tell()
        file2.seek(0)
        
        if file1_size > MAX_FILE_SIZE or file2_size > MAX_FILE_SIZE:
            return jsonify({
                "success": False,
                "error": f"File size limit is {MAX_FILE_SIZE / (1024*1024):.0f}MB"
            }), 413
        
        # Perform comparison
        result = comparison_engine.compare(file1, file2)
        
        if result["success"]:
            return jsonify({
                "success": True,
                "report": result["report"]
            }), 200
        else:
            return jsonify({
                "success": False,
                "error": result["error"]
            }), 400
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500


@app.route('/download-report', methods=['GET'])
def download_report():
    """
    API endpoint to download the last generated comparison report.
    
    Returns:
        JSON file for download
    """
    try:
        report_path = os.path.join(REPORTS_FOLDER, 'report.json')
        
        # Check if report exists
        if not os.path.exists(report_path):
            return jsonify({
                "success": False,
                "error": "No report found. Please perform a comparison first."
            }), 404
        
        # Return file for download
        return send_file(
            report_path,
            mimetype='application/json',
            as_attachment=True,
            download_name='comparison_report.json'
        )
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error downloading report: {str(e)}"
        }), 500


@app.route('/health', methods=['GET'])
def health():
    """
    Detailed health check endpoint.
    
    Returns:
        JSON with system status
    """
    return jsonify({
        "status": "healthy",
        "upload_folder": os.path.exists(UPLOAD_FOLDER),
        "reports_folder": os.path.exists(REPORTS_FOLDER),
        "max_file_size_mb": MAX_FILE_SIZE / (1024 * 1024)
    }), 200


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({
        "success": False,
        "error": "Endpoint not found"
    }), 404


@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors."""
    return jsonify({
        "success": False,
        "error": "Internal server error"
    }), 500


if __name__ == '__main__':
    # Run Flask development server
    # For production, use gunicorn or similar WSGI server
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000,
        threaded=True
    )
