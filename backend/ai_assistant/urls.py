from django.urls import path
from .views import CompareProductsView, RecommendNeedsView

urlpatterns = [
    path("compare/", CompareProductsView.as_view(), name="ai-compare"),
    path("recommend/", RecommendNeedsView.as_view(), name="ai-recommend"),
]
