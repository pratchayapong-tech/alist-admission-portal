import React, { useState } from 'react';
import { UNIVERSITY_TARGET_OPTIONS } from '../../lib/constants';

interface TargetComboInputProps {
  label?: string;
  value?: string;
  onChange: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function TargetComboInput({
  label,
  value = '',
  onChange,
  placeholder = 'Select or type...',
  disabled = false,
}: TargetComboInputProps) {
  const [open, setOpen] = useState(false);

  const filtered = UNIVERSITY_TARGET_OPTIONS.filter((opt) =>
    opt.toLowerCase().includes((value || '').trim().toLowerCase())
  );

  return (
    <div className="relative text-xs">
      {label && <label className="block font-bold text-[#121214] mb-1">{label}</label>}
      <div className="relative">
        <input
          type="text"
          value={value}
          disabled={disabled}
          onFocus={() => !disabled && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => onChange(e.target.value)}
          placeholder={disabled ? '—' : placeholder}
          className="w-full px-3 py-2 pr-8 rounded-xl border border-[#DFD5D7] bg-white disabled:bg-stone-50 disabled:text-stone-600 font-semibold text-[#121214] focus:outline-none focus:border-[#7A182B]"
        />
        {!disabled && (
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setOpen((prev) => !prev);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#121214] text-[10px] px-1 cursor-pointer"
          >
            ▼
          </button>
        )}
      </div>

      {!disabled && open && filtered.length > 0 && (
        <div className="mt-1 rounded-xl border border-stone-800 bg-[#121214] text-white shadow-xl max-h-48 overflow-y-auto z-40 absolute left-0 right-0">
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 hover:bg-[#7A182B] font-semibold text-xs transition cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
