'use client';

import React from 'react';
import { RefreshCw } from 'lucide-react';

interface CheckPaymentButtonProps {
  isChecking: boolean;
  onCheck: () => void;
  disabled?: boolean;
}

export const CheckPaymentButton: React.FC<CheckPaymentButtonProps> = ({
  isChecking,
  onCheck,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      onClick={onCheck}
      disabled={isChecking || disabled}
      className="w-full py-3 px-4 rounded-xl bg-[#1677FF] hover:bg-blue-700 text-white font-bold text-sm shadow-sm hover:shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
    >
      <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
      <span>{isChecking ? 'Memeriksa Status...' : 'Cek Status Pembayaran'}</span>
    </button>
  );
};

