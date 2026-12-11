from rest_framework import serializers
from .models import MpesaTransaction


class MpesaTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MpesaTransaction
        fields = (
            "id",
            "order",
            "phone_number",
            "amount",
            "merchant_request_id",
            "checkout_request_id",
            "mpesa_receipt_number",
            "result_code",
            "result_desc",
            "status",
            "created_at",
        )
