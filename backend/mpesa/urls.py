from django.urls import path
from .views import MpesaCallbackView, SimulatePaymentCompleteView, StkPushView, TransactionStatusView

urlpatterns = [
    path("stk-push/", StkPushView.as_view(), name="mpesa-stk-push"),
    path("simulate-complete/<int:order_id>/", SimulatePaymentCompleteView.as_view(), name="mpesa-simulate-complete"),
    path("callback/", MpesaCallbackView.as_view(), name="mpesa-callback"),
    path("status/<int:order_id>/", TransactionStatusView.as_view(), name="mpesa-status"),
]
