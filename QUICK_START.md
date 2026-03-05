# XML Comparison Application - Quick Start Guide

## 📋 Prerequisites

Before starting, ensure you have:

- **Python 3.8+** - Download from https://www.python.org/
- **Node.js 16+** - Download from https://nodejs.org/
- **Git** (optional) - For cloning if needed

Verify installations:

```bash
python --version
node --version
npm --version
```

---

## 🚀 Quick Start (Automated)

### Windows Users

1. Double-click `setup.bat` in the project root
2. Wait for setup to complete
3. Follow the instructions displayed

### macOS/Linux Users

1. Open terminal in the project root
2. Run: `chmod +x setup.sh && ./setup.sh`
3. Follow the instructions displayed

---

## 🔧 Manual Setup

### Option A: Setup Backend First

1. **Open terminal and navigate to backend:**

   ```bash
   cd backend
   ```

2. **Create virtual environment:**

   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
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

   You should see:

   ```
   * Running on http://127.0.0.1:5000
   * Debug mode: on
   ```

### Option B: Setup Frontend (New Terminal)

1. **Open new terminal and navigate to frontend:**

   ```bash
   cd frontend
   ```

2. **Install Node dependencies:**

   ```bash
   npm install
   ```

3. **Start development server:**

   ```bash
   npm run dev
   ```

   You should see:

   ```
   Local:   http://localhost:5173/
   ```

---

## 🌐 Access the Application

Once both servers are running:

1. **Open your browser**
2. **Navigate to:** `http://localhost:5173`
3. **You should see the XML Comparison Tool**

---

## 📤 Using the Application

### Step 1: Upload Files

- Click the first file button and select an XML file
- Click the second file button and select another XML file
- File size limit: 50MB each

### Step 2: Compare

- Click "Compare XML Files" button
- Wait for comparison to complete (usually 1-10 seconds)

### Step 3: View Results

- See summary statistics
- Review detailed changes with highlighting:
  - 🟢 **Green**: Added nodes
  - 🔴 **Red**: Removed nodes
  - 🟡 **Yellow**: Changed text
  - 🔵 **Blue**: Attribute changes

### Step 4: Download Report

- Click "⬇️ Download Report"
- Saves a JSON file with full comparison details

---

## 🧪 Test with Sample Files

### Sample 1.xml

```xml
<?xml version="1.0"?>
<person>
  <name>John</name>
  <age>30</age>
  <email>john@example.com</email>
</person>
```

### Sample 2.xml

```xml
<?xml version="1.0"?>
<person>
  <name>John Smith</name>
  <age>31</age>
  <email>john.smith@example.com</email>
  <location>New York</location>
</person>
```

Expected results:

- 1 text change (name)
- 1 text change (age)
- 1 text change (email)
- 1 added node (location)

---

## 🛠️ Troubleshooting

### Backend Issues

**Port 5000 already in use:**

```bash
# Kill the process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

**Module not found errors:**

```bash
# Reinstall dependencies
pip install --upgrade pip
pip install -r requirements.txt
```

**XML parsing errors:**

- Ensure uploaded files are valid XML
- Check file encoding (UTF-8 preferred)

### Frontend Issues

**Node modules missing:**

```bash
rm -rf node_modules package-lock.json
npm install
```

**Port 5173 already in use:**

```bash
npm run dev
# The dev server will automatically use the next available port
```

**CORS errors:**

- Ensure Flask is running on `http://localhost:5000`
- Both servers should be running simultaneously

### Connection Issues

**Backend not responding:**

- Check Flask server is running and showing no errors
- Verify no firewall is blocking port 5000
- Try accessing `http://localhost:5000` in browser

**File upload fails:**

- Check file is valid XML (not corrupted)
- Ensure file size is under 50MB
- Verify file has `.xml` extension

---

## 📁 Project Structure Summary

```
xml/
├── backend/
│   ├── app.py                        # Flask server & API endpoints
│   ├── requirements.txt              # Python dependencies
│   ├── xml_comparsion/
│   │   ├── __init__.py
│   │   └── xml_comparsion_engine.py  # Core comparison logic
│   ├── uploads/                      # Stores uploaded files
│   └── reports/                      # Stores comparison reports
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadPage.jsx
│   │   │   ├── CompareView.jsx
│   │   │   └── DiffHighlight.jsx
│   │   ├── pages/
│   │   │   └── Page.jsx
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── vite.config.js
│   └── package.json
│
├── README.md                         # Full documentation
└── QUICK_START.md                   # This file
```

---

## 🔌 API Reference

### Compare Endpoint

```
POST /upload
Content-Type: multipart/form-data

Parameters:
- file1: XML file
- file2: XML file

Response:
{
  "success": true,
  "report": {
    "summary": { ... },
    "changes": [ ... ]
  }
}
```

### Download Endpoint

```
GET /download-report

Response: JSON file (comparison_report.json)
```

### Health Check

```
GET /health
GET /

Response:
{
  "status": "ok",
  "message": "XML Comparison API is running",
  "version": "1.0.0"
}
```

---

## 📊 Performance Tips

1. **For large files (10MB+):**
   - Processing may take longer
   - Be patient and don't refresh the page
   - Check browser console (F12) for status

2. **For better performance:**
   - Close other applications to free resources
   - Use modern browsers (Chrome, Firefox, Edge)
   - Clear browser cache if issues occur

3. **File recommendations:**
   - XML files up to 50MB supported
   - Optimal file size: < 5MB
   - Well-formed XML required

---

## 🔒 Security Notes

- Files are stored in `backend/uploads/` temporarily
- Reports are stored in `backend/reports/`
- No files sent to external services
- All processing happens locally

---

## 📚 Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [lxml Library](https://lxml.de/)

---

## 🤝 Support

If you encounter issues:

1. **Check the console** - Browser (F12) and terminal
2. **Verify both servers are running** - Flask and Vite
3. **Check file validity** - Ensure XML is well-formed
4. **Review README.md** - Full documentation available

---

## ✅ Checklist Before Running

- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] In backend directory, run `pip install -r requirements.txt`
- [ ] In frontend directory, run `npm install`
- [ ] Backend running on `http://localhost:5000`
- [ ] Frontend running on `http://localhost:5173`
- [ ] Browser showing the upload page

---

Now you're ready to start comparing XML files! 🎉

For detailed information, see **README.md**
