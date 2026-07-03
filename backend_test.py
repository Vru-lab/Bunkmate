"""
Roamly Backend API Test Suite
Tests all critical endpoints including auth, listings, AI features, messages, tours, roommates, and admin.
"""
import requests
import sys
import time
from datetime import datetime

class RoamlyAPITester:
    def __init__(self, base_url="https://student-housing-hub-49.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.user_id = None
        self.listing_id = None
        self.thread_id = None
        self.tour_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, use_admin=False, timeout=30):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        token = self.admin_token if use_admin else self.token
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"   Response: {response.json()}")
                except:
                    print(f"   Response: {response.text[:200]}")
                self.failed_tests.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append(f"{name}: {str(e)}")
            return False, {}

    def test_health(self):
        """Test health endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "/api/health",
            200
        )
        return success

    def test_universities(self):
        """Test universities list"""
        success, response = self.run_test(
            "Get Universities List",
            "GET",
            "/api/auth/universities",
            200
        )
        if success and isinstance(response, list) and len(response) > 0:
            print(f"   Found {len(response)} universities")
            return True
        return False

    def test_signup_edu(self):
        """Test signup with .edu email (should get verified badge)"""
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Signup with .edu email",
            "POST",
            "/api/auth/signup",
            200,
            data={
                "name": f"Test Student {timestamp}",
                "email": f"test.student.{timestamp}@northeastern.edu",
                "password": "TestPass123!",
                "university": "Northeastern"
            }
        )
        if success and 'token' in response and 'user' in response:
            if response['user'].get('is_student_verified'):
                print("   ✓ .edu email auto-verified")
                return True
            else:
                print("   ✗ .edu email NOT auto-verified (BUG)")
                self.failed_tests.append("Signup: .edu email should be auto-verified")
                return False
        return False

    def test_login_demo(self):
        """Test login with demo user"""
        success, response = self.run_test(
            "Login with demo user",
            "POST",
            "/api/auth/login",
            200,
            data={
                "email": "demo@northeastern.edu",
                "password": "Demo2026!"
            }
        )
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   Token obtained for user: {response['user']['name']}")
            return True
        return False

    def test_protected_route(self):
        """Test protected route requires auth"""
        # First test without token (should fail)
        old_token = self.token
        self.token = None
        success, _ = self.run_test(
            "Protected route without auth (should fail)",
            "GET",
            "/api/auth/me",
            401
        )
        self.token = old_token
        
        # Then test with token (should succeed)
        if success:
            success2, response = self.run_test(
                "Protected route with auth",
                "GET",
                "/api/auth/me",
                200
            )
            return success2
        return False

    def test_browse_listings(self):
        """Test browse listings endpoint"""
        success, response = self.run_test(
            "Browse all listings",
            "GET",
            "/api/listings",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} listings")
            if len(response) > 0:
                self.listing_id = response[0]['id']
                print(f"   Sample listing: {response[0].get('title', 'N/A')}")
            return True
        return False

    def test_browse_filters(self):
        """Test browse with filters"""
        # Test price filter
        success1, response1 = self.run_test(
            "Browse with price filter",
            "GET",
            "/api/listings?price_min=1000&price_max=2000",
            200
        )
        
        # Test type filter
        success2, response2 = self.run_test(
            "Browse with type filter",
            "GET",
            "/api/listings?listing_type=apartment",
            200
        )
        
        # Test beds filter
        success3, response3 = self.run_test(
            "Browse with beds filter",
            "GET",
            "/api/listings?beds=2",
            200
        )
        
        # Test kitchen filter
        success4, response4 = self.run_test(
            "Browse with kitchen filter",
            "GET",
            "/api/listings?kitchen_type=veg_only",
            200
        )
        
        return success1 and success2 and success3 and success4

    def test_listing_detail(self):
        """Test listing detail endpoint"""
        if not self.listing_id:
            print("⚠️  Skipping listing detail test (no listing ID)")
            return True
        
        success, response = self.run_test(
            "Get listing detail",
            "GET",
            f"/api/listings/{self.listing_id}",
            200
        )
        if success:
            # Check for AI trust score
            if 'trust_score' in response:
                print(f"   Trust score: {response['trust_score']}")
            if 'ai_match_score' in response:
                print(f"   AI match score: {response['ai_match_score']}")
            return True
        return False

    def test_save_listing(self):
        """Test save/unsave listing"""
        if not self.listing_id:
            print("⚠️  Skipping save test (no listing ID)")
            return True
        
        # Save
        success1, response1 = self.run_test(
            "Save listing",
            "POST",
            f"/api/listings/{self.listing_id}/save",
            200
        )
        
        # Check saved listings
        success2, response2 = self.run_test(
            "Get saved listings",
            "GET",
            "/api/listings/saved",
            200
        )
        
        # Unsave
        success3, response3 = self.run_test(
            "Unsave listing",
            "POST",
            f"/api/listings/{self.listing_id}/save",
            200
        )
        
        return success1 and success2 and success3

    def test_post_listing(self):
        """Test posting a new listing (with AI trust score generation)"""
        success, response = self.run_test(
            "Post new listing",
            "POST",
            "/api/listings",
            200,
            data={
                "title": "Test Listing - Automated Test",
                "listing_type": "apartment",
                "price": 1800,
                "security_deposit": 1800,
                "address": "123 Test St",
                "city": "Boston",
                "state": "MA",
                "zip": "02115",
                "bedrooms": 2,
                "bathrooms": 1,
                "available_from": "2026-09-01",
                "kitchen_type": "both",
                "gender_preference": "any",
                "community_tags": ["Students only"],
                "amenities": ["WiFi", "AC"],
                "photos": ["https://images.unsplash.com/photo-1564078516393-cf04bd966897"],
                "description": "Test listing created by automated test suite",
                "nearest_university": "Northeastern"
            }
        )
        if success:
            if 'trust_score' in response:
                print(f"   AI-generated trust score: {response['trust_score']}")
            if 'id' in response:
                # Save for cleanup
                self.listing_id = response['id']
            return True
        return False

    def test_ai_listing_parser(self):
        """Test AI listing parser"""
        sample_text = """
        Hey! Subletting my 2BR apartment near BU for $2200/month.
        Available from June 1st to August 31st.
        Address: 456 Comm Ave, Boston MA 02215
        Has WiFi, AC, washer/dryer. Vegetarian kitchen only.
        Contact me ASAP!
        """
        success, response = self.run_test(
            "AI Listing Parser",
            "POST",
            "/api/listings/parse",
            200,
            data={"text": sample_text}
        )
        if success:
            print(f"   Parsed title: {response.get('title', 'N/A')}")
            print(f"   Parsed price: {response.get('price', 'N/A')}")
            print(f"   Parsed city: {response.get('city', 'N/A')}")
            return True
        return False

    def test_ai_assistant(self):
        """Test AI Assistant chat"""
        success, response = self.run_test(
            "AI Assistant Chat",
            "POST",
            "/api/assistant/chat",
            200,
            data={"message": "What should I look for when viewing an apartment?"}
        )
        if success and 'reply' in response:
            print(f"   AI reply preview: {response['reply'][:100]}...")
            return True
        return False

    def test_lease_analyzer(self):
        """Test Lease Analyzer"""
        sample_lease = """
        RESIDENTIAL LEASE AGREEMENT
        
        This lease is between Landlord LLC and Tenant for the property at 789 Test Ave, Boston MA.
        Monthly rent: $2500, due on the 1st of each month.
        Security deposit: $2500.
        Lease term: 12 months starting September 1, 2026.
        
        Tenant is responsible for all utilities.
        No pets allowed.
        Late fee of $100 applies after 5 days.
        """
        success, response = self.run_test(
            "Lease Analyzer",
            "POST",
            "/api/lease/analyze",
            200,
            data={"text": sample_lease}
        )
        if success:
            analysis = response.get('analysis', {})
            print(f"   Risk score: {analysis.get('overall_risk_score', 'N/A')}")
            print(f"   Red flags found: {len(analysis.get('red_flags', []))}")
            return True
        return False

    def test_roommate_profile(self):
        """Test roommate profile creation"""
        success, response = self.run_test(
            "Create/Update Roommate Profile",
            "POST",
            "/api/roommates/profile",
            200,
            data={
                "university": "Northeastern",
                "arrival_date": "2026-09-01",
                "budget_min": 1200,
                "budget_max": 1800,
                "community_background": "South Indian",
                "diet": "vegetarian",
                "sleep_schedule": "early_bird",
                "cleanliness": 4,
                "study_habits": "Quiet studier",
                "gender_preference": "any",
                "about_me": "Test profile for automated testing"
            }
        )
        return success

    def test_roommate_matches(self):
        """Test roommate matching (AI compatibility)"""
        success, response = self.run_test(
            "Get Roommate Matches",
            "GET",
            "/api/roommates/matches",
            200
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} matches")
            if len(response) > 0:
                match = response[0]
                print(f"   Top match compatibility: {match.get('compatibility_score', 'N/A')}%")
            return True
        return False

    def test_messages(self):
        """Test messaging system"""
        # Get a listing owner to message
        success0, listings = self.run_test(
            "Get listings for messaging test",
            "GET",
            "/api/listings",
            200
        )
        if not success0 or not listings:
            print("⚠️  Skipping message test (no listings)")
            return True
        
        # Find a listing NOT owned by current user
        recipient_id = None
        listing_id = None
        for listing in listings:
            if listing['owner_id'] != self.user_id:
                recipient_id = listing['owner_id']
                listing_id = listing['id']
                break
        
        if not recipient_id:
            print("⚠️  Skipping message test (all listings owned by current user)")
            return True
        
        # Create thread
        success1, response1 = self.run_test(
            "Create message thread",
            "POST",
            "/api/messages/threads",
            200,
            data={"recipient_id": recipient_id, "listing_id": listing_id}
        )
        
        if success1 and 'id' in response1:
            self.thread_id = response1['id']
            
            # Send message
            success2, response2 = self.run_test(
                "Send message",
                "POST",
                f"/api/messages/threads/{self.thread_id}",
                200,
                data={"text": "Hi, I'm interested in this listing!"}
            )
            
            # Get threads
            success3, response3 = self.run_test(
                "Get message threads",
                "GET",
                "/api/messages/threads",
                200
            )
            
            # Get unread count
            success4, response4 = self.run_test(
                "Get unread count",
                "GET",
                "/api/messages/unread-count",
                200
            )
            
            return success1 and success2 and success3 and success4
        
        return False

    def test_tours(self):
        """Test tour request system"""
        # Get a listing to request tour
        success0, listings = self.run_test(
            "Get listings for tour test",
            "GET",
            "/api/listings",
            200
        )
        if not success0 or not listings:
            print("⚠️  Skipping tour test (no listings)")
            return True
        
        # Find a listing not owned by current user
        listing = None
        for l in listings:
            if l['owner_id'] != self.user_id:
                listing = l
                break
        
        if not listing:
            print("⚠️  Skipping tour test (no suitable listing)")
            return True
        
        # Request tour
        success1, response1 = self.run_test(
            "Request tour",
            "POST",
            "/api/tours",
            200,
            data={
                "listing_id": listing['id'],
                "requested_date": "2026-08-15",
                "message": "I'd like to schedule a tour"
            }
        )
        
        if success1 and 'id' in response1:
            self.tour_id = response1['id']
            
            # Get outgoing tours
            success2, response2 = self.run_test(
                "Get outgoing tours",
                "GET",
                "/api/tours/outgoing",
                200
            )
            
            return success1 and success2
        
        return False

    def test_wallet(self):
        """Test wallet endpoint"""
        success, response = self.run_test(
            "Get wallet info",
            "GET",
            "/api/wallet",
            200
        )
        if success:
            print(f"   Balance: ${response.get('balance', 0)}")
            print(f"   Referral code: {response.get('referral_code', 'N/A')}")
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin login",
            "POST",
            "/api/auth/login",
            200,
            data={
                "email": "admin@roamly.com",
                "password": "Roamly2026!"
            }
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            if response['user'].get('is_admin'):
                print("   ✓ Admin user verified")
                return True
            else:
                print("   ✗ User is not admin (BUG)")
                self.failed_tests.append("Admin login: User should have is_admin=true")
                return False
        return False

    def test_admin_stats(self):
        """Test admin stats endpoint"""
        success, response = self.run_test(
            "Admin stats",
            "GET",
            "/api/admin/stats",
            200,
            use_admin=True
        )
        if success:
            print(f"   Total users: {response.get('total_users', 0)}")
            print(f"   Total listings: {response.get('total_listings', 0)}")
            print(f"   Active listings: {response.get('active_listings', 0)}")
            return True
        return False

    def test_admin_listings(self):
        """Test admin listings with fraud scores"""
        success, response = self.run_test(
            "Admin listings (with fraud scores)",
            "GET",
            "/api/admin/listings",
            200,
            use_admin=True,
            timeout=90
        )
        if success and isinstance(response, list):
            print(f"   Found {len(response)} listings")
            if len(response) > 0:
                listing = response[0]
                if 'fraud_score' in listing:
                    print(f"   Sample fraud score: {listing['fraud_score']}")
                else:
                    print("   ⚠️  Fraud scores not present")
            return True
        return False

    def test_admin_verification_queue(self):
        """Test admin verification queue"""
        success, response = self.run_test(
            "Admin verification queue",
            "GET",
            "/api/admin/verification-queue",
            200,
            use_admin=True
        )
        if success:
            print(f"   Verification requests: {len(response)}")
            return True
        return False

    def test_admin_reports(self):
        """Test admin reports"""
        success, response = self.run_test(
            "Admin reports",
            "GET",
            "/api/admin/reports",
            200,
            use_admin=True
        )
        if success:
            print(f"   Reports: {len(response)}")
            return True
        return False

    def test_admin_activity(self):
        """Test admin activity feed"""
        success, response = self.run_test(
            "Admin activity feed",
            "GET",
            "/api/admin/activity",
            200,
            use_admin=True
        )
        if success:
            print(f"   Activity entries: {len(response)}")
            return True
        return False

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("📊 TEST SUMMARY")
        print("="*60)
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for failure in self.failed_tests:
                print(f"  - {failure}")
        else:
            print("\n✅ ALL TESTS PASSED!")
        
        print("="*60)
        
        return 0 if len(self.failed_tests) == 0 else 1


def main():
    print("="*60)
    print("🏠 ROAMLY BACKEND API TEST SUITE")
    print("="*60)
    
    tester = RoamlyAPITester()
    
    # Basic tests
    print("\n📍 BASIC TESTS")
    tester.test_health()
    tester.test_universities()
    
    # Auth tests
    print("\n🔐 AUTHENTICATION TESTS")
    tester.test_signup_edu()
    tester.test_login_demo()
    tester.test_protected_route()
    
    # Listings tests
    print("\n🏘️  LISTINGS TESTS")
    tester.test_browse_listings()
    tester.test_browse_filters()
    tester.test_listing_detail()
    tester.test_save_listing()
    tester.test_post_listing()
    
    # AI tests
    print("\n🤖 AI FEATURES TESTS")
    tester.test_ai_listing_parser()
    tester.test_ai_assistant()
    tester.test_lease_analyzer()
    
    # Roommate tests
    print("\n👥 ROOMMATE MATCHING TESTS")
    tester.test_roommate_profile()
    tester.test_roommate_matches()
    
    # Communication tests
    print("\n💬 COMMUNICATION TESTS")
    tester.test_messages()
    tester.test_tours()
    
    # Misc tests
    print("\n💰 MISC TESTS")
    tester.test_wallet()
    
    # Admin tests
    print("\n👨‍💼 ADMIN TESTS")
    tester.test_admin_login()
    tester.test_admin_stats()
    tester.test_admin_listings()
    tester.test_admin_verification_queue()
    tester.test_admin_reports()
    tester.test_admin_activity()
    
    # Print summary
    return tester.print_summary()


if __name__ == "__main__":
    sys.exit(main())
