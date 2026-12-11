from django.conf import settings
from django.db import models


class Product(models.Model):
    CATEGORY_CHOICES = [
        ("vegetables", "Vegetables"),
        ("fruits", "Fruits"),
        ("grains", "Grains & Cereals"),
        ("dairy", "Dairy & Eggs"),
        ("poultry", "Poultry & Livestock"),
        ("inputs", "Farm Inputs & Seeds"),
        ("other", "Other"),
    ]

    farmer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="products",
    )
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default="other")
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=30, default="kg", help_text="e.g. kg, 90kg bag, crate, litre")
    stock_quantity = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=120, blank=True)
    image = models.ImageField(upload_to="products/", blank=True, null=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.price} KES/{self.unit})"
