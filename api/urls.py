from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import *



urlpatterns = [
    path("coffee_shops/", coffee_shops, name="coffee_shops"),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/me/', user_profile),
    path('signup/', signup),
    path('favorites/', FavoriteListCreateView.as_view()),
    path('favorites/<str:cafe_place_id>/', FavoriteDeleteView.as_view()),


]