#!/bin/bash

# SmartMove API Test Suite
# Collection of curl commands for testing the backend API
# 
# Usage: bash curl-tests.sh
# Or copy individual commands to test specific endpoints

# ============================================
# CONFIGURATION
# ============================================
BASE_URL="http://localhost:5000"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================
# HELPER FUNCTIONS
# ============================================

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

print_test() {
    echo -e "${GREEN}TEST:${NC} $1"
}

print_command() {
    echo -e "${YELLOW}$1${NC}\n"
}

# ============================================
# 1. CITY MANAGEMENT TESTS
# ============================================

print_header "1. CITY MANAGEMENT TESTS"

print_test "Get current city"
print_command "curl -X GET $BASE_URL/api/city/current"
curl -X GET $BASE_URL/api/city/current
echo -e "\n"

print_test "List all cities"
print_command "curl -X GET $BASE_URL/api/city/list"
curl -X GET $BASE_URL/api/city/list
echo -e "\n"

print_test "Select Bangalore"
print_command "curl -X POST $BASE_URL/api/city/select -H 'Content-Type: application/json' -d '{\"cityId\":\"bangalore\"}'"
curl -X POST $BASE_URL/api/city/select \
  -H 'Content-Type: application/json' \
  -d '{"cityId":"bangalore"}'
echo -e "\n"

print_test "Select Mumbai"
print_command "curl -X POST $BASE_URL/api/city/select -H 'Content-Type: application/json' -d '{\"cityId\":\"mumbai\"}'"
curl -X POST $BASE_URL/api/city/select \
  -H 'Content-Type: application/json' \
  -d '{"cityId":"mumbai"}'
echo -e "\n"

print_test "Select Delhi"
print_command "curl -X POST $BASE_URL/api/city/select -H 'Content-Type: application/json' -d '{\"cityId\":\"delhi\"}'"
curl -X POST $BASE_URL/api/city/select \
  -H 'Content-Type: application/json' \
  -d '{"cityId":"delhi"}'
echo -e "\n"

# ============================================
# 2. VEHICLE UPDATE TESTS
# ============================================

print_header "2. VEHICLE UPDATE TESTS"

print_test "Send Bangalore vehicle update"
print_command "curl -X POST $BASE_URL/api/vehicles/update -H 'Content-Type: application/json' -d '{...}'"
curl -X POST $BASE_URL/api/vehicles/update \
  -H 'Content-Type: application/json' \
  -d '{
    "vehicleId": "VEH-BLR-TEST01",
    "city": "bangalore",
    "lat": 12.9716,
    "lon": 77.5946,
    "speed": 45,
    "heading": 90,
    "vehicleType": "car",
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
echo -e "\n"

print_test "Send Mumbai vehicle update"
print_command "curl -X POST $BASE_URL/api/vehicles/update -H 'Content-Type: application/json' -d '{...}'"
curl -X POST $BASE_URL/api/vehicles/update \
  -H 'Content-Type: application/json' \
  -d '{
    "vehicleId": "VEH-MUM-TEST01",
    "city": "mumbai",
    "lat": 19.0760,
    "lon": 72.8777,
    "speed": 35,
    "heading": 180,
    "vehicleType": "bus",
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
echo -e "\n"

print_test "Send Delhi vehicle update"
print_command "curl -X POST $BASE_URL/api/vehicles/update -H 'Content-Type: application/json' -d '{...}'"
curl -X POST $BASE_URL/api/vehicles/update \
  -H 'Content-Type: application/json' \
  -d '{
    "vehicleId": "VEH-DEL-TEST01",
    "city": "delhi",
    "lat": 28.6139,
    "lon": 77.2090,
    "speed": 55,
    "heading": 270,
    "vehicleType": "truck",
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
  }'
echo -e "\n"

# ============================================
# 3. TRAFFIC SNAPSHOT TESTS
# ============================================

print_header "3. TRAFFIC SNAPSHOT TESTS"

print_test "Get traffic snapshot"
print_command "curl -X GET $BASE_URL/api/traffic/snapshot"
curl -X GET $BASE_URL/api/traffic/snapshot
echo -e "\n"

# ============================================
# 4. ROUTE PLANNING TESTS
# ============================================

print_header "4. ROUTE PLANNING TESTS"

print_test "Plan route in Bangalore"
print_command "curl -X POST $BASE_URL/api/routes/plan -H 'Content-Type: application/json' -d '{...}'"
curl -X POST $BASE_URL/api/routes/plan \
  -H 'Content-Type: application/json' \
  -d '{
    "src": {"lat": 12.9716, "lon": 77.5946},
    "dest": {"lat": 12.9352, "lon": 77.6245},
    "prefer": "fastest"
  }'
echo -e "\n"

print_test "Plan route in Mumbai"
print_command "curl -X POST $BASE_URL/api/routes/plan -H 'Content-Type: application/json' -d '{...}'"
curl -X POST $BASE_URL/api/routes/plan \
  -H 'Content-Type: application/json' \
  -d '{
    "src": {"lat": 19.0760, "lon": 72.8777},
    "dest": {"lat": 19.1136, "lon": 72.8697},
    "prefer": "least_congested"
  }'
echo -e "\n"

# ============================================
# 5. BATCH VEHICLE UPDATES (City Tagging Test)
# ============================================

print_header "5. BATCH VEHICLE UPDATES (City Tagging Test)"

print_test "Send 5 vehicles for each city"

for i in {1..5}; do
    # Bangalore
    curl -s -X POST $BASE_URL/api/vehicles/update \
      -H 'Content-Type: application/json' \
      -d "{
        \"vehicleId\": \"VEH-BLR-$i\",
        \"city\": \"bangalore\",
        \"lat\": $((12 + RANDOM % 2)).$((RANDOM % 10000)),
        \"lon\": $((77 + RANDOM % 2)).$((RANDOM % 10000)),
        \"speed\": $((30 + RANDOM % 50)),
        \"heading\": $((RANDOM % 360)),
        \"vehicleType\": \"car\",
        \"timestamp\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\"
      }" > /dev/null
    echo "✓ Sent Bangalore vehicle $i"

    # Mumbai
    curl -s -X POST $BASE_URL/api/vehicles/update \
      -H 'Content-Type: application/json' \
      -d "{
        \"vehicleId\": \"VEH-MUM-$i\",
        \"city\": \"mumbai\",
        \"lat\": $((19 + RANDOM % 1)).$((RANDOM % 10000)),
        \"lon\": $((72 + RANDOM % 2)).$((RANDOM % 10000)),
        \"speed\": $((30 + RANDOM % 50)),
        \"heading\": $((RANDOM % 360)),
        \"vehicleType\": \"car\",
        \"timestamp\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\"
      }" > /dev/null
    echo "✓ Sent Mumbai vehicle $i"

    # Delhi
    curl -s -X POST $BASE_URL/api/vehicles/update \
      -H 'Content-Type: application/json' \
      -d "{
        \"vehicleId\": \"VEH-DEL-$i\",
        \"city\": \"delhi\",
        \"lat\": $((28 + RANDOM % 1)).$((RANDOM % 10000)),
        \"lon\": $((77 + RANDOM % 1)).$((RANDOM % 10000)),
        \"speed\": $((30 + RANDOM % 50)),
        \"heading\": $((RANDOM % 360)),
        \"vehicleType\": \"car\",
        \"timestamp\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\"
      }" > /dev/null
    echo "✓ Sent Delhi vehicle $i"
done

echo -e "\n"

# ============================================
# 6. VERIFY CITY TAGGING
# ============================================

print_header "6. VERIFY CITY TAGGING"

print_test "Check traffic snapshot (should show vehicles with city tags)"
curl -X GET $BASE_URL/api/traffic/snapshot | python -m json.tool
echo -e "\n"

# ============================================
# SUMMARY
# ============================================

print_header "TEST SUITE COMPLETE"
echo "All tests executed. Check the output above for results."
echo "Expected behavior:"
echo "  - City selection should return success"
echo "  - Vehicle updates should be accepted"
echo "  - Traffic snapshot should show vehicles with city field"
echo "  - Routes should be computed within city bounds"
echo ""
