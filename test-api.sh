#!/bin/bash
# Clayora API Testing Script

BASE_URL="http://localhost:8080/api"

echo "=== Testing Clayora API ==="
echo ""

# 1. Login
echo "1. Login as admin..."
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"testbackend@test.com","password":"Test1234"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
echo "✓ Token obtained"
echo ""

# 2. Get categories
echo "2. Get categories..."
curl -s -X GET "$BASE_URL/categories" \
  -H "Authorization: Bearer $TOKEN" | head -5
echo ""

# 3. Get products
echo "3. Get products..."
curl -s -X GET "$BASE_URL/products?page=0&size=5" \
  -H "Authorization: Bearer $TOKEN" | head -5
echo ""

# 4. Get user profile
echo "4. Get user profile..."
curl -s -X GET "$BASE_URL/users/me" \
  -H "Authorization: Bearer $TOKEN"
echo ""

# 5. Get orders
echo "5. Get user orders..."
curl -s -X GET "$BASE_URL/orders/my" \
  -H "Authorization: Bearer $TOKEN"
echo ""

echo "=== Testing Complete ==="
