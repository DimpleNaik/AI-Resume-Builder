// theme/colors.js
export const getThemeColors = (isDark) => ({
  background: isDark ? '#0f172a' : '#f9fafb',
  card: isDark ? '#1e293b' : '#ffffff',
  text: isDark ? '#f9fafb' : '#111827',
  subtext: isDark ? '#9ca3af' : '#6b7280',
  accent: isDark ? '#818cf8' : '#4f46e5',
  border: isDark ? '#374151' : '#e5e7eb',
  gradient: isDark ? ['#1e293b', '#0f172a'] : ['#4f46e5', '#6366f1'],
});
