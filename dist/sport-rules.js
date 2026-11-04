import {t as tr,html} from './i18n.js';
// Presets are copied into a tournament/category, never referenced by mutable state.
export const BEST_OF = [1, 3, 5, 7, 9];
const ranking = { win: 1, draw: 0, loss: 0 };
const setRules = { scoring:'sets', targetPoints:6, winBy:2, cap:null, bestOf:3, teamSize:2, allowDraw:false, setGames:6, tieBreakPoints:7, decidingSet:'standard', deuce:'advantage', ranking };
export const isSetScoring = rules => rules?.scoring === 'sets';
export const bestOfOptions = rules => isSetScoring(rules) ? [1,3,5] : BEST_OF;
export const DEUCE_LABELS = { get advantage(){return tr('Lợi điểm (Advantage)')}, get 'no-ad'(){return tr('Điểm quyết định (No-Ad / Golden Point)')}, star:'Star Point' };
export const isMatchTieBreak = (rules,index,bestOf) => isSetScoring(rules) && rules.decidingSet === 'match-tiebreak' && bestOf > 1 && index === bestOf-1;
export const SPORTS = {
  pickleball: { name: 'Pickleball', get note(){return tr('Giải phong trào · giữ luật 11 / cách 2 / trần 15 của ứng dụng')}, rules: { targetPoints: 11, winBy: 2, cap: 15, bestOf: 1, teamSize: 2, allowDraw: false, ranking } },
  badminton: { get name(){return tr('Cầu lông')}, get note(){return tr('Mẫu 21 điểm · cách 2 · trần 30 · thắng 2/3 ván')}, rules: { targetPoints: 21, winBy: 2, cap: 30, bestOf: 3, teamSize: 2, allowDraw: false, ranking } },
  tennis: { name:'Tennis', get note(){return tr('Set 6 game · tie-break ở 6–6 · mặc định thắng 2/3 set')}, rules:{...setRules,teamSize:1} },
  padel: { name:'Padel', get note(){return tr('Đánh đôi · set 6 game · tie-break ở 6–6 · tùy chọn Advantage, Golden Point hoặc Star Point')}, rules:{...setRules,deuce:'star'} },
  tabletennis: { get name(){return tr('Bóng bàn')}, get note(){return tr('11 điểm · cách 2 · không trần · mẫu thắng 3/5 ván')}, rules: { targetPoints: 11, winBy: 2, cap: null, bestOf: 5, teamSize: 1, allowDraw: false, ranking } }
};
export const preset = (sport = 'pickleball') => {
  if (!Object.hasOwn(SPORTS, sport)) throw Error(tr('Môn thể thao không hợp lệ.'));
  return structuredClone(SPORTS[sport].rules);
};
export function validateRules(r) {
  const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  if (!r || !int(r.targetPoints, 1, 1000) || !int(r.winBy, 1, r.targetPoints) ||
      !(r.cap === null || int(r.cap, r.targetPoints, 1000000)) || !BEST_OF.includes(r.bestOf) ||
      !int(r.teamSize, 1, 20) || typeof r.allowDraw !== 'boolean') throw Error(tr('Luật môn không hợp lệ: kiểm tra điểm thắng, cách biệt, trần, số ván và số VĐV.'));
  if (r.scoring !== undefined && !['points','sets'].includes(r.scoring)) throw Error(tr('Cách tính điểm không hợp lệ.'));
  if (isSetScoring(r) && (![4,6].includes(r.setGames) || ![7,10].includes(r.tieBreakPoints) ||
      !['standard','match-tiebreak'].includes(r.decidingSet) || !Object.hasOwn(DEUCE_LABELS,r.deuce) ||
      !bestOfOptions(r).includes(r.bestOf) || ![1,2].includes(r.teamSize) || r.allowDraw ||
      r.targetPoints!==r.setGames || r.winBy!==2 || r.cap!==null)) throw Error(tr('Luật set không hợp lệ: set 4/6 game, tie-break 7/10 điểm, không hòa và 1–2 VĐV mỗi bên.'));
  const p = r.ranking;
  if (!p || ![p.win, p.draw, p.loss].every(n => Number.isFinite(n) && n >= 0 && n <= 1000) ||
      p.win <= p.loss || p.win < p.draw || p.draw < p.loss) throw Error(tr('Điểm xếp hạng phải thỏa mãn: thắng ≥ hòa ≥ thua, và thắng > thua.'));
  return r;
}
export function rulesFor(category) {
  return category.rules || { ...preset(), bestOf: category.bestOf ?? 1, teamSize: category.type === 'single' ? 1 : 2 };
}
export const typeFor = size => size === 1 ? 'single' : size === 2 ? 'double' : 'team';
export const gamesLabel = (n,rules) => isSetScoring(rules) ? n===1?tr('Một set'):html`Thắng ${Math.floor(n/2)+1}/${n} set` : n === 1 ? tr('Một ván') : `Best-of-${n}`;
export const ruleSummary = r => isSetScoring(r) ? html`Set ${r.setGames} game, cách 2; tie-break ${r.tieBreakPoints} điểm khi ${r.setGames}–${r.setGames}; ${DEUCE_LABELS[r.deuce]}${r.decidingSet==='match-tiebreak'?tr('; set quyết định thay bằng match tie-break 10 điểm, cách 2'):''}` : html`Thắng ở ${r.targetPoints}, cách biệt ${r.winBy}, ${r.cap === null ? tr('không giới hạn trần') : html`trần ${r.cap}`} điểm`;
