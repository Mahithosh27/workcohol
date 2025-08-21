from django.db import models

class Asset(models.Model):
    ASSET_TYPES = [
        ('real_estate', 'Real Estate'),
        ('stocks', 'Stocks'),
        ('bonds', 'Bonds'),
        ('mutual_funds', 'Mutual Funds')
    ]
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=ASSET_TYPES)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)

class Investment(models.Model):
    user_name = models.CharField(max_length=100)
    asset = models.ForeignKey(Asset, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField(auto_now_add=True)
