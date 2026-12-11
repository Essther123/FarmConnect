from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from .serializers import CompareProductsSerializer, RecommendNeedsSerializer
from .services import compare_products_with_ai, recommend_for_needs


class CompareProductsView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = CompareProductsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_ids = serializer.validated_data["product_ids"]
        buyer_needs = serializer.validated_data["buyer_needs"]

        products = list(Product.objects.filter(id__in=product_ids).select_related("farmer"))
        if len(products) < 2:
            return Response(
                {"detail": "Please select at least 2 valid products to compare."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        result = compare_products_with_ai(products, buyer_needs=buyer_needs)
        return Response(result)


class RecommendNeedsView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = RecommendNeedsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        products = Product.objects.filter(is_available=True, stock_quantity__gt=0).select_related("farmer")
        result = recommend_for_needs(
            products,
            needs_query=serializer.validated_data["needs_query"],
            max_budget=serializer.validated_data.get("max_budget"),
            preferred_location=serializer.validated_data.get("preferred_location", ""),
        )
        return Response(result)
