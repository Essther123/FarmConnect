from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    farmer_name = serializers.CharField(source="farmer.username", read_only=True)
    farmer_location = serializers.CharField(source="farmer.location", read_only=True)
    farmer_farm_name = serializers.CharField(source="farmer.farm_name", read_only=True)
    farmer_bio = serializers.CharField(source="farmer.bio", read_only=True)
    farmer_phone = serializers.CharField(source="farmer.phone_number", read_only=True)
    farmer_profile_picture = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "farmer",
            "farmer_name",
            "farmer_location",
            "farmer_farm_name",
            "farmer_bio",
            "farmer_phone",
            "farmer_profile_picture",
            "name",
            "category",
            "description",
            "price",
            "unit",
            "stock_quantity",
            "location",
            "image",
            "is_available",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "farmer", "created_at", "updated_at")

    def get_farmer_profile_picture(self, obj):
        if not obj.farmer.profile_picture:
            return None
        request = self.context.get("request")
        if request:
            return request.build_absolute_uri(obj.farmer.profile_picture.url)
        return obj.farmer.profile_picture.url
