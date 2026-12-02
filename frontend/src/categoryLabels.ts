export const CATEGORY_LABELS: Record<string, string> = {
  server: '服务器',
  workstation: '办公终端',
  security: '安全巡检',
  network: '网络设备',
};

export function formatCategoryLabel(value: unknown): string {
  if (value === null || value === undefined) return '运维服务';
  const key = String(value);
  return CATEGORY_LABELS[key] ?? key;
}
