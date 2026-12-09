import React, { useState } from 'react';
import { ExternalLink, Paperclip } from 'lucide-react';
import { api } from '../../lib/api';

interface StoredFileLinkProps {
  fileName?: string;
  filePath?: string;
  fallbackUrl?: string;
  label?: string;
}

/**
 * Opens a private Supabase Storage file in a new tab by requesting a short-lived signed URL
 * from the backend on click.
 */
export function StoredFileLink({ fileName, filePath, fallbackUrl, label }: StoredFileLinkProps) {
  const [loading, setLoading] = useState(false);

  if (!fileName && !filePath && !fallbackUrl) return null;

  const handleOpen = async () => {
    if (fallbackUrl && !filePath) {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (!filePath) return;

    setLoading(true);
    try {
      const signedUrl = await api.getSignedFileUrl(filePath);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      alert((err as Error).message || 'Could not open file.');
    } finally {
      setLoading(false);
    }
  };

  if (!filePath && !fallbackUrl) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-100 text-stone-600 text-[11px] font-medium">
        <Paperclip className="w-3 h-3" />
        <span>{fileName}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      disabled={loading}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FDF2F4] hover:bg-[#7A182B] text-[#7A182B] hover:text-white border border-[#F3C6CF] text-[11px] font-semibold transition cursor-pointer"
    >
      <ExternalLink className="w-3 h-3" />
      <span>{loading ? 'Opening...' : label || fileName || 'View File'}</span>
    </button>
  );
}
