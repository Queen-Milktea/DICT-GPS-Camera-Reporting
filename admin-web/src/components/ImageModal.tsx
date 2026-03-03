import React from 'react';

export function ImageModal({ open, src, onClose }: { open: boolean; src: string; onClose: () => void }) {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
    >
      <img src={src} alt="full" style={{ maxWidth: '95vw', maxHeight: '90vh', borderRadius: 8 }} />
    </div>
  );
}