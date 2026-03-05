# API Testing Guide

This guide explains how to test the XML Comparison API using curl commands and other tools.

## Prerequisites

- Flask backend running on `http://localhost:5000`
- curl installed (usually pre-installed on macOS/Linux, available on Windows 10+)
- Sample XML files (provided in project root)

---

## Health Check Endpoint

### Test if API is running:

```bash
curl http://localhost:5000/
```

**Expected Response:**

```json
{
  "status": "ok",
  "message": "XML Comparison API is running",
  "version": "1.0.0"
}
```

### Detailed health check:

```bash
curl http://localhost:5000/health
```

**Expected Response:**

```json
{
  "status": "healthy",
  "upload_folder": true,
  "reports_folder": true,
  "max_file_size_mb": 50.0
}
```

---

## Comparison Endpoint (POST /upload)

### Using Test Files from Project Root

If you're in the project root directory with `sample_file1.xml` and `sample_file2.xml`:

```bash
curl -X POST \
  -F "file1=@sample_file1.xml" \
  -F "file2=@sample_file2.xml" \
  http://localhost:5000/upload
```

### Using Files from Different Locations

**Windows (PowerShell):**

```powershell
$file1 = Get-Item "C:\path\to\file1.xml"
$file2 = Get-Item "C:\path\to\file2.xml"

$Form = @{
    file1 = $file1
    file2 = $file2
}

Invoke-RestMethod -Uri "http://localhost:5000/upload" `
    -Method Post -Form $Form
```

**macOS/Linux (Bash):**

```bash
curl -X POST \
  -F "file1=@/path/to/file1.xml" \
  -F "file2=@/path/to/file2.xml" \
  http://localhost:5000/upload
```

### Expected Response (Identical Files):

```json
{
  "success": true,
  "report": {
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
    "message": "Files are identical"
  }
}
```

### Expected Response (Different Files):

```json
{
  "success": true,
  "report": {
    "summary": {
      "total_changes": 5,
      "added_nodes": 2,
      "removed_nodes": 0,
      "text_changes": 2,
      "attribute_changes": 1,
      "type_changes": 0
    },
    "changes": [
      {
        "type": "text_changed",
        "path": "/root/users/user/name",
        "tag": "name",
        "old_value": "John Doe",
        "new_value": "John Smith"
      },
      {
        "type": "attribute_changed",
        "path": "/root/users/user",
        "tag": "user",
        "attribute": "id",
        "old_value": "1",
        "new_value": "2"
      }
    ]
  }
}
```

---

## Download Report Endpoint (GET /download-report)

After comparing files, download the JSON report:

```bash
curl -X GET http://localhost:5000/download-report > comparison_report.json
```

Or with curl's built-in filename:

```bash
curl -J -X GET http://localhost:5000/download-report
```

**Returns:** `comparison_report.json` file with full comparison data

---

## Error Handling Tests

### Missing Files

```bash
curl -X POST http://localhost:5000/upload
```

**Response (400):**

```json
{
  "success": false,
  "error": "Missing files. Please upload both file1 and file2"
}
```

### Invalid File Type

```bash
curl -X POST \
  -F "file1=@document.pdf" \
  -F "file2=@file.xml" \
  http://localhost:5000/upload
```

**Response (400):**

```json
{
  "success": false,
  "error": "Both files must be XML files (.xml)"
}
```

### Malformed XML

Create `bad.xml`:

```xml
<?xml version="1.0"?>
<root>
  <unclosed>
</root>
```

```bash
curl -X POST \
  -F "file1=@bad.xml" \
  -F "file2=@sample_file1.xml" \
  http://localhost:5000/upload
```

**Response (400):**

```json
{
  "success": false,
  "error": "Invalid XML file: ..."
}
```

### File Too Large

Create a large file and try to upload:

```bash
curl -X POST \
  -F "file1=@large_file.xml" \
  -F "file2=@sample_file1.xml" \
  http://localhost:5000/upload
```

**Response (413):**

```json
{
  "success": false,
  "error": "File size limit is 50MB"
}
```

### Download Before Comparison

```bash
curl -X GET http://localhost:5000/download-report
```

**Response (404):**

```json
{
  "success": false,
  "error": "No report found. Please perform a comparison first."
}
```

---

## Using Postman or Insomnia

### Setup in Postman:

1. **Create New Request**
   - Method: POST
   - URL: `http://localhost:5000/upload`

2. **Go to Body tab**
   - Select "form-data"
   - Add two fields:
     - Key: `file1` | Type: File | Value: (select file1.xml)
     - Key: `file2` | Type: File | Value: (select file2.xml)

3. **Send Request**
   - Verify response JSON

### Download Report in Postman:

1. **Create New Request**
   - Method: GET
   - URL: `http://localhost:5000/download-report`

2. **Send Request**
   - Click "Save Response" → "Save to file"

---

## Python Script Testing

```python
import requests
import json

# API URL
BASE_URL = "http://localhost:5000"

# File paths
file1_path = "sample_file1.xml"
file2_path = "sample_file2.xml"

# Compare files
with open(file1_path, 'rb') as f1, open(file2_path, 'rb') as f2:
    files = {
        'file1': f1,
        'file2': f2
    }

    response = requests.post(f"{BASE_URL}/upload", files=files)

    if response.status_code == 200:
        result = response.json()
        print(json.dumps(result, indent=2))
    else:
        print(f"Error: {response.status_code}")
        print(response.json())

# Download report
response = requests.get(f"{BASE_URL}/download-report")
if response.status_code == 200:
    with open("downloaded_report.json", 'wb') as f:
        f.write(response.content)
    print("Report downloaded successfully")
```

---

## Performance Testing

### Test with Large Files

Generate sample large XML:

```python
# Generate 10MB XML file
with open("large.xml", 'w') as f:
    f.write('<?xml version="1.0"?>\n<root>\n')
    for i in range(100000):
        f.write(f'  <item id="{i}"><value>{i}</value></item>\n')
    f.write('</root>')
```

Then test:

```bash
time curl -X POST \
  -F "file1=@large.xml" \
  -F "file2=@large.xml" \
  http://localhost:5000/upload
```

### Concurrent Requests

Test with GNU Parallel:

```bash
for i in {1..10}; do
  curl -X POST \
    -F "file1=@sample_file1.xml" \
    -F "file2=@sample_file2.xml" \
    http://localhost:5000/upload &
done
wait
```

---

## Debugging Tips

### Enable Verbose Output

```bash
curl -v -X POST \
  -F "file1=@sample_file1.xml" \
  -F "file2=@sample_file2.xml" \
  http://localhost:5000/upload
```

### Check Flask Logs

Look at the Flask terminal where you ran `python app.py` for:

- Request method and path
- Status code
- Processing time
- Any errors

### Save Response to File

```bash
curl -X POST \
  -F "file1=@sample_file1.xml" \
  -F "file2=@sample_file2.xml" \
  http://localhost:5000/upload > response.json

# Pretty print the JSON
python -m json.tool response.json
```

---

## Integration Testing

### Shell Script Test Suite

```bash
#!/bin/bash

BASE_URL="http://localhost:5000"

echo "Testing XML Comparison API"
echo "=========================="

# Test 1: Health check
echo -n "Test 1: Health check... "
if curl -s "$BASE_URL" | grep -q "XML Comparison API"; then
    echo "✓ PASSED"
else
    echo "✗ FAILED"
    exit 1
fi

# Test 2: Compare files
echo -n "Test 2: Compare files... "
if curl -s -X POST \
    -F "file1=@sample_file1.xml" \
    -F "file2=@sample_file2.xml" \
    "$BASE_URL/upload" | grep -q "success"; then
    echo "✓ PASSED"
else
    echo "✗ FAILED"
    exit 1
fi

# Test 3: Download report
echo -n "Test 3: Download report... "
if curl -s -X GET "$BASE_URL/download-report" | grep -q "summary"; then
    echo "✓ PASSED"
else
    echo "✗ FAILED"
    exit 1
fi

echo ""
echo "All tests passed! ✓"
```

Save as `test_api.sh` and run:

```bash
chmod +x test_api.sh
./test_api.sh
```

---

## Common Issues

### Connection Refused

```
curl: (7) Failed to connect to localhost port 5000: Connection refused
```

**Solution:** Ensure Flask server is running

### File Not Found

```json
{ "success": false, "error": "..." }
```

**Solution:** Verify file paths are correct

### CORS Errors in Browser

**Solution:** Flask CORS is configured, this shouldn't happen. Check browser console.

---

For more information, see README.md and QUICK_START.md
