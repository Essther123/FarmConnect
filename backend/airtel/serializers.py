from rest_framework import serializers
from .models import AirtelTransaction

class AirtelTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AirtelTransaction
        fields = ("id", "order", "phone_number", "amount", "transaction_id", "airtel_money_id", "status", "message", "created_at")
