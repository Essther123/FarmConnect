from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "farmer", "category", "price", "unit", "stock_quantity", "is_available")
    list_filter = ("category", "is_available")
    search_fields = ("name", "description", "location")
