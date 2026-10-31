// Presets are copied into a tournament/category, never referenced by mutable state.
export const BEST_OF = [1, 3, 5, 7, 9];
const ranking = { win: 1, draw: 0, loss: 0 };
export const SPORTS = {
  pickleball: { name: 'Pickleball', note: 'Giải phong trào · giữ luật 11 / cách 2 / trần 15 của ứng dụng', rules: { targetPoints: 11, winBy: 2, cap: 15, bestOf: 1, teamSize: 2, allowDraw: false, ranking } },
  badminton: { name: 'Cầu lông', note: 'Mẫu 21 điểm · cách 2 · trần 30 · thắng 2/3 ván', rules: { targetPoints: 21, winBy: 2, cap: 30, bestOf: 3, teamSize: 2, allowDraw: false, ranking } },
  tabletennis: { name: 'Bóng bàn', note: '11 điểm · cách 2 · không trần · mẫu thắng 3/5 ván', rules: { targetPoints: 11, winBy: 2, cap: null, bestOf: 5, teamSize: 1, allowDraw: false, ranking } }
};
export const preset = (sport = 'pickleball') => {
  if (!Object.hasOwn(SPORTS, sport)) throw Error('Môn thể thao không hợp lệ.');
  return structuredClone(SPORTS[sport].rules);
};
export function validateRules(r) {
  const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  if (!r || !int(r.targetPoints, 1, 1000) || !int(r.winBy, 1, r.targetPoints) ||
      !(r.cap === null || int(r.cap, r.targetPoints, 1000000)) || !BEST_OF.includes(r.bestOf) ||
      !int(r.teamSize, 1, 20) || typeof r.allowDraw !== 'boolean') throw Error('Luật môn không hợp lệ: kiểm tra điểm thắng, cách biệt, trần, số ván và số VĐV.');
  const p = r.ranking;
  if (!p || ![p.win, p.draw, p.loss].every(n => Number.isFinite(n) && n >= 0 && n <= 1000) ||
      p.win <= p.loss || p.win < p.draw || p.draw < p.loss) throw Error('Điểm xếp hạng phải thỏa mãn: thắng ≥ hòa ≥ thua, và thắng > thua.');
  return r;
}
export function rulesFor(category) {
  return category.rules || { ...preset(), bestOf: category.bestOf ?? 1, teamSize: category.type === 'single' ? 1 : 2 };
}
export const typeFor = size => size === 1 ? 'single' : size === 2 ? 'double' : 'team';
export const gamesLabel = n => n === 1 ? 'Một ván' : `Best-of-${n}`;
export const ruleSummary = r => `Thắng ở ${r.targetPoints}, cách biệt ${r.winBy}, ${r.cap === null ? 'không giới hạn trần' : `trần ${r.cap}`} điểm`;
