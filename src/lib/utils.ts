import { DateRangeFilter } from '../types';

export function formatCurrency(value: number): string {
  if (value === undefined || value === null || isNaN(value)) return '₡0';
  const hasDecimals = value % 1 !== 0;
  const formatted = new Intl.NumberFormat('es-CR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  }).format(value);

  return `₡${formatted}`;
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export function isDateInRange(dateStr: string, range: DateRangeFilter): boolean {
  if (!dateStr) return false;
  if (range.preset === 'todo') return true;

  // Extract date part YYYY-MM-DD
  const itemDate = dateStr.split(' ')[0];

  if (range.preset === 'hoy') {
    const today = new Date().toISOString().split('T')[0];
    return itemDate === today;
  }

  if (range.startDate && itemDate < range.startDate) return false;
  if (range.endDate && itemDate > range.endDate) return false;

  return true;
}

export function getPresetDateRange(preset: DateRangeFilter['preset']): { startDate: string; endDate: string } {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  if (preset === 'hoy') {
    return { startDate: todayStr, endDate: todayStr };
  }

  if (preset === '7dias') {
    const past = new Date();
    past.setDate(today.getDate() - 7);
    return { startDate: past.toISOString().split('T')[0], endDate: todayStr };
  }

  if (preset === 'este_mes') {
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
    return { startDate: firstDay, endDate: todayStr };
  }

  if (preset === 'mes_anterior') {
    const firstDayPrev = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().split('T')[0];
    const lastDayPrev = new Date(today.getFullYear(), today.getMonth(), 0).toISOString().split('T')[0];
    return { startDate: firstDayPrev, endDate: lastDayPrev };
  }

  if (preset === 'este_año') {
    const firstDayYear = new Date(today.getFullYear(), 0, 1).toISOString().split('T')[0];
    return { startDate: firstDayYear, endDate: todayStr };
  }

  return { startDate: '', endDate: '' };
}
