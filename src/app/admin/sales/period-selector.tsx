'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar } from 'lucide-react';
import { useState } from 'react';

type Period = 'today' | 'week' | 'month' | 'year' | 'custom';

export function PeriodSelector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPeriod = (searchParams.get('period') as Period) || 'month';
  const [showCustom, setShowCustom] = useState(currentPeriod === 'custom');
  const [fromDate, setFromDate] = useState(searchParams.get('from') || '');
  const [toDate, setToDate] = useState(searchParams.get('to') || '');

  const handlePeriodChange = (period: Period) => {
    const params = new URLSearchParams(searchParams);
    params.set('period', period);
    
    if (period !== 'custom') {
      params.delete('from');
      params.delete('to');
      setShowCustom(false);
      router.push(`/admin/sales?${params.toString()}`);
    } else {
      setShowCustom(true);
    }
  };

  const handleCustomApply = () => {
    if (fromDate && toDate) {
      const params = new URLSearchParams(searchParams);
      params.set('period', 'custom');
      params.set('from', fromDate);
      params.set('to', toDate);
      router.push(`/admin/sales?${params.toString()}`);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-2">
        <button
          onClick={() => handlePeriodChange('today')}
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${
            currentPeriod === 'today'
              ? 'bg-navy-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Today
        </button>
        <button
          onClick={() => handlePeriodChange('week')}
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${
            currentPeriod === 'week'
              ? 'bg-navy-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          This Week
        </button>
        <button
          onClick={() => handlePeriodChange('month')}
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${
            currentPeriod === 'month'
              ? 'bg-navy-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          This Month
        </button>
        <button
          onClick={() => handlePeriodChange('year')}
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${
            currentPeriod === 'year'
              ? 'bg-navy-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          This Year
        </button>
        <button
          onClick={() => handlePeriodChange('custom')}
          className={`flex items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition ${
            currentPeriod === 'custom'
              ? 'bg-navy-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Calendar className="size-4" />
          Custom
        </button>
      </div>

      {showCustom && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded-sm border border-gray-300 px-3 py-2 text-sm"
          />
          <span className="text-sm text-gray-500">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded-sm border border-gray-300 px-3 py-2 text-sm"
          />
          <button
            onClick={handleCustomApply}
            disabled={!fromDate || !toDate}
            className="rounded-sm bg-navy-600 px-4 py-2 text-sm font-medium text-white hover:bg-navy-700 disabled:opacity-50"
          >
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
