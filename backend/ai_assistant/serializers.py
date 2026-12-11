from rest_framework import serializers


class CompareProductsSerializer(serializers.Serializer):
    product_ids = serializers.ListField(
        child=serializers.IntegerField(),
        min_length=2,
        max_length=5,
    )
    buyer_needs = serializers.CharField(required=False, allow_blank=True, default="")


class RecommendNeedsSerializer(serializers.Serializer):
    needs_query = serializers.CharField(min_length=3)
    max_budget = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, allow_null=True)
    preferred_location = serializers.CharField(required=False, allow_blank=True, default="")
