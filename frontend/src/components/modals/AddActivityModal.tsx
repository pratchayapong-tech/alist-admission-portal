import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { api } from '../../lib/api';
import {
  ACTIVITY_CATEGORIES,
  ACTIVITY_LEVEL_OPTIONS,
  ACTIVITY_TYPES_BY_DOMAIN,
  RESEARCH_CONFERENCE_OUTCOME_OPTIONS,
} from '../../lib/constants';
import { ActivityRecord } from '../../types';

interface AddActivityModalProps {
  studentId: string;
  onClose: () => void;
  onAdd: (activity: ActivityRecord) => void;
}

export function AddActivityModal({ studentId, onClose, onAdd }: AddActivityModalProps) {
  const [title, setTitle] = useState('');
  const [hostOrganisation, setHostOrganisation] = useState('');
  const [category, setCategory] = useState('Academic');
  const [type, setType] = useState(ACTIVITY_TYPES_BY_DOMAIN.Academic[0]);
  const [customType, setCustomType] = useState('');
  const [level, setLevel] = useState(ACTIVITY_LEVEL_OPTIONS[0]);
  const [conferenceOutcome, setConferenceOutcome] = useState(RESEARCH_CONFERENCE_OUTCOME_OPTIONS[0]);
  const [dateRange, setDateRange] = useState('');
  const [hours, setHours] = useState('');
  const [outcome, setOutcome] = useState('');
  const [hasCost, setHasCost] = useState('No');
  const [driveLink, setDriveLink] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoPath, setPhotoPath] = useState('');
  const [uploading, setUploading] = useState(false);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadStudentFile(studentId, 'activities', file);
      setPhotoName(uploaded.name);
      setPhotoPath(uploaded.path);
    } catch (err) {
      alert((err as Error).message || 'Could not upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: `act-${Date.now()}`,
      title: title.trim(),
      hostOrganisation: hostOrganisation.trim(),
      category,
      type,
      customType: type === 'Others (Please specify)' ? customType.trim() : '',
      level: category === 'Academic' || category === 'Research & Innovation' ? level : '',
      conferenceOutcome: category === 'Research & Innovation' ? conferenceOutcome : '',
      dateRange: dateRange.trim(),
      hours: Number(hours) || 0,
      outcome: outcome.trim(),
      hasCost,
      driveLink: driveLink.trim(),
      photoName,
      photoPath,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="text-lg font-extrabold text-[#121214]">Add Portfolio Activity</h2>
          <button type="button" onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">Activity Title *</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Host Organisation</label>
              <input
                type="text"
                value={hostOrganisation}
                onChange={(e) => setHostOrganisation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">Domain *</label>
              <select
                value={category}
                onChange={(e) => {
                  const dom = e.target.value;
                  setCategory(dom);
                  setType((ACTIVITY_TYPES_BY_DOMAIN[dom] || [])[0] || '');
                  setCustomType('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Category *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                {(ACTIVITY_TYPES_BY_DOMAIN[category] || []).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {type === 'Others (Please specify)' && (
            <div>
              <label className="block font-bold text-[#7A182B] mb-1">Specify Other Category *</label>
              <input
                required
                type="text"
                value={customType}
                onChange={(e) => setCustomType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          )}

          {(category === 'Academic' || category === 'Research & Innovation') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-[#121214] mb-1">Level *</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {ACTIVITY_LEVEL_OPTIONS.map((lv) => (
                    <option key={lv} value={lv}>{lv}</option>
                  ))}
                </select>
              </div>
              {category === 'Research & Innovation' && (
                <div>
                  <label className="block font-bold text-[#121214] mb-1">
                    Competition / Conference Outcome *
                  </label>
                  <select
                    value={conferenceOutcome}
                    onChange={(e) => setConferenceOutcome(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    {RESEARCH_CONFERENCE_OUTCOME_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">Date Range</label>
              <input
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                placeholder="e.g., Jul - Aug 2026"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Hours</label>
              <input
                type="number"
                min="0"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Cost Involved</label>
              <select
                value={hasCost}
                onChange={(e) => setHasCost(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#121214] mb-1">Outcome / Details</label>
            <input
              type="text"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label className="block font-bold text-[#121214] mb-1">Evidence Link (Google Drive)</label>
              <input
                type="url"
                value={driveLink}
                onChange={(e) => setDriveLink(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Photo Attachment (Supabase Storage)</label>
              <label className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                <Plus className="w-3.5 h-3.5 text-[#7A182B]" />
                <span>{uploading ? 'Uploading...' : photoName || 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-[#DFD5D7] font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={uploading} className="px-5 py-2 rounded-xl bg-[#7A182B] text-white font-bold cursor-pointer">
              Save Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
