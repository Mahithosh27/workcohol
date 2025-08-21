from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Asset, Investment
from .serializers import AssetSerializer, InvestmentSerializer

class AssetViewSet(viewsets.ModelViewSet):
    queryset = Asset.objects.all()
    serializer_class = AssetSerializer
    permission_classes = [IsAuthenticated]  # ✅ JWT protection

class InvestmentViewSet(viewsets.ModelViewSet):
    queryset = Investment.objects.all()
    serializer_class = InvestmentSerializer
    permission_classes = [IsAuthenticated]  # ✅ JWT protection
