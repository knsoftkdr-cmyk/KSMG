// Task 71: AI cost management (placeholder).
// No AI feature uses this yet. Limits and prices are test values only.
export const AI_LIMITS = {
  perUserPerDay: 5,
  perUserPerMonth: 50,
  monthlyBudgetRs: 5000,
};

export const AI_COST_RS = {
  text: 1,
  image: 5,
};

const KEY = 'ksmg-ai-usage';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(-500))); } catch { /* ignore */ }
}

export function logAiUse(userId, kind = 'text') {
  const list = load();
  list.push({ userId: userId || 'guest', kind, cost: AI_COST_RS[kind] || 0, at: Date.now() });
  save(list);
}

export function usageFor(userId) {
  const now = Date.now();
  const mine = load().filter(x => x.userId === (userId || 'guest'));
  const today = mine.filter(x => now - x.at < 24 * 3600 * 1000).length;
  const month = mine.filter(x => now - x.at < 30 * 24 * 3600 * 1000).length;
  return { today, month };
}

export function canUseAi(userId) {
  const u = usageFor(userId);
  if (u.today >= AI_LIMITS.perUserPerDay) return { ok: false, reason: 'Daily AI limit reached.' };
  if (u.month >= AI_LIMITS.perUserPerMonth) return { ok: false, reason: 'Monthly AI limit reached.' };
  if (totalCostRs() >= AI_LIMITS.monthlyBudgetRs) return { ok: false, reason: 'AI budget finished for this month.' };
  return { ok: true, reason: '' };
}

export function totalCostRs() {
  const now = Date.now();
  return load().filter(x => now - x.at < 30 * 24 * 3600 * 1000).reduce((a, x) => a + x.cost, 0);
}