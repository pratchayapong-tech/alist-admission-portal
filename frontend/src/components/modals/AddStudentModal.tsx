import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  AVATAR_EMOJIS,
  DEFAULT_PROGRAMME_A_DETAILS,
  DEFAULT_PROGRAMME_C_DETAILS,
  TCAS_CYCLES,
} from '../../lib/constants';
import { StudentRecord } from '../../types';
import { MultiSelectTargetDropdown } from '../common/MultiSelectTargetDropdown';
import { TargetComboInput } from '../common/TargetComboInput';
import { ProgrammeEnrolledSelector } from '../programmes/ProgrammeEnrolledSelector';

interface AddStudentModalProps {
  onClose: () => void;
  onAdd: (studentPayload: Partial<StudentRecord>) => Promise<void> | void;
}

export function AddStudentModal({ onClose, onAdd }: AddStudentModalProps) {
  const [firstName, setFirstName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [nickname, setNickname] = useState('');
  const [school, setSchool] = useState('');
  const [cycle, setCycle] = useState('TCAS 70');
  const [studentId, setStudentId] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_EMOJIS[0]);
  const [programmesEnrolled, setProgrammesEnrolled] = useState<string[]>(['Programme B']);
  const [programmeADetails, setProgrammeADetails] = useState(DEFAULT_PROGRAMME_A_DETAILS);
  const [programmeCDetails, setProgrammeCDetails] = useState(DEFAULT_PROGRAMME_C_DETAILS);
  const [portfolio1, setPortfolio1] = useState('');
  const [portfolio2, setPortfolio2] = useState('');
  const [portfolio3, setPortfolio3] = useState('');
  const [portfolio4, setPortfolio4] = useState('');
  const [portfolio5, setPortfolio5] = useState('');
  const [portfolio6, setPortfolio6] = useState('');
  const [portfolio7, setPortfolio7] = useState('');
  const [portfolio8, setPortfolio8] = useState('');
  const [portfolio9, setPortfolio9] = useState('');
  const [portfolio10, setPortfolio10] = useState('');
  const [planC, setPlanC] = useState('');
  const [submittedPortfolios, setSubmittedPortfolios] = useState<string[]>([]);
  const [interviewOffers, setInterviewOffers] = useState<string[]>([]);
  const [offersGiven, setOffersGiven] = useState<string[]>([]);
  const [finalSelection, setFinalSelection] = useState('');
  const [isAllDone, setIsAllDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !familyName.trim()) return;
    setSubmitting(true);

    const generatedId =
      studentId.trim() || String(Math.floor(6000000000 + Math.random() * 900000000));
    const cleanNick = nickname.trim() || firstName.trim();

    let derivedStage: StudentRecord['admissionStage'] = 'none';
    if (finalSelection.trim()) derivedStage = 'confirmed';
    else if (offersGiven.length > 0) derivedStage = 'accepted';
    else if (interviewOffers.length > 0) derivedStage = 'interviewed';
    else if (submittedPortfolios.length > 0) derivedStage = 'applied';

    try {
      await onAdd({
        id: generatedId,
        firstName: firstName.trim(),
        familyName: familyName.trim(),
        nickname: cleanNick,
        school: school.trim() || 'International / Thai School',
        cycle,
        programmesEnrolled,
        programmeADetails,
        programmeCDetails,
        status: 'on_plan',
        exited: false,
        avatar,
        nextApptDate: '',
        nextApptTime: '',
        portfolio1,
        portfolio2,
        portfolio3,
        portfolio4,
        portfolio5,
        portfolio6,
        portfolio7,
        portfolio8,
        portfolio9,
        portfolio10,
        planC,
        admissionStage: derivedStage,
        admissionOutcomes: {
          submittedPortfolios,
          interviewOffers,
          offersGiven,
          finalSelection: finalSelection.trim(),
          isAllDone,
        },
        notes: '',
        progressStatus: {
          academics: '',
          IELTS: '',
          TBAT: '',
          'CU-AAT': '',
          AKAT: '',
          UCAT: '',
        },
        activitiesNA: false,
        activityDomainNA: {},
        portfolioNA: false,
        academicRecords: [],
        examResults: [],
        activities: [],
        consults: [],
        programmeBConsults: [],
        monthlySummary: '',
        monthlySent: false,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5 text-xs">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#121214]">Add New Student</h2>
            <p className="text-xs text-stone-500">
              Create a student record across TCAS 69–80 and Programmes A, B & C
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#121214] mr-1">Avatar:</span>
            {AVATAR_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setAvatar(em)}
                className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border cursor-pointer ${
                  avatar === em ? 'bg-[#FDF2F4] border-[#7A182B]' : 'bg-[#FAF8F8] border-stone-200'
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">First name *</label>
              <input
                required
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g., Pimchanok"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Family name *</label>
              <input
                required
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="e.g., Wattanapong"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Nickname</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g., Nong Pim"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">School</label>
              <input
                type="text"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="e.g., Triam Udom Suksa School"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">TCAS Cycle</label>
              <select
                value={cycle}
                onChange={(e) => setCycle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                {TCAS_CYCLES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#121214] mb-1">Student ID (Optional)</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Auto-generated if blank"
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          </div>

          <ProgrammeEnrolledSelector
            isAdmin={true}
            canEditPortfolio={true}
            selectedProgrammes={programmesEnrolled}
            onChange={setProgrammesEnrolled}
            programmeADetails={programmeADetails}
            onChangeProgrammeADetails={(next) =>
              setProgrammeADetails((prev) => (typeof next === 'function' ? next(prev) : next))
            }
            programmeCDetails={programmeCDetails}
            onChangeProgrammeCDetails={setProgrammeCDetails}
            programmeBProps={{
              portfolio1,
              onChangePortfolio1: setPortfolio1,
              portfolio2,
              onChangePortfolio2: setPortfolio2,
              portfolio3,
              onChangePortfolio3: setPortfolio3,
              portfolio4,
              onChangePortfolio4: setPortfolio4,
              portfolio5,
              onChangePortfolio5: setPortfolio5,
              portfolio6,
              onChangePortfolio6: setPortfolio6,
              portfolio7,
              onChangePortfolio7: setPortfolio7,
              portfolio8,
              onChangePortfolio8: setPortfolio8,
              portfolio9,
              onChangePortfolio9: setPortfolio9,
              portfolio10,
              onChangePortfolio10: setPortfolio10,
              planC,
              onChangePlanC: setPlanC,
            }}
          />

          <div className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#E5DCDE] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-sm text-[#121214]">
                Initial Applications & Offers Tracking (Optional)
              </span>
              <label className="inline-flex items-center gap-2 font-bold text-[#121214] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAllDone}
                  onChange={(e) => setIsAllDone(e.target.checked)}
                  className="rounded border-stone-300 text-[#7A182B]"
                />
                <span>All Done</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <div className="font-bold text-[#121214] mb-1">Submitted Portfolios</div>
                <MultiSelectTargetDropdown
                  selected={submittedPortfolios}
                  onChange={setSubmittedPortfolios}
                  placeholder="Select submitted faculties..."
                />
              </div>
              <div>
                <div className="font-bold text-[#121214] mb-1">Interview Offers</div>
                <MultiSelectTargetDropdown
                  selected={interviewOffers}
                  onChange={setInterviewOffers}
                  placeholder="Select interview offers..."
                />
              </div>
              <div>
                <div className="font-bold text-[#7A182B] mb-1">Offers Given</div>
                <MultiSelectTargetDropdown
                  selected={offersGiven}
                  onChange={setOffersGiven}
                  placeholder="Select offers given..."
                  accent="burgundy"
                />
              </div>
            </div>
            <div>
              <TargetComboInput
                label="Final Selection (Confirmed Seat)"
                value={finalSelection}
                onChange={setFinalSelection}
                placeholder="Select or type confirmed seat..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFD5D7] font-semibold text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#7A182B] hover:bg-[#5E1120] disabled:opacity-60 text-white font-bold cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
