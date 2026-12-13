from django.contrib import admin
from .models import AirtelTransaction

@admin.register(AirtelTransaction)
class AirtelTransactionAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "phone_number", "amount", "status", "transaction_id", "created_at")
    list_filter = ("status",)
