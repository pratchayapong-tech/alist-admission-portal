import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import {
  DEFAULT_ADMISSION_OUTCOMES,
  PROGRAMME_A_AWARD_CATEGORIES,
  TCAS_CYCLES,
} from '../../lib/constants';
import { CohortResultEntry, StudentRecord } from '../../types';
import { normaliseProgrammeAProjects } from '../../utils/progress';

interface CohortResultsViewProps {
  isAdmin: boolean;
  selectedCohort: string;
  setSelectedCohort: (c: string) => void;
  onUpdateStudent: (id: string, patch: Partial<StudentRecord>) => Promise<void> | void;
  onOpenStudent: (id: string) => void;
  triggerToast: (msg: string) => void;
}

export function CohortResultsView({
  isAdmin,
  selectedCohort,
  setSelectedCohort,
  onUpdateStudent,
  onOpenStudent,
  triggerToast,
}: CohortResultsViewProps) {
  const [entries, setEntries] = useState<CohortResultEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .getCohortResults(selectedCohort)
      .then((res) => {
        if (active) setEntries(res.entries || []);
      })
      .catch((err) => {
        if (active) setError((err as Error).message || 'Could not load cohort results.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCohort]);

  const offeredEntries = useMemo(
    () =>
      entries.filter((s) => {
        const out = s.admissionOutcomes || DEFAULT_ADMISSION_OUTCOMES;
        return (
          (out.offersGiven || []).length > 0 ||
          Boolean((out.finalSelection || '').trim()) ||
          s.admissionStage === 'accepted' ||
          s.admissionStage === 'confirmed'
        );
      }),
    [entries]
  );

  const offerSuccessMetrics = useMemo(() => {
    const baseList = offeredEntries.length > 0 ? offeredEntries : entries;
    const count = baseList.length;
    if (count === 0) {
      return { count: 0, avgPortfolios: '0.0', avgInterviews: '0.0', avgOffers: '0.0' };
    }

    const totalPortfolios = baseList.reduce(
      (sum, s) => sum + (s.admissionOutcomes?.submittedPortfolios || []).length,
      0
    );
    const totalInterviews = baseList.reduce(
      (sum, s) => sum + (s.admissionOutcomes?.interviewOffers || []).length,
      0
    );
    const totalOffers = baseList.reduce((sum, s) => {
      const out = s.admissionOutcomes || DEFAULT_ADMISSION_OUTCOMES;
      const givenCount = (out.offersGiven || []).length;
      return sum + (givenCount > 0 ? givenCount : (out.finalSelection || '').trim() ? 1 : 0);
    }, 0);

    return {
      count,
      avgPortfolios: (totalPortfolios / count).toFixed(1),
      avgInterviews: (totalInterviews / count).toFixed(1),
      avgOffers: (totalOffers / count).toFixed(1),
    };
  }, [offeredEntries, entries]);

  const programmeAAwardStats = useMemo(() => {
    const progAEntries = entries.filter((s) =>
      (s.programmesEnrolled || []).includes('Programme A')
    );
    const categoryCounts: Record<string, number> = {};
    PROGRAMME_A_AWARD_CATEGORIES.forEach((cat) => {
      categoryCounts[cat] = 0;
    });

    let totalAwards = 0;
    progAEntries.forEach((entry) => {
      if (Array.isArray(entry.programmeAAwards)) {
        entry.programmeAAwards.forEach((ach) => {
          totalAwards += 1;
          const cat = ach.awardCategory || 'Finalist / Shortlisted';
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });
      } else {
        const projects = normaliseProgrammeAProjects(entry.programmeADetails);
        projects.forEach((proj) => {
          (proj.achievements || []).forEach((ach) => {
            totalAwards += 1;
            const cat = ach.awardCategory || 'Finalist / Shortlisted';
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
          });
        });
      }
    });

    const avgAwardsPerStudent =
      progAEntries.length > 0 ? (totalAwards / progAEntries.length).toFixed(1) : '0.0';
    const maxCount = Math.max(1, ...Object.values(categoryCounts));

    return {
      studentCount: progAEntries.length,
      totalAwards,
      avgAwardsPerStudent,
      categoryCounts,
      maxCount,
    };
  }, [entries]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">
            {isAdmin ? 'Cohort Results & Success Analytics' : 'Anonymous Cohort Results'}
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {isAdmin
              ? 'Admissions outcomes, average applications/offers per student, and Programme A award distribution across TCAS 69–80'
              : 'Server-anonymised admissions outcomes across your TCAS cohort'}
          </p>
        </div>

        <select
          value={selectedCohort}
          onChange={(e) => setSelectedCohort(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white text-xs font-bold text-[#121214]"
        >
          {TCAS_CYCLES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FDF2F4] border border-[#F3C6CF] text-xs font-semibold text-[#7A182B]">
          {error}
        </div>
      )}

      {/* Averages */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <div className="text-3xl font-extrabold text-[#121214]">
            {offerSuccessMetrics.avgPortfolios}
          </div>
          <div className="text-xs font-semibold text-stone-500 mt-1">
            Avg. Portfolios Submitted / Student ({offerSuccessMetrics.count} students)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <div className="text-3xl font-extrabold text-[#7A182B]">
            {offerSuccessMetrics.avgInterviews}
          </div>
          <div className="text-xs font-semibold text-stone-500 mt-1">
            Avg. Interview Offers / Student
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <div className="text-3xl font-extrabold text-emerald-700">
            {offerSuccessMetrics.avgOffers}
          </div>
          <div className="text-xs font-semibold text-stone-500 mt-1">
            Avg. Offers Given / Student
          </div>
        </div>
      </div>

      {/* Programme A Awards Breakdown */}
      <div className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-base text-[#121214]">
              Programme A: Awards & Recognition Breakdown · {selectedCohort}
            </h3>
            <p className="text-xs text-stone-500">
              {programmeAAwardStats.studentCount} Programme A students · {programmeAAwardStats.totalAwards} total awards
            </p>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-[#FDF2F4] border border-[#F3C6CF] text-xs font-extrabold text-[#7A182B]">
            Avg. Awards / Student: {programmeAAwardStats.avgAwardsPerStudent}
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          {PROGRAMME_A_AWARD_CATEGORIES.map((cat) => {
            const count = programmeAAwardStats.categoryCounts[cat] || 0;
            const widthPct = Math.round((count / programmeAAwardStats.maxCount) * 100);
            return (
              <div key={cat} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-5 font-semibold text-stone-700 truncate">{cat}</div>
                <div className="sm:col-span-6 h-3 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#7A182B] rounded-full transition-all"
                    style={{ width: `${count > 0 ? Math.max(8, widthPct) : 0}%` }}
                  />
                </div>
                <div className="sm:col-span-1 font-extrabold text-[#121214] text-right">{count}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Outcomes Table */}
      <div className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="font-extrabold text-base text-[#121214]">
            {isAdmin
              ? `Student Admission Outcomes · ${selectedCohort} (${entries.length} students)`
              : `Anonymous Cohort Outcomes · ${selectedCohort} (${entries.length} peers)`}
          </h3>
          {!isAdmin && (
            <span className="px-3 py-1 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] text-[11px] font-bold text-stone-600">
              Identities Stripped on Server for Privacy
            </span>
          )}
        </div>

        {loading ? (
          <div className="text-xs text-stone-400 py-8 text-center">Loading cohort results...</div>
        ) : entries.length === 0 ? (
          <div className="text-xs text-stone-400 py-8 text-center">No students in {selectedCohort}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2.5 px-3">{isAdmin ? 'Student' : 'Anonymous Peer'}</th>
                  <th className="py-2.5 px-3">Submitted Portfolios</th>
                  <th className="py-2.5 px-3">Interview Offers</th>
                  <th className="py-2.5 px-3">Offers Given</th>
                  <th className="py-2.5 px-3">Final Selection</th>
                  {isAdmin && <th className="py-2.5 px-3">Status</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {entries.map((entry, idx) => {
                  const out = entry.admissionOutcomes || DEFAULT_ADMISSION_OUTCOMES;
                  const fullName = `${entry.firstName || ''} ${entry.familyName || ''}`.trim();
                  return (
                    <tr key={entry.id || entry.anonymousId || idx} className="hover:bg-[#FAF8F8]">
                      <td
                        onClick={() => isAdmin && entry.id && onOpenStudent(entry.id)}
                        className={`py-3 px-3 font-bold text-[#121214] ${
                          isAdmin ? 'cursor-pointer hover:text-[#7A182B]' : ''
                        }`}
                      >
                        {isAdmin
                          ? `${entry.avatar || ''} ${entry.nickname || ''} (${fullName})`
                          : `${entry.anonymousLabel || `Candidate #${idx + 1}`} (${entry.cycle})`}
                      </td>
                      <td className="py-3 px-3 text-stone-700">
                        {(out.submittedPortfolios || []).join(', ') || '—'}
                      </td>
                      <td className="py-3 px-3 text-stone-700">
                        {(out.interviewOffers || []).join(', ') || '—'}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#7A182B]">
                        {(out.offersGiven || []).join(', ') || '—'}
                      </td>
                      <td className="py-3 px-3 font-extrabold text-[#121214]">
                        {out.finalSelection || '—'}
                      </td>
                      {isAdmin && entry.id && (
                        <td className="py-3 px-3">
                          {out.isAllDone ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[#121214] text-white font-bold text-[11px]">
                              ✓ All Done
                            </span>
                          ) : (
                            <select
                              value={entry.admissionStage || 'none'}
                              onChange={async (e) => {
                                const nextStage = e.target.value as StudentRecord['admissionStage'];
                                await onUpdateStudent(entry.id!, { admissionStage: nextStage });
                                setEntries((prev) =>
                                  prev.map((item) =>
                                    item.id === entry.id ? { ...item, admissionStage: nextStage } : item
                                  )
                                );
                                triggerToast('Admission stage updated');
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#DFD5D7] bg-white font-semibold text-xs"
                            >
                              <option value="none">Not Applied Yet</option>
                              <option value="applied">Submitted Portfolio</option>
                              <option value="interviewed">Interview Offer</option>
                              <option value="accepted">Offer Given</option>
                              <option value="confirmed">Confirmed Seat</option>
                            </select>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
