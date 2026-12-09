import React from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { StudentRecord } from '../../types';
import { formatDateDisplay, getDaysRemainingInBin } from '../../utils/dates';
import { getStudentFullName } from '../../utils/progress';

interface DeletedBinViewProps {
  binStudents: StudentRecord[];
  onRestore: (id: string) => void;
  onDeleteNow: (id: string) => void;
  onEmptyBin: () => void;
}

export function DeletedBinView({
  binStudents,
  onRestore,
  onDeleteNow,
  onEmptyBin,
}: DeletedBinViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">
            Deleted Profiles Bin (30-Day Retention)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Deleted profiles remain in the bin for 30 days before permanent removal, or you can restore or delete them straightaway.
          </p>
        </div>

        {binStudents.length > 0 && (
          <button
            type="button"
            onClick={onEmptyBin}
            className="px-4 py-2 rounded-full bg-[#7A182B] hover:bg-[#5E1120] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete All Straightaway</span>
          </button>
        )}
      </div>

      {binStudents.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-12 text-center space-y-2 text-xs">
          <div className="font-extrabold text-sm text-[#121214]">Bin is Empty</div>
          <p className="text-stone-500">
            Profiles deleted from Students Overview or a Student Profile appear here for 30 days.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {binStudents.map((s) => {
            const daysLeft = getDaysRemainingInBin(s.deletedAt);
            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{s.avatar}</span>
                    <div>
                      <div className="font-extrabold text-base text-[#121214]">
                        {s.nickname} ({getStudentFullName(s)})
                      </div>
                      <div className="text-stone-500">
                        {s.cycle} · {s.school} · ID {s.id}
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        Deleted on {formatDateDisplay(s.deletedAt)}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FDF2F4] text-[#7A182B] font-bold text-[11px] shrink-0">
                    {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
                  </span>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => onRestore(s.id)}
                    className="px-3.5 py-1.5 rounded-xl border border-[#DFD5D7] hover:bg-[#FAF8F8] text-[#121214] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#7A182B]" />
                    <span>Restore Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNow(s.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Straightaway</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
