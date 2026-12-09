import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AcademicRecord } from '../../types';
import { getTodayStr } from '../../utils/dates';

interface AddAcademicModalProps {
  onClose: () => void;
  onAdd: (record: AcademicRecord) => void;
}

export function AddAcademicModal({ onClose, onAdd }: AddAcademicModalProps) {
  const [system, setSystem] = useState('A-Level');
  const [term, setTerm] = useState('');
  const [dateTaken, setDateTaken] = useState(getTodayStr().slice(0, 7));
  const [overallScore, setOverallScore] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: `ac-${Date.now()}`,
      system,
      term: term.trim() || `${system} Results`,
      dateTaken,
      overallScore: overallScore.trim() || 'Recorded',
      subjects: [],
      details: details.trim() || overallScore.trim() || `${system} academic record`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="text-lg font-extrabold text-[#121214]">Add Academic Record</h2>
          <button type="button" onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block font-bold mb-1">Grading System</label>
            <select
              value={system}
              onChange={(e) => setSystem(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
            >
              <option value="A-Level">A-Level</option>
              <option value="IB (International Baccalaureate)">IB (International Baccalaureate)</option>
              <option value="AP (Advanced Placement)">AP (Advanced Placement)</option>
              <option value="4.00 Grading System">4.00 Grading System</option>
              <option value="IGCSE">IGCSE</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Term / Session</label>
              <input
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="e.g., Year 13 Predicted"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Date</label>
              <input
                type="month"
                value={dateTaken}
                onChange={(e) => setDateTaken(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold mb-1">Overall Score / Grades Summary *</label>
            <input
              required
              type="text"
              value={overallScore}
              onChange={(e) => setOverallScore(e.target.value)}
              placeholder="e.g., A*AA or 42/45 or 3.94"
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] font-bold"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Subject Breakdown (Optional)</label>
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g., Biology: A* · Chemistry: A · Math: A"
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-[#DFD5D7] font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#7A182B] text-white font-bold cursor-pointer">
              Save Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
