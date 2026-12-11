import base64
from datetime import datetime
import requests
from django.conf import settings


class DarajaClient:
    """Safaricom Daraja API client for Lipa Na M-Pesa Online (STK Push)."""

    PLACEHOLDERS = {"", "your_daraja_consumer_key", "your_daraja_consumer_secret", "your_daraja_lipa_na_mpesa_passkey"}

    def __init__(self):
        self.env = settings.MPESA_ENVIRONMENT
        self.base_url = (
            "https://api.safaricom.co.ke"
            if self.env == "production"
            else "https://sandbox.safaricom.co.ke"
        )
        self.consumer_key = (settings.MPESA_CONSUMER_KEY or "").strip()
        self.consumer_secret = (settings.MPESA_CONSUMER_SECRET or "").strip()
        self.shortcode = (settings.MPESA_SHORTCODE or "174379").strip()
        self.passkey = (settings.MPESA_PASSKEY or "").strip()
        self.callback_url = settings.MPESA_CALLBACK_URL

    def is_configured(self) -> bool:
        return (
            self.consumer_key not in self.PLACEHOLDERS
            and self.consumer_secret not in self.PLACEHOLDERS
            and self.passkey not in self.PLACEHOLDERS
        )

    @staticmethod
    def format_phone(phone: str) -> str:
        cleaned = phone.strip().replace("+", "").replace(" ", "")
        if cleaned.startswith("0") and len(cleaned) == 10:
            return "254" + cleaned[1:]
        return cleaned

    def get_access_token(self) -> str:
        url = f"{self.base_url}/oauth/v1/generate?grant_type=client_credentials"
        response = requests.get(
            url,
            auth=(self.consumer_key, self.consumer_secret),
            timeout=15,
        )
        response.raise_for_status()
        return response.json()["access_token"]

    def _generate_password(self, timestamp: str) -> str:
        raw = f"{self.shortcode}{self.passkey}{timestamp}"
        return base64.b64encode(raw.encode("utf-8")).decode("utf-8")

    def stk_push(self, phone_number: str, amount: int, account_reference: str, description: str = "AgroConnect Order"):
        if not self.is_configured():
            return {
                "simulated": True,
                "MerchantRequestID": f"SIM-MR-{account_reference}",
                "CheckoutRequestID": f"SIM-CR-{account_reference}-{int(datetime.now().timestamp())}",
                "ResponseCode": "0",
                "ResponseDescription": "Sandbox simulation active (add real Daraja keys in backend/.env for live STK).",
                "CustomerMessage": "Simulated STK Push sent! Click 'Complete Simulated Payment' below to mark this order as Paid.",
            }

        token = self.get_access_token()
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        payload = {
            "BusinessShortCode": self.shortcode,
            "Password": self._generate_password(timestamp),
            "Timestamp": timestamp,
            "TransactionType": "CustomerPayBillOnline",
            "Amount": max(1, int(round(float(amount)))),
            "PartyA": self.format_phone(phone_number),
            "PartyB": self.shortcode,
            "PhoneNumber": self.format_phone(phone_number),
            "CallBackURL": self.callback_url,
            "AccountReference": account_reference[:12],
            "TransactionDesc": description[:13],
        }
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        response = requests.post(
            f"{self.base_url}/mpesa/stkpush/v1/processrequest",
            json=payload,
            headers=headers,
            timeout=20,
        )
        response.raise_for_status()
        return response.json()
