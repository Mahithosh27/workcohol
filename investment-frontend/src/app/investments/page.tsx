'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './InvestmentPage.module.css';

export default function InvestmentPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const router = useRouter();

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      router.push('/login');
      return null;
    }

    try {
      const res = await fetch('http://127.0.0.1:8000/api/token/refresh/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('access_token', data.access);
        return data.access;
      } else {
        router.push('/login');
        return null;
      }
    } catch (err) {
      console.error('Token refresh failed:', err);
      router.push('/login');
      return null;
    }
  };

  const authFetch = async (url: string, options: RequestInit = {}) => {
    let token = localStorage.getItem('access_token');
    if (!token) {
      token = await refreshAccessToken();
      if (!token) return null;
    }

    let res = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (res.status === 401) {
      token = await refreshAccessToken();
      if (!token) return null;

      res = await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
    }

    return res;
  };

  useEffect(() => {
    (async () => {
      const res = await authFetch('http://127.0.0.1:8000/api/investments/');
      if (!res) return;

      try {
        const data = await res.json();
        if (Array.isArray(data)) {
          setAssets(data);
        } else {
          console.error('Unexpected data format', data);
          setAssets([]);
        }
      } catch (err) {
        console.error('Error parsing JSON:', err);
        setAssets([]);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) return <p className={styles.loadingText}>Loading investments...</p>;

  const assetTypes = [...new Set(assets.map(a => a.asset_type))];
  const filteredNames = selectedType
    ? [...new Set(assets.filter(a => a.asset_type === selectedType).map(a => a.asset_name))]
    : [];

  const totalInvested = assets
    .filter(a =>
      (selectedType ? a.asset_type === selectedType : true) &&
      (selectedName ? a.asset_name === selectedName : true)
    )
    .reduce((sum, a) => sum + parseFloat(a.amount), 0);

  return (
    <div className={styles.container}>
      {/* Logout Button */}
      <button className={styles.logoutButton} onClick={handleLogout} title="Logout">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
      </button>
      
      <h1 className={styles.title}>Your Investments</h1>

      {/* Header Filters */}
      <div className={styles.filterContainer}>
        {/* Asset Type Select */}
        <select
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            setSelectedName('');
          }}
          className={styles.selectInput}
        >
          <option value="">All Asset Types</option>
          {assetTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        {/* Asset Name Select */}
        <select
          value={selectedName}
          onChange={(e) => setSelectedName(e.target.value)}
          className={styles.selectInput}
          disabled={!selectedType}
        >
          <option value="">All Asset Names</option>
          {filteredNames.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      {/* Total Investment */}
      <div className={styles.totalContainer}>
        <span className={styles.totalLabel}>Total Invested:</span>
        <span className={styles.totalAmount}>₹{totalInvested.toFixed(2)}</span>
      </div>

      {/* Investment List */}
      {assets.length === 0 ? (
        <p className={styles.emptyState}>No investments found</p>
      ) : (
        <div className={styles.assetsContainer}>
          {assets
            .filter(a =>
              (selectedType ? a.asset_type === selectedType : true) &&
              (selectedName ? a.asset_name === selectedName : true)
            )
            .map((asset, index) => (
              <div
                key={asset.id}
                className={styles.assetItem}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={styles.assetHeader}>
                  <h3 className={styles.assetName}>{asset.asset_name}</h3>
                  <span className={styles.assetType}>{asset.asset_type}</span>
                </div>
                <div className={styles.assetDetails}>
                  <div className={styles.detailRow}>
                    <span>Price:</span>
                    <span className={styles.priceValue}>₹{asset.asset_price}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Amount:</span>
                    <span className={styles.amountValue}>₹{asset.amount}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}