from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Marketplace Profile", {"fields": ("role", "phone_number", "location", "farm_name", "bio", "profile_picture")}),
    )
    list_display = ("username", "email", "role", "phone_number", "location", "farm_name", "date_joined", "is_staff")
    list_filter = ("role", "is_staff")
    ordering = ("-date_joined",)
