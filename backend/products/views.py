from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from accounts.permissions import IsFarmer
from .models import Product
from .serializers import ProductSerializer


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def get_queryset(self):
        qs = Product.objects.select_related("farmer").all()
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        mine = self.request.query_params.get("mine")

        if category:
            qs = qs.filter(category=category)
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
            )
        if mine == "true" and self.request.user.is_authenticated:
            qs = qs.filter(farmer=self.request.user)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return [IsFarmer()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        location = serializer.validated_data.get("location") or self.request.user.location
        serializer.save(farmer=self.request.user, location=location)

    def perform_update(self, serializer):
        if serializer.instance.farmer != self.request.user:
            raise PermissionDenied("You can only edit your own products.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.farmer != self.request.user:
            raise PermissionDenied("You can only delete your own products.")
        instance.delete()
