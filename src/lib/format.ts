const dateFmt = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** 2026/12/13 形式 */
export const formatDate = (d: Date): string => dateFmt.format(d);

/** 2026年12月13日 形式 */
export const formatDateLong = (d: Date): string =>
  new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'long', day: 'numeric' }).format(d);

/** <time datetime> / JSON-LD 用（日本時間のISO 8601） */
export const isoDate = (d: Date): string => {
  const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().replace('Z', '+09:00').replace(/\.\d{3}/, '');
};
