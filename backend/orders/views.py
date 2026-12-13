from decimal import Decimal
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from .models import Cart, CartItem, Order, OrderItem
from .serializers import CartSerializer, OrderSerializer


class CartView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def _get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(buyer=user)
        return cart

    def get(self, request):
        cart = self._get_cart(request.user)
        return Response(CartSerializer(cart).data)

    def post(self, request):
        cart = self._get_cart(request.user)
        product_id = request.data.get("product_id")
        quantity = int(request.data.get("quantity", 1))
        product = get_object_or_404(Product, id=product_id)

        if quantity < 1:
            return Response({"detail": "Quantity must be at least 1."}, status=status.HTTP_400_BAD_REQUEST)
        if product.stock_quantity < quantity:
            return Response({"detail": "Insufficient stock available."}, status=status.HTTP_400_BAD_REQUEST)

        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": quantity})
        if not created:
            item.quantity += quantity
            item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

    def patch(self, request):
        cart = self._get_cart(request.user)
        item_id = request.data.get("item_id")
        quantity = int(request.data.get("quantity", 1))
        item = get_object_or_404(CartItem, id=item_id, cart=cart)

        if quantity <= 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save()

        return Response(CartSerializer(cart).data)

    def delete(self, request):
        cart = self._get_cart(request.user)
        item_id = request.query_params.get("item_id")
        if item_id:
            CartItem.objects.filter(id=item_id, cart=cart).delete()
        else:
            _notify_vendors(order)
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)



def _notify_vendors(order):
    from .sms import send_sms
    nl = chr(10)
    vendor_items = {}
    for item in order.items.select_related("product__farmer"):
        farmer = item.product.farmer if item.product else None
        if farmer:
            vendor_items.setdefault(farmer, []).append(item)
    for farmer, items in vendor_items.items():
        lines = nl.join(f"- {i.product_name} x {i.quantity} (KES {i.unit_price})" for i in items)
        if farmer.email:
            send_mail(
                subject=f"FarmConnect: New Order #{order.id}",
                message=f"Hello {farmer.username},{nl}{nl}You have a new order (#{order.id}) from {order.buyer.username}:{nl}{lines}{nl}{nl}Delivery: {order.delivery_address}{nl}Buyer Phone: {order.phone_number}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[farmer.email],
                fail_silently=True,
            )
        if farmer.phone_number:
            summary = ", ".join(f"{i.product_name} x{i.quantity}" for i in items)
            sms_text = (
                f"FarmConnect: New Order #{order.id} ({summary}). "
                f"Buyer: {order.phone_number}, Loc: {order.delivery_address}. "
                f"Total KES {order.total_amount}."
            )
            try:
                send_sms(farmer.phone_number, sms_text)
            except Exception as exc:
                print(f"[SMS ERROR] {exc}")


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Order.objects.none()
        if user.role == "farmer":
            return Order.objects.filter(items__product__farmer=user).distinct().prefetch_related("items")
        return Order.objects.filter(buyer=user).prefetch_related("items")

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        cart, _ = Cart.objects.get_or_create(buyer=request.user)
        cart_items = list(cart.items.select_related("product"))
        if not cart_items:
            return Response({"detail": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        delivery_address = request.data.get("delivery_address") or request.user.location
        phone_number = request.data.get("phone_number") or request.user.phone_number
        if not delivery_address or not phone_number:
            return Response(
                {"detail": "Delivery address and M-Pesa phone number are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        total = sum(item.product.price * item.quantity for item in cart_items)
        order = Order.objects.create(
            buyer=request.user,
            total_amount=total,
            platform_fee=(total * Decimal("0.05")).quantize(Decimal("0.01")),
            farmer_payout=total - (total * Decimal("0.05")).quantize(Decimal("0.01")),
            delivery_address=delivery_address,
            phone_number=phone_number,
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                unit_price=item.product.price,
                quantity=item.quantity,
            )
            if item.product.stock_quantity >= item.quantity:
                item.product.stock_quantity -= item.quantity
                item.product.save(update_fields=["stock_quantity"])

        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")
        valid_statuses = {choice[0] for choice in Order.Status.choices}
        if new_status not in valid_statuses:
            return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data)
