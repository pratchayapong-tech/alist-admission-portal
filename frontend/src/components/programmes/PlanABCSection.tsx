import React from 'react';
import { TargetComboInput } from '../common/TargetComboInput';

interface PlanABCSectionProps {
  portfolio1: string;
  onChangePortfolio1: (v: string) => void;
  portfolio2: string;
  onChangePortfolio2: (v: string) => void;
  portfolio3: string;
  onChangePortfolio3: (v: string) => void;
  portfolio4: string;
  onChangePortfolio4: (v: string) => void;
  portfolio5: string;
  onChangePortfolio5: (v: string) => void;
  portfolio6: string;
  onChangePortfolio6: (v: string) => void;
  portfolio7: string;
  onChangePortfolio7: (v: string) => void;
  portfolio8: string;
  onChangePortfolio8: (v: string) => void;
  portfolio9: string;
  onChangePortfolio9: (v: string) => void;
  portfolio10: string;
  onChangePortfolio10: (v: string) => void;
  planC: string;
  onChangePlanC: (v: string) => void;
  disabled?: boolean;
}

export function PlanABCSection({
  portfolio1,
  onChangePortfolio1,
  portfolio2,
  onChangePortfolio2,
  portfolio3,
  onChangePortfolio3,
  portfolio4,
  onChangePortfolio4,
  portfolio5,
  onChangePortfolio5,
  portfolio6,
  onChangePortfolio6,
  portfolio7,
  onChangePortfolio7,
  portfolio8,
  onChangePortfolio8,
  portfolio9,
  onChangePortfolio9,
  portfolio10,
  onChangePortfolio10,
  planC,
  onChangePlanC,
  disabled = false,
}: PlanABCSectionProps) {
  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-2xl border border-emerald-700/35">
        <div className="bg-emerald-700 text-white px-4 py-2 font-extrabold rounded-t-2xl">
          Plan A · Primary Target (5 Portfolios)
        </div>
        <div className="p-3.5 bg-emerald-50/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-b-2xl">
          <TargetComboInput label="Portfolio 1" value={portfolio1} onChange={onChangePortfolio1} disabled={disabled} />
          <TargetComboInput label="Portfolio 2" value={portfolio2} onChange={onChangePortfolio2} disabled={disabled} />
          <TargetComboInput label="Portfolio 3" value={portfolio3} onChange={onChangePortfolio3} disabled={disabled} />
          <TargetComboInput label="Portfolio 4" value={portfolio4} onChange={onChangePortfolio4} disabled={disabled} />
          <TargetComboInput label="Portfolio 5" value={portfolio5} onChange={onChangePortfolio5} disabled={disabled} />
        </div>
      </div>

      <div className="rounded-2xl border border-yellow-500/45">
        <div className="bg-yellow-500 text-stone-950 px-4 py-2 font-extrabold rounded-t-2xl">
          Plan B · Backup Plan (5 Portfolios)
        </div>
        <div className="p-3.5 bg-yellow-50/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-b-2xl">
          <TargetComboInput label="Portfolio 6" value={portfolio6} onChange={onChangePortfolio6} disabled={disabled} />
          <TargetComboInput label="Portfolio 7" value={portfolio7} onChange={onChangePortfolio7} disabled={disabled} />
          <TargetComboInput label="Portfolio 8" value={portfolio8} onChange={onChangePortfolio8} disabled={disabled} />
          <TargetComboInput label="Portfolio 9" value={portfolio9} onChange={onChangePortfolio9} disabled={disabled} />
          <TargetComboInput label="Portfolio 10" value={portfolio10} onChange={onChangePortfolio10} disabled={disabled} />
        </div>
      </div>

      <div className="rounded-2xl border border-red-700/35">
        <div className="bg-red-700 text-white px-4 py-2 font-extrabold rounded-t-2xl">
          Plan C · Alternative Pathway
        </div>
        <div className="p-3.5 bg-red-50/60 rounded-b-2xl">
          <TargetComboInput
            label="Plan C"
            value={planC}
            onChange={onChangePlanC}
            placeholder="Select from list or type custom pathway..."
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
