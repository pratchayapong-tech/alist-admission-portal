import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { api } from '../../lib/api';
import { EXAM_YEARS } from '../../lib/constants';
import { ExamResult } from '../../types';
import { getTodayStr } from '../../utils/dates';

interface AddExamModalProps {
  studentId: string;
  defaultExam?: string;
  onClose: () => void;
  onAdd: (examRecord: ExamResult) => void;
}

export function AddExamModal({
  studentId,
  defaultExam = 'IELTS',
  onClose,
  onAdd,
}: AddExamModalProps) {
  const [exam, setExam] = useState(defaultExam);
  const [overall, setOverall] = useState('');
  const [dateTaken, setDateTaken] = useState(getTodayStr());
  const [yearTaken, setYearTaken] = useState(String(new Date().getFullYear()));
  const [reportName, setReportName] = useState('');
  const [reportPath, setReportPath] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleReportUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadStudentFile(studentId, 'exams', file);
      setReportName(uploaded.name);
      setReportPath(uploaded.path);
    } catch (err) {
      alert((err as Error).message || 'Could not upload report file.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overall.trim()) return;
    onAdd({
      id: `ex-${exam.toLowerCase()}-${Date.now()}`,
      exam,
      overall: overall.trim(),
      dateTaken,
      yearTaken,
      testType: 'Academic',
      officialObtained: true,
      rounds: [],
      reportName,
      reportPath,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="text-lg font-extrabold text-[#121214]">Add Standardised Exam Score</h2>
          <button type="button" onClick={onClose} className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Exam Type</label>
              <select
                value={exam}
                onChange={(e) => setExam(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold"
              >
                {['IELTS', 'TBAT', 'CU-AAT', 'UCAT', 'AKAT'].map((ex) => (
                  <option key={ex} value={ex}>{ex}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Overall Score / Band *</label>
              <input
                required
                type="text"
                value={overall}
                onChange={(e) => setOverall(e.target.value)}
                placeholder="e.g., 7.5 or 2180"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Date Taken</label>
              <input
                type="date"
                value={dateTaken}
                onChange={(e) => setDateTaken(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Year</label>
              <select
                value={yearTaken}
                onChange={(e) => setYearTaken(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                {EXAM_YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Official Score Report (Private Storage)</label>
            <label className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] inline-flex items-center gap-1.5 cursor-pointer font-semibold">
              <Upload className="w-3.5 h-3.5 text-[#7A182B]" />
              <span>{uploading ? 'Uploading...' : reportName || 'Choose PDF or image'}</span>
              <input
                type="file"
                accept=".pdf,image/*"
                disabled={uploading}
                className="hidden"
                onChange={handleReportUpload}
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-[#DFD5D7] font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={uploading} className="px-5 py-2 rounded-xl bg-[#7A182B] text-white font-bold cursor-pointer">
              Save Exam Score
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
