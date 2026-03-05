# XML Comparison Web Application

A complete full-stack application for comparing two XML files with visual diff highlighting and detailed change reporting.

## Features

✅ **Upload and Compare** - Upload two XML files and compare them  
✅ **Efficient Comparison** - Uses hash comparison for quick identical file detection  
✅ **Detailed Analysis** - Tree-based structural comparison with xmldiff integration  
✅ **Large File Support** - Handles large XML files (up to 50MB) efficiently  
✅ **Visual Highlighting** - Color-coded differences (Green: Added, Red: Removed, Yellow: Changed, Blue: Attributes)  
✅ **JSON Reports** - Download detailed comparison reports as JSON  
✅ **Responsive UI** - Works on desktop and mobile devices

## Project Structure

```
xml/
├── backend/
│   ├── app.py                          # Flask application
│   ├── requirements.txt                # Python dependencies
│   ├── xml_comparsion/
│   │   ├── __init__.py
│   │   └── xml_comparsion_engine.py    # Core comparison logic
│   ├── uploads/                        # Uploaded files storage
│   └── reports/                        # Generated reports storage
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── UploadPage.jsx          # File upload UI
    │   │   ├── CompareView.jsx         # Results display
    │   │   └── DiffHighlight.jsx       # Difference highlighting
    │   ├── pages/
    │   │   └── Page.jsx                # State management & API calls
    │   ├── styles/
    │   │   ├── index.css
    │   │   ├── App.css
    │   │   ├── Page.css
    │   │   ├── UploadPage.css
    │   │   ├── CompareView.css
    │   │   └── DiffHighlight.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── public/
    │   └── index.html
    ├── vite.config.js
    └── package.json
```

## Installation & Setup

### Backend Setup

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Create virtual environment (optional but recommended):**

   ```bash
   python -m venv venv

   # On Windows:
   venv\Scripts\activate

   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Run Flask server:**
   ```bash
   python app.py
   ```

The Flask API will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**

   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies:**

   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The application will open on `http://localhost:5173`

## Usage

1. **Open Application** - Navigate to `http://localhost:5173` in your browser
2. **Upload Files** - Select two XML files to compare
3. **Compare** - Click "Compare XML Files" button
4. **View Results** - See detailed differences with color highlighting
5. **Download Report** - Download the JSON comparison report

## API Endpoints

### POST /upload

Upload and compare two XML files

**Request:**

- Content-Type: multipart/form-data
- Parameters:
  - `file1`: First XML file
  - `file2`: Second XML file

**Response:**

```json
{
  "success": true,
  "report": {
    "summary": {
      "total_changes": 3,
      "added_nodes": 1,
      "removed_nodes": 0,
      "text_changes": 2,
      "attribute_changes": 0,
      "type_changes": 0
    },
    "changes": [
      {
        "type": "text_changed",
        "path": "/root/name",
        "tag": "name",
        "old_value": "John",
        "new_value": "Johnny"
      }
    ]
  }
}
```

### GET /download-report

Download the last generated comparison report

**Response:** JSON file

### GET /health

Health check endpoint

**Response:** Status information

## Comparison Engine Details

The comparison engine uses a multi-strategy approach:

1. **Hash Comparison** (MD5) - Quick detection of identical files
2. **XML Parsing** - Using lxml for robust XML handling
3. **Tree Comparison** - Recursive structural comparison
4. **Detailed Analysis** - xmldiff for comprehensive change detection
5. **JSON Report Generation** - Structured output with full change details

### Change Types Detected

- ✓ **Added Nodes** - New elements in file 2
- ✓ **Removed Nodes** - Elements removed from file 1
- ✓ **Text Changed** - Text content modifications
- ✓ **Attribute Added** - New attributes in file 2
- ✓ **Attribute Removed** - Removed attributes
- ✓ **Attribute Changed** - Modified attribute values
- ✓ **Tag Changed** - Element tag modifications

## Supported Features

### XML Features

- ✓ Namespace support
- ✓ Attribute comparison
- ✓ Text node comparison
- ✓ Element ordering
- ✓ Space normalization
- ✓ Large files (streaming with iterparse)

### UI Features

- ✓ Side-by-side diff display
- ✓ Color-coded highlighting
- ✓ Summary statistics
- ✓ Change details with paths
- ✓ JSON report download
- ✓ Responsive design
- ✓ Error handling

## Performance Optimization

1. **Chunked File Hashing** - Efficient MD5 calculation for large files
2. **Streaming XML Parsing** - lxml parser with memory optimization
3. **Tree-based Comparison** - Efficient recursive traversal
4. **Lazy Loading** - Results rendered progressively
5. **Caching** - Report saved to disk for quick retrieval

## Browser Compatibility

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Troubleshooting

### Flask server doesn't start

- Check if port 5000 is already in use
- Ensure Python 3.8+ is installed
- Verify all dependencies are installed: `pip list`

### Frontend won't connect to backend

- Ensure Flask is running on `http://localhost:5000`
- Check CORS is enabled (flask-cors is configured)
- Verify no firewall is blocking the connection

### File upload fails

- Check file size (limit is 50MB)
- Verify XML is valid
- Check file permissions

### Large file processing is slow

- Files up to 50MB are supported
- Processing time depends on complexity and system resources
- Large files may take 10-30 seconds

## Development Notes

### Backend Architecture

- **Modular Design** - All logic in `xml_comparsion_engine.py`
- **Flask CORS** - Enables cross-origin requests from frontend
- **Error Handling** - Comprehensive exception handling
- **File Management** - Automatic uploads and reports directory creation

### Frontend Architecture

- **React + Vite** - Fast development and builds
- **Component-based** - Reusable, maintainable components
- **State Management** - Simplified with React hooks
- **CSS Modules** - Scoped styling to prevent conflicts
- **API Integration** - Direct fetch calls in Page.jsx

## Build for Production

### Backend

```bash
# Use production WSGI server (gunicorn)
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend

```bash
npm run build
# Outputs to dist/ directory
# Deploy dist/ folder to web server (Nginx, Apache, etc.)
```

## License

MIT License

## Support

For issues or questions, please check the code comments and error messages for debugging information.
