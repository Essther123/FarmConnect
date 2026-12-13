from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

User = get_user_model()

class FarmConnectE2ETests(APITestCase):
    def setUp(self):
        self.farmer = User.objects.create_user(username="f_test", password="Pass1234!", role="farmer")
        self.buyer = User.objects.create_user(username="b_test", password="Pass1234!", role="buyer")

    def test_guest_cannot_view_products_or_orders(self):
        self.assertEqual(self.client.get("/api/products/").status_code, 401)
        self.assertEqual(self.client.get("/api/orders/").status_code, 401)

    def test_authenticated_user_access(self):
        self.client.force_authenticate(user=self.buyer)
        self.assertEqual(self.client.get("/api/products/").status_code, 200)
        self.assertEqual(self.client.get("/api/orders/").status_code, 200)
        self.assertEqual(self.client.get("/api/auth/profile/").status_code, 200)

    def test_signup_endpoint(self):
        res = self.client.post("/api/auth/signup/", {
            "username": "new_buyer_1", "email": "nb1@example.com",
            "password": "StrongPass123!", "role": "buyer",
            "phone": "0712345678", "location": "Machakos"
        }, format="json")
        self.assertIn(res.status_code, (200, 201))
