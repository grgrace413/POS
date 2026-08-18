import React from 'react';
import { Calendar, Filter } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DateRangeFilter } from '../types';
import { getPresetDateRange } from '../lib/utils';

export const DateRangePicker: React.FC = () => {
  const { dateRange, setDateRange } = useStore();

  const handlePresetChange = (preset: DateRangeFilter['preset']) => {
    if (preset === 'personalizado') {
      setDateRange(prev => ({ ...prev, preset: 'personalizado' }));
    } else {
      const dates = getPresetDateRange(preset);
      setDateRange({
        preset,
        startDate: dates.startDate,
        endDate: dates.endDate
      });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700/80 text-xs shadow-xs max-w-full">
      <div className="flex items-center gap-1.5 text-slate-400 font-medium px-1 sm:px-2 shrink-0">
        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden sm:inline text-slate-400 font-bold uppercase text-[10px]">Rango:</span>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none max-w-full">
        {(
          [
            { id: 'hoy', label: 'Hoy' },
            { id: '7dias', label: '7 Días' },
            { id: 'este_mes', label: 'Este Mes' },
            { id: 'mes_anterior', label: 'Mes Anterior' },
            { id: 'este_año', label: 'Año' },
            { id: 'personalizado', label: 'Filtro' }
          ] as const
        ).map(item => (
          <button
            key={item.id}
            onClick={() => handlePresetChange(item.id)}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              dateRange.preset === item.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-xs'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {dateRange.preset === 'personalizado' && (
        <div className="flex items-center gap-2 ml-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700 w-full sm:w-auto">
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-400">Desde:</span>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={e =>
                setDateRange(prev => ({ ...prev, startDate: e.target.value }))
              }
              className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-400">Hasta:</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={e =>
                setDateRange(prev => ({ ...prev, endDate: e.target.value }))
              }
              className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
