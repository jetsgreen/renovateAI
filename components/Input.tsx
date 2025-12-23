import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{label}</label>}
      <input
        className={`w-full p-3 bg-white dark:bg-neutral-900 text-black dark:text-white border ${error ? 'border-red-500' : 'border-neutral-200 dark:border-neutral-800'} focus:border-black dark:focus:border-white focus:ring-0 outline-none transition-colors ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};