'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import styles from './InvestmentPage.module.css';

interface Asset {
  id: number;
  name: string;
  type: string;
  price: string;
}

export default function InvestmentPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const amountInputRef = useRef<HTMLInputElement>(null);

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  // Refresh token logic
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

  // Secure fetch
  const authFetch = async (url: string, options: RequestInit = {}) => {
    let token = localStorage.getItem('access_token');
    if (!token) {
      token = await refreshAccessToken();
      if (!token) return null;
    }

    const res = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status === 401) {
      token = await refreshAccessToken();
      if (!token) return null;

      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${token}`,
        },
      });
    }

    return res;
  };

  // Fetch assets
  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await authFetch('http://127.0.0.1:8000/api/assets/');
      if (!res) return;

      const data = await res.json();
      if (Array.isArray(data)) {
        setAssets(data);
      } else if (Array.isArray(data.results)) {
        setAssets(data.results);
      } else {
        console.error('Unexpected API format:', data);
        setAssets([]);
      }
      setLoading(false);
    })();
  }, []);

  // Handle investment
  const handleInvest = async () => {
    if (!selectedAssetId) {
      alert('Please select an asset to invest in.');
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      alert('Please enter a valid investment amount.');
      return;
    }

    const res = await authFetch('http://127.0.0.1:8000/api/investments/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ asset: selectedAssetId, amount: Number(amount) }),
    });

    if (res && res.ok) {
      alert('Investment successful!');
      setAmount('');
      setSelectedAssetId(null);
    } else {
      alert('Investment failed.');
    }
  };

  // Focus amount input when asset is selected
  const handleSelectAsset = (id: number) => {
    setSelectedAssetId(id);
    setTimeout(() => {
      amountInputRef.current?.focus();
    }, 100);
  };

  if (loading) return <p className={styles.loadingText}>Loading assets...</p>;

  return (
    <div className={styles.container}>
      {/* Logout Button */}
      <button className={styles.logoutButton} onClick={handleLogout} title="Logout">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
      </button>
      
      <h1 className={styles.title}>Investment Platform</h1>
      
      {/* Content wrapper */}
      <div className={styles.contentWrapper}>
        {assets.length === 0 ? (
          <p className={styles.emptyState}>No assets found.</p>
        ) : (
          <div className={styles.assetsContainer}>
            {assets.map((asset) => (
              <div
                key={asset.id}
                onClick={() => handleSelectAsset(asset.id)}
                className={`${styles.assetItem} ${
                  selectedAssetId === asset.id ? styles.selectedAsset : ''
                }`}
              >
                <h2 className={styles.assetName}>{asset.name}</h2>
                <p className={styles.assetDetail}>Type: {asset.type}</p>
                <p className={styles.priceHighlight}>Price: ₹{asset.price}</p>
              </div>
            ))}
          </div>
        )}

        {selectedAssetId && (
          <div className={styles.inputContainer}>
            <input
              ref={amountInputRef}
              type="number"
              placeholder="Enter amount to invest"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={styles.inputField}
            />
          </div>
        )}
      </div>

      {/* Floating button group */}
      <div className={styles.floatingButtonGroup}>
        <button
          onClick={handleInvest}
          className={`${styles.button} ${styles.investButton}`}
        >
          Invest
        </button>
        <button
          onClick={() => router.push('/investments')}
          className={`${styles.button} ${styles.viewButton}`}
        >
          See Investments
        </button>
      </div>
    </div>
  );
}