import os
import requests


def normalize_kenyan_phone(phone):
    digits = "".join(ch for ch in str(phone or "") if ch.isdigit())
    if digits.startswith("0") and len(digits) == 10:
        return "+254" + digits[1:]
    if digits.startswith("254") and len(digits) == 12:
        return "+" + digits
    if digits.startswith("7") or digits.startswith("1"):
        return "+254" + digits
    return "+" + digits if digits else ""


def send_sms(phone, message):
    to_number = normalize_kenyan_phone(phone)
    if not to_number:
        return {"skipped": "No valid phone number"}

    api_key = os.getenv("AT_API_KEY", "").strip()
    username = os.getenv("AT_USERNAME", "sandbox").strip()
    env = os.getenv("AT_ENV", "sandbox").strip().lower()

    if not api_key or api_key == "your_africastalking_api_key":
        print(f"[SMS SANDBOX FALLBACK] To {to_number}: {message}")
        return {"simulated": True, "to": to_number}

    url = (
        "https://api.africastalking.com/version1/messaging"
        if env == "production"
        else "https://api.sandbox.africastalking.com/version1/messaging"
    )
    payload = {"username": username, "to": to_number, "message": message}
    sender_id = os.getenv("AT_SENDER_ID", "").strip()
    if sender_id:
        payload["from"] = sender_id

    resp = requests.post(
        url,
        data=payload,
        headers={"apiKey": api_key, "Accept": "application/json"},
        timeout=15,
    )
    print(f"[SMS API {resp.status_code}] To {to_number}: {resp.text}")
    return resp.json()
