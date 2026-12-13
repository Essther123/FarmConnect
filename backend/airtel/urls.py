from django.urls import path
from .views import AirtelCallbackView, AirtelPushView, SimulateAirtelCompleteView, VerifyPesapalView

urlpatterns = [
    path("stk-push/", AirtelPushView.as_view(), name="airtel-stk-push"),
    path("verify/<int:order_id>/", VerifyPesapalView.as_view(), name="pesapal-verify"),
    path("simulate-complete/<int:order_id>/", SimulateAirtelCompleteView.as_view(), name="airtel-simulate-complete"),
    path("callback/", AirtelCallbackView.as_view(), name="airtel-callback"),
]
