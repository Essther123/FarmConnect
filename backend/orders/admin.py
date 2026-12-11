from django.contrib import admin
from .models import Cart, CartItem, Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "buyer", "status", "total_amount", "mpesa_receipt_number", "created_at")
    list_filter = ("status",)
    inlines = [OrderItemInline]


admin.site.register(Cart)
admin.site.register(CartItem)
