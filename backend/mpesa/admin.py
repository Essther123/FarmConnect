from django.contrib import admin
from .models import MpesaTransaction


@admin.register(MpesaTransaction)
class MpesaTransactionAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "phone_number", "amount", "status", "mpesa_receipt_number", "created_at")
    list_filter = ("status",)
