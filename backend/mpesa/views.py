import re
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order
from .daraja import DarajaClient
from .models import MpesaTransaction
from .serializers import MpesaTransactionSerializer


class StkPushView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        order_id = request.data.get("order_id")
        phone_number = request.data.get("phone_number")
        order = get_object_or_404(Order, id=order_id, buyer=request.user)
        phone = phone_number or order.phone_number
        digits = re.sub(r"\D", "", str(phone or ""))
        local = "0" + digits[3:] if digits.startswith("254") else ("0" + digits if digits.startswith(("7", "1")) else digits)
        if re.match(r"^0(73|78|10|75[0-6])", local):
            return Response({"detail": "Airtel numbers cannot use M-Pesa STK Push. Switch to Airtel Money (Pesapal) or enter a Safaricom number."}, status=status.HTTP_400_BAD_REQUEST)

        client = DarajaClient()
        try:
            daraja_res = client.stk_push(
                phone_number=phone,
                amount=int(round(float(order.total_amount))),
                account_reference=f"ORD{order.id}",
                description="AgroPay",
            )
        except Exception as exc:
            return Response({"detail": f"Daraja API error: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)

        tx = MpesaTransaction.objects.create(
            order=order,
            phone_number=client.format_phone(phone),
            amount=order.total_amount,
            merchant_request_id=daraja_res.get("MerchantRequestID", ""),
            checkout_request_id=daraja_res.get("CheckoutRequestID", ""),
            result_desc=daraja_res.get("ResponseDescription", ""),
        )

        if daraja_res.get("simulated") and request.data.get("auto_confirm_sim", False):
            tx.status = MpesaTransaction.Status.SUCCESS
            tx.result_code = 0
            tx.mpesa_receipt_number = f"SIM{tx.id:06d}"
            tx.save()
            order.status = Order.Status.PAID
            order.mpesa_receipt_number = tx.mpesa_receipt_number
            order.save(update_fields=["status", "mpesa_receipt_number"])

        return Response(
            {
                "transaction": MpesaTransactionSerializer(tx).data,
                "daraja_response": daraja_res,
            },
            status=status.HTTP_200_OK,
        )


class SimulatePaymentCompleteView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, order_id):
        order = get_object_or_404(Order, id=order_id, buyer=request.user)
        tx = MpesaTransaction.objects.filter(order=order).order_by("-created_at").first()
        if not tx:
            tx = MpesaTransaction.objects.create(
                order=order,
                phone_number=order.phone_number,
                amount=order.total_amount,
                merchant_request_id=f"SIM-MR-{order.id}",
                checkout_request_id=f"SIM-CR-{order.id}",
            )
        tx.status = MpesaTransaction.Status.SUCCESS
        tx.result_code = 0
        tx.result_desc = "Simulated M-Pesa payment confirmed."
        tx.mpesa_receipt_number = f"SIM{tx.id:06d}"
        tx.save()

        order.status = Order.Status.PAID
        order.mpesa_receipt_number = tx.mpesa_receipt_number
        order.save(update_fields=["status", "mpesa_receipt_number"])
        return Response({"order_status": order.status, "receipt": tx.mpesa_receipt_number})


class MpesaCallbackView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        stk_callback = request.data.get("Body", {}).get("stkCallback", {})
        checkout_request_id = stk_callback.get("CheckoutRequestID", "")
        result_code = stk_callback.get("ResultCode")
        result_desc = stk_callback.get("ResultDesc", "")

        tx = MpesaTransaction.objects.filter(checkout_request_id=checkout_request_id).first()
        if not tx:
            return Response({"ResultCode": 0, "ResultDesc": "Accepted"})

        tx.result_code = result_code
        tx.result_desc = result_desc

        if result_code == 0:
            items = stk_callback.get("CallbackMetadata", {}).get("Item", [])
            receipt = ""
            for item in items:
                if item.get("Name") == "MpesaReceiptNumber":
                    receipt = str(item.get("Value", ""))
            tx.status = MpesaTransaction.Status.SUCCESS
            tx.mpesa_receipt_number = receipt
            tx.order.status = Order.Status.PAID
            tx.order.mpesa_receipt_number = receipt
            tx.order.save(update_fields=["status", "mpesa_receipt_number"])
        else:
            tx.status = MpesaTransaction.Status.FAILED

        tx.save()
        return Response({"ResultCode": 0, "ResultDesc": "Accepted"})


class TransactionStatusView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, order_id):
        tx = MpesaTransaction.objects.filter(order_id=order_id, order__buyer=request.user).order_by("-created_at").first()
        if not tx:
            return Response({"detail": "No M-Pesa transaction found for this order."}, status=status.HTTP_404_NOT_FOUND)
        return Response(MpesaTransactionSerializer(tx).data)
