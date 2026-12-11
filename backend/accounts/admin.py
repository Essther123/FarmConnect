from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Marketplace Profile", {"fields": ("role", "phone_number", "location")}),
    )
    list_display = ("username", "email", "role", "phone_number", "location", "is_staff")
    list_filter = ("role", "is_staff")
