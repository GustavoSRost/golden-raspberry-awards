import type { RequestStatus } from '../../store/dashboardSlice';

export function tableMessage(status: RequestStatus, error: string | null, emptyText = 'No data found') {
  if (status === 'loading') return 'Loading...';
  if (status === 'failed') return `Could not load data: ${error}`;
  return emptyText;
}

export function parseYear(value: string): number | null {
  return /^\d{4}$/.test(value.trim()) ? Number(value) : null;
}
