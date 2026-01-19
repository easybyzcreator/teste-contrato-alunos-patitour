
import React from 'react';

interface QRGeneratorProps {
  value: string;
  size?: number;
}

const QRGenerator: React.FC<QRGeneratorProps> = ({ value, size = 128 }) => {
  // Using a robust public API for QR generation to avoid external heavy deps
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`;
  
  return (
    <div className="flex flex-col items-center gap-2 p-2 bg-white rounded-lg shadow-sm">
      <img src={qrUrl} alt="QR Code" width={size} height={size} className="rounded" />
      <span className="text-[10px] text-gray-400 font-mono break-all max-w-[120px] text-center">{value}</span>
    </div>
  );
};

export default QRGenerator;
