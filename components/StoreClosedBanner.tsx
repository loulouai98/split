'use client';

export default function StoreClosedBanner() {
  return (
    <div className="store-closed-banner">
      <span>🚫 The store is currently closed for new orders. Browsing is available.</span>
      <style>{`
        .store-closed-banner {
          background: #ef4444;
          color: #fff;
          text-align: center;
          padding: .6rem 1rem;
          font-weight: 600;
          font-size: .9rem;
        }
      `}</style>
    </div>
  );
}
