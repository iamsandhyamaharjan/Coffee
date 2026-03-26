from django.db import models
from django.contrib.auth.models import User

class Favorite(models.Model):
    user=models.ForeignKey(User,on_delete=models.CASCADE)
    cafe_name=models.CharField(max_length=255)
    cafe_place_id=models.CharField(max_length=255)

    class Meta:
        unique_together = ('user', 'cafe_place_id')

    def __str__(self):
        return f"{self.user.username}={self.cafe_name}"