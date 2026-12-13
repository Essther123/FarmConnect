import os
import requests


class PesapalClient:
    """Pesapal API 3.0 client supporting Airtel Money, M-Pesa, and Card."""

    PLACEHOLDERS = {"", "your_pesapal_consumer_key", "your_pesapal_consumer_secret"}

    def __init__(self):
        self.env = os.getenv("PESAPAL_ENVIRONMENT", "sandbox")
        self.base_url = (
            "https://pay.pesapal.com/v3/api"
            if self.env == "production"
            else "https://cybqa.pesapal.com/pesapalv3/api"
        )
        self.consumer_key = (os.getenv("PESAPAL_CONSUMER_KEY", "") or "").strip()
        self.consumer_secret = (os.getenv("PESAPAL_CONSUMER_SECRET", "") or "").strip()
        self.ipn_url = (os.getenv("PESAPAL_IPN_URL", "") or os.getenv("MPESA_CALLBACK_URL", "")).strip()
        self.callback_url = os.getenv("PESAPAL_CALLBACK_URL", "http://localhost:5173/orders").strip()

    def is_configured(self) -> bool:
        return self.consumer_key not in self.PLACEHOLDERS and self.consumer_secret not in self.PLACEHOLDERS

    def get_token(self) -> str:
        res = requests.post(
            f"{self.base_url}/Auth/RequestToken",
            json={"consumer_key": self.consumer_key, "consumer_secret": self.consumer_secret},
            headers={"Accept": "application/json", "Content-Type": "application/json"},
            timeout=30,
        )
        res.raise_for_status()
        data = res.json()
        if not data.get("token"):
            raise ValueError(data.get("error", {}).get("message", "Failed to get Pesapal token"))
        return data["token"]

    def register_ipn(self, token: str) -> str:
        headers = {"Authorization": f"Bearer {token}", "Accept": "application/json", "Content-Type": "application/json"}
        if self.ipn_url:
            res = requests.post(
                f"{self.base_url}/URLSetup/RegisterIPN",
                json={"url": self.ipn_url, "ipn_notification_type": "POST"},
                headers=headers,
                timeout=30,
            )
            data = res.json()
            if data.get("ipn_id"):
                return data["ipn_id"]

        list_res = requests.get(f"{self.base_url}/URLSetup/GetIpnList", headers=headers, timeout=30)
        ipns = list_res.json() if list_res.ok else []
        if isinstance(ipns, list) and ipns:
            return ipns[0]["ipn_id"]
        raise ValueError(f"Could not register IPN URL ({self.ipn_url or 'empty'}). Set PESAPAL_IPN_URL to a valid https:// URL in backend/.env.")

    def submit_order(self, order, phone_number: str, tx_id: str):
        if not self.is_configured():
            return {
                "simulated": True,
                "order_tracking_id": f"SIM-PP-{tx_id}",
                "CustomerMessage": "Simulated Pesapal/Airtel checkout ready.",
            }

        token = self.get_token()
        ipn_id = self.register_ipn(token)
        payload = {
            "id": tx_id,
            "currency": "KES",
            "amount": float(order.total_amount),
            "description": f"FarmConnect Order #{order.id}",
            "callback_url": self.callback_url,
            "notification_id": ipn_id,
            "billing_address": {
                "email_address": order.buyer.email or "buyer@agroconnect.local",
                "phone_number": phone_number,
                "country_code": "KE",
                "first_name": order.buyer.username or "Buyer",
            },
        }
        res = requests.post(
            f"{self.base_url}/Transactions/SubmitOrderRequest",
            json=payload,
            headers={"Authorization": f"Bearer {token}", "Accept": "application/json", "Content-Type": "application/json"},
            timeout=20,
        )
        res.raise_for_status()
        return res.json()

    def get_transaction_status(self, order_tracking_id: str):
        token = self.get_token()
        res = requests.get(
            f"{self.base_url}/Transactions/GetTransactionStatus",
            params={"orderTrackingId": order_tracking_id},
            headers={"Authorization": f"Bearer {token}", "Accept": "application/json"},
            timeout=30,
        )
        res.raise_for_status()
        return res.json()
