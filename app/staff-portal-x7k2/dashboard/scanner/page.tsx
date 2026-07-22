'use client';

import { useState } from 'react';

export default function AdminQRScannerPage() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/admin/scanner/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ code }),
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.message || 'Validation failed.');
      }
    } catch {
      setError('Network error validating code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scanner-demo-page">
      <h1 className="scanner-title">In-Store QR Code Scanner</h1>
      <p className="scanner-sub">
        Point the camera at the customer&apos;s phone QR Code to instantly authenticate and process their point redemption reward.
      </p>

      {error && <div className="alert-error" style={{ margin: '1.25rem 0' }}>{error}</div>}
      {result && (
        <div className="badge badge-completed" style={{ display: 'block', padding: '1rem', margin: '1.25rem 0', fontSize: '.92rem' }}>
          ✓ {result.message}
        </div>
      )}

      <div className="scanner-grid" style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {/* Card 1: Camera Stream */}
        <div className="demo-white-card">
          <h2 className="scanner-card-title">Camera Stream</h2>

          <div className="camera-placeholder-box">
            <div className="cam-icon">📱</div>
            <p className="cam-text">Request Camera Permissions</p>
            <span className="cam-link">Scan an Image File</span>
          </div>
        </div>

        {/* Card 2: Manual Validation Code */}
        <div className="demo-white-card">
          <h2 className="scanner-card-title">Manual Validation Code</h2>
          <p className="scanner-card-sub">Type code manually if scanner has difficulty reading the QR code.</p>

          <form onSubmit={handleValidate} className="manual-val-form">
            <input
              type="text"
              placeholder="E.G. LOU-ABCD-1234"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="val-code-input"
            />
            <button type="submit" className="btn-val-red" disabled={loading}>
              {loading ? 'Validating…' : 'Validate'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .scanner-title {
          font-family: var(--font-serif);
          font-size: 1.85rem;
          font-weight: 800;
          color: #1A1A18;
          margin-bottom: 2px;
        }

        .scanner-sub {
          font-size: 0.9rem;
          color: #6E6E68;
        }

        .demo-white-card {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 2px 10px rgba(0,0,0,0.03);
        }

        .scanner-card-title {
          font-family: var(--font-serif);
          font-size: 1.25rem;
          font-weight: 800;
          color: #1A1A18;
          margin-bottom: 4px;
        }

        .scanner-card-sub {
          font-size: 0.82rem;
          color: #6E6E68;
          margin-bottom: 1.25rem;
        }

        .camera-placeholder-box {
          border: 2px dashed #E5E2DA;
          border-radius: 12px;
          padding: 2.5rem 1rem;
          text-align: center;
          margin-top: 1rem;
          background: #FAF9F6;
        }

        .cam-icon { font-size: 3rem; margin-bottom: 0.5rem; }
        .cam-text { font-weight: 700; color: #1A1A18; font-size: 0.92rem; margin-bottom: 4px; }
        .cam-link { font-size: 0.82rem; color: #A11D2E; text-decoration: underline; cursor: pointer; }

        .manual-val-form {
          display: flex;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .val-code-input {
          background: #FFFFFF;
          border: 1px solid #E5E2DA;
          border-radius: 10px;
          padding: 0.65rem 1rem;
          font-size: 0.95rem;
          color: #1A1A18;
          outline: none;
          flex: 1;
        }
        .val-code-input:focus { border-color: #1E4B3D; }

        .btn-val-red {
          background: rgba(161, 29, 46, 0.4);
          color: #FFFFFF;
          border: none;
          font-weight: 700;
          font-size: 0.9rem;
          padding: 0.65rem 1.4rem;
          border-radius: 10px;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-val-red:hover { background: #A11D2E; }
      `}</style>
    </div>
  );
}
