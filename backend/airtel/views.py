import time
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order
from .airtel_api import PesapalClient
from .models import AirtelTransaction
from .serializers import AirtelTransactionSerializer


class AirtelPushView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        order_id = request.data.get("order_id")
        phone_number = request.data.get("phone_number")
        order = get_object_or_404(Order, id=order_id, buyer=request.user)
        phone = phone_number or order.phone_number
        tx_id = f"AGRO{order.id}T{int(time.time())}"

        client = PesapalClient()
        try:
            res_data = client.submit_order(order=order, phone_number=phone, tx_id=tx_id)
        except Exception as exc:
            return Response({"detail": f"Pesapal API error: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)

        tracking_id = res_data.get("order_tracking_id", tx_id)
        tx = AirtelTransaction.objects.create(
            order=order,
            phone_number=phone,
            amount=order.total_amount,
            transaction_id=tx_id,
            airtel_money_id=tracking_id,
            message=res_data.get("CustomerMessage", "Pesapal checkout link generated"),
        )
        return Response({"transaction": AirtelTransactionSerializer(tx).data, "airtel_response": res_data})


class VerifyPesapalView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, order_id):
        order = get_object_or_404(Order, id=order_id, buyer=request.user)
        tx = AirtelTransaction.objects.filter(order=order).order_by("-created_at").first()
        if not tx or not tx.airtel_money_id:
            return Response({"detail": "No Pesapal transaction found for this order."}, status=status.HTTP_404_NOT_FOUND)

        client = PesapalClient()
        try:
            status_data = client.get_transaction_status(tx.airtel_money_id)
        except Exception as exc:
            return Response({"detail": f"Pesapal verify error: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)

        desc = (status_data.get("payment_status_description") or "").lower()
        code = status_data.get("confirmation_code") or tx.airtel_money_id
        if desc == "completed":
            tx.status = AirtelTransaction.Status.SUCCESS
            tx.message = f"Paid via {status_data.get('payment_method', 'Pesapal')}"
            tx.save()
            order.status = Order.Status.PAID
            order.mpesa_receipt_number = code
            order.save(update_fields=["status", "mpesa_receipt_number"])
        return Response({"payment_status": status_data.get("payment_status_description"), "receipt": code, "order_status": order.status})


class SimulateAirtelCompleteView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, order_id):
        order = get_object_or_404(Order, id=order_id, buyer=request.user)
        tx = AirtelTransaction.objects.filter(order=order).order_by("-created_at").first()
        if not tx:
            tx = AirtelTransaction.objects.create(
                order=order, phone_number=order.phone_number, amount=order.total_amount, transaction_id=f"SIMAIR{order.id}"
            )
        tx.status = AirtelTransaction.Status.SUCCESS
        tx.airtel_money_id = f"PP{tx.id:06d}"
        tx.message = "Simulated Pesapal/Airtel payment confirmed."
        tx.save()
        order.status = Order.Status.PAID
        order.mpesa_receipt_number = tx.airtel_money_id
        order.save(update_fields=["status", "mpesa_receipt_number"])
        return Response({"order_status": order.status, "receipt": tx.airtel_money_id})


class AirtelCallbackView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        tracking_id = request.data.get("OrderTrackingId") or request.query_params.get("OrderTrackingId")
        if tracking_id:
            tx = AirtelTransaction.objects.filter(airtel_money_id=tracking_id).first()
            if tx:
                try:
                    status_data = PesapalClient().get_transaction_status(tracking_id)
                    if (status_data.get("payment_status_description") or "").lower() == "completed":
                        tx.status = AirtelTransaction.Status.SUCCESS
                        tx.save()
                        tx.order.status = Order.Status.PAID
                        tx.order.mpesa_receipt_number = status_data.get("confirmation_code") or tracking_id
                        tx.order.save(update_fields=["status", "mpesa_receipt_number"])
                except Exception:
                    pass
        return Response({"status": "accepted"})
