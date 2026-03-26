from django.http import JsonResponse
import requests
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from rest_framework import status,generics,permissions
from .models import Favorite
from .serializers import FavoriteSerializer



def coffee_shops(request):
    lat = request.GET.get("lat")
    lng = request.GET.get("lng")

    if not lat or not lng:
        return JsonResponse({"shops": [], "error": "Latitude and longitude required"})

    query = f"""
    [out:json];
    (
      node["amenity"="cafe"](around:1000,{lat},{lng});
    );
    out center;
    """

    url = "https://overpass-api.de/api/interpreter"

    try:
        r = requests.post(url, data={'data': query}, timeout=10)
        # Check if response is valid JSON
        try:
            response = r.json()
        except ValueError:
            return JsonResponse({"shops": [], "error": "Overpass API did not return JSON"})
    except requests.exceptions.RequestException as e:
        return JsonResponse({"shops": [], "error": str(e)})

    shops = []
    for element in response.get("elements", []):
        shops.append({
            "name": element.get("tags", {}).get("name", "Unnamed Cafe"),
            "lat": element["lat"],
            "lng": element["lon"]
        })

    return JsonResponse({"shops": shops})


@api_view(['GET'])
@permission_classes([IsAuthenticated])

def user_profile(request):
    user = request.user
    return Response({
        'username': user.username,
        'email': user.email,
    })

@api_view(['POST'])
def signup(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email')

    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already exists"}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, password=password, email=email)
    return Response({"message": "User created successfully"})

class FavoriteListCreateView(generics.ListCreateAPIView):
    serializer_class=FavoriteSerializer
    permission_classes=[permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        favorite, created = Favorite.objects.get_or_create(
        user=self.request.user,
        cafe_place_id=serializer.validated_data['cafe_place_id'],
        defaults={"cafe_name":serializer.validated_data['cafe_name']}
    )

class FavoriteDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)

    def delete(self, request, *args, **kwargs):
        cafe_place_id = kwargs.get("cafe_place_id")

        try:
            favorite = Favorite.objects.get(
                user=request.user,
                id=cafe_place_id
            )
            favorite.delete()
            return Response({"detail": "Removed from favorites"})
        except Favorite.DoesNotExist:
            return Response({"detail": "Favorite not found"}, status=404)  