from rest_framework import serializers
from products.serializers import ProductSerializer
from .models import Cart, CartItem, Order, OrderItem


class CartItemSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source="product", read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ("id", "product", "product_detail", "quantity", "subtotal")


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_amount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ("id", "items", "total_amount", "updated_at")


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ("id", "product", "product_name", "unit_price", "quantity", "subtotal")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    buyer_name = serializers.CharField(source="buyer.username", read_only=True)
    buyer_detail = serializers.SerializerMethodField()

    def get_buyer_detail(self, obj):
        b = obj.buyer
        req = self.context.get("request")
        pic = None
        if b.profile_picture:
            pic = req.build_absolute_uri(b.profile_picture.url) if req else b.profile_picture.url
        return {
            "id": b.id,
            "username": b.username,
            "first_name": b.first_name,
            "last_name": b.last_name,
            "email": b.email,
            "phone_number": b.phone_number,
            "location": b.location,
            "bio": b.bio,
            "profile_picture": pic,
        }

    class Meta:
        model = Order
        fields = (
            "id",
            "buyer",
            "buyer_name",
            "buyer_detail",
            "status",
            "total_amount",
            "platform_fee",
            "farmer_payout",
            "delivery_address",
            "phone_number",
            "mpesa_receipt_number",
            "items",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "buyer", "total_amount", "platform_fee", "farmer_payout", "mpesa_receipt_number", "created_at", "updated_at")
