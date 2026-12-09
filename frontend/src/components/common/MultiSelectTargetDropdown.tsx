import React, { useState } from 'react';
import { X } from 'lucide-react';
import { UNIVERSITY_TARGET_OPTIONS } from '../../lib/constants';

interface MultiSelectTargetDropdownProps {
  selected?: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  accent?: 'dark' | 'burgundy';
  disabled?: boolean;
}

export function MultiSelectTargetDropdown({
  selected = [],
  onChange,
  placeholder = 'Select options...',
  accent = 'dark',
  disabled = false,
}: MultiSelectTargetDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = UNIVERSITY_TARGET_OPTIONS.filter((opt) =>
    opt.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggleOption = (opt: string) => {
    if (disabled) return;
    if (selected.includes(opt)) {
      onChange(selected.filter((x) => x !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div className="relative text-xs">
      <div className="flex flex-wrap gap-1.5 mb-2">
        {selected.length === 0 ? (
          <span className="text-[11px] text-stone-400 italic">None selected</span>
        ) : (
          selected.map((item) => (
            <span
              key={item}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                accent === 'burgundy' ? 'bg-[#7A182B] text-white' : 'bg-[#121214] text-white'
              }`}
            >
              <span>{item}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => toggleOption(item)}
                  className="hover:text-rose-200 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))
        )}
      </div>

      {!disabled && (
        <>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white text-left font-semibold text-[#121214] flex items-center justify-between cursor-pointer"
          >
            <span className="truncate">{placeholder}</span>
            <span className="text-stone-400 text-[10px]">{open ? '▲' : '▼'}</span>
          </button>

          {open && (
            <div className="mt-1.5 rounded-xl border border-[#DFD5D7] bg-white shadow-lg p-2 space-y-1.5 z-30 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter faculty..."
                className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs focus:outline-none focus:border-[#7A182B]"
              />
              <div className="max-h-44 overflow-y-auto divide-y divide-stone-100">
                {filtered.map((opt) => {
                  const checked = selected.includes(opt);
                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-[#FAF8F8] cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOption(opt)}
                        className="rounded border-stone-300 text-[#7A182B]"
                      />
                      <span className={checked ? 'font-bold text-[#7A182B]' : 'text-stone-700'}>
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
