#!/usr/bin/env python3
import requests
import json
import sys

try:
    files = {
        'file1': open('sample_file1.xml', 'rb'),
        'file2': open('sample_file2.xml', 'rb')
    }

    response = requests.post('http://localhost:5000/upload', files=files)
    result = response.json()
    
    if not result.get('success'):
        print(f"❌ Error from API: {result.get('error')}")
        sys.exit(1)
    
    data = result['report']

    print('=' * 60)
    print('COMPARISON ENGINE TEST RESULTS')
    print('=' * 60)

    print('\n[SUMMARY]')
    print(json.dumps(data['summary'], indent=2))

    print('\n[CHANGES DETECTED]')
    if data['changes']:
        for i, change in enumerate(data['changes'], 1):
            print(f"\n{i}. Type: {change['type']}")
            print(f"   Path: {change.get('path', 'N/A')}")
            if 'tag' in change:
                print(f"   Tag: {change['tag']}")
            if 'attribute' in change:
                print(f"   Attribute: {change['attribute']}")
            if 'old_value' in change:
                print(f"   Old: {change['old_value']}")
            if 'new_value' in change:
                print(f"   New: {change['new_value']}")
    else:
        print("No changes detected")

    print('\n[XML1_LINES - File 1 (Original)]')
    print(f"Total lines: {len(data['xml1_lines'])}")
    for i, line in enumerate(data['xml1_lines'], 1):
        print(f"  {i:2d}: {line}")

    print('\n[XML2_LINES - File 2 (Modified)]')
    print(f"Total lines: {len(data['xml2_lines'])}")
    for i, line in enumerate(data['xml2_lines'], 1):
        print(f"  {i:2d}: {line}")

    print('\n[HIGHLIGHTING CHECK]')
    print("Frontend will use following logic:")
    print("- node_removed → Left side RED")
    print("- node_added → Right side GREEN")
    print("- text_changed → Both sides YELLOW")
    print("- attribute_* → Appropriate sides colored")
    print("\nChanges to be highlighted:")
    for change in data['changes']:
        ct = change['type']
        if ct == 'node_removed':
            tag = change.get('tag', '?')
            print(f"✗ Left side: <{tag}> removed (RED)")
        elif ct == 'node_added':
            tag = change.get('tag', '?')
            print(f"✓ Right side: <{tag}> added (GREEN)")
        elif ct == 'text_changed':
            tag = change.get('tag', '?')
            old = change.get('old_value', '')
            new = change.get('new_value', '')
            print(f"↔ Both sides: <{tag}> text changed \"{old}\" → \"{new}\" (YELLOW)")
        elif ct == 'attribute_removed':
            tag = change.get('tag', '?')
            attr = change.get('attribute', '?')
            print(f"✗ Left side: <{tag}> attribute {attr} removed (RED)")
        elif ct == 'attribute_added':
            tag = change.get('tag', '?')
            attr = change.get('attribute', '?')
            print(f"✓ Right side: <{tag}> attribute {attr} added (GREEN)")
        elif ct == 'attribute_changed':
            tag = change.get('tag', '?')
            attr = change.get('attribute', '?')
            print(f"↔ Both sides: <{tag}> attribute {attr} changed (YELLOW)")

    print('\n✅ Test completed successfully!')

except Exception as e:
    print(f'❌ Error: {e}', file=sys.stderr)
    import traceback
    traceback.print_exc()
    sys.exit(1)
