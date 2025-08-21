from rest_framework import serializers
from .models import Asset, Investment

class AssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Asset
        fields = '__all__'

class InvestmentSerializer(serializers.ModelSerializer):
    asset_name = serializers.CharField(source='asset.name', read_only=True)
    asset_type = serializers.CharField(source='asset.type', read_only=True)
    asset_price = serializers.DecimalField(source='asset.price', read_only=True, max_digits=10, decimal_places=2)

    class Meta:
        model = Investment
        fields = ['id', 'asset', 'amount', 'asset_name', 'asset_type', 'asset_price']

