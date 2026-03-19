#!/usr/bin/env python3
import socket
import urllib.request
import urllib.error
import json
import sys

def check_port(host, port):
    """Check if a port is open"""
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.settimeout(5)
    result = sock.connect_ex((host, port))
    sock.close()
    return result == 0

def test_endpoint(url):
    """Test a GET request to an endpoint"""
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            status = response.status
            body = response.read().decode('utf-8')
            return status, body
    except urllib.error.URLError as e:
        return None, str(e)
    except Exception as e:
        return None, str(e)

print("=" * 60)
print("Backend Server Connectivity Test")
print("=" * 60)
print()

# Step 1: Check if port is open
print("Step 1: Checking if port 8080 is open...")
if check_port('localhost', 8080):
    print("✓ Port 8080 is OPEN")
else:
    print("✗ Port 8080 is CLOSED - Server is not running")
    sys.exit(1)

print()

# Step 2: Test /api/auth/test endpoint
print("Step 2: Testing GET /api/auth/test")
status, response = test_endpoint('http://localhost:8080/api/auth/test')
if status:
    print(f"✓ Status Code: {status}")
    print(f"Response: {response[:500]}")
else:
    print(f"✗ Failed: {response}")

print()

# Step 3: Test /api/products endpoint
print("Step 3: Testing GET /api/products")
status, response = test_endpoint('http://localhost:8080/api/products')
if status:
    print(f"✓ Status Code: {status}")
    print(f"Response: {response[:500]}")
else:
    print(f"✗ Failed: {response}")

print()
print("=" * 60)
print("Test Complete")
print("=" * 60)
