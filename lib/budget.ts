export type Spend = { amount: number; date: string }; // date: "YYYY-MM-DD"

export const todayStr = () => new Date().toLocaleDateString("sv-SE"); // 로컬 기준 YYYY-MM-DD

// 오늘부터 용돈날 전날까지 남은 날 수 (오늘 포함, 최소 1일)
export function daysLeft(today: string, payday: string) {
  const diff = (Date.parse(payday) - Date.parse(today)) / 86_400_000;
  return Math.max(1, Math.round(diff));
}

// 오늘 아침 기준 하루치를 정하고, 오늘 쓴 만큼 뺀다 → 하루 동안 숫자가 흔들리지 않음
export function todayLeft(allowance: number, payday: string, spends: Spend[], today: string) {
  const before = spends.filter((s) => s.date < today).reduce((a, s) => a + s.amount, 0);
  const spentToday = spends.filter((s) => s.date === today).reduce((a, s) => a + s.amount, 0);
  const perDay = Math.floor((allowance - before) / daysLeft(today, payday));
  return { perDay, spentToday, left: perDay - spentToday };
}
