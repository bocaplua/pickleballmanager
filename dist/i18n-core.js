// Translate only source-owned text. Interpolated values are inserted afterwards,
// so a tournament/athlete name can never be mistaken for an interface label.
export const LANGUAGES=[['vi','Tiếng Việt','🇻🇳'],['en','English','🇺🇸'],['en-IN','English (India)','🇮🇳'],['zh-Hans','中文（简体）','🇨🇳'],['zh-Hant','繁體中文','🇹🇼'],['ja','日本語','🇯🇵'],['ko','한국어','🇰🇷'],['th','ไทย','🇹🇭'],['hi','हिन्दी','🇮🇳'],['es','Español','🇪🇸'],['es-MX','Español (México)','🇲🇽'],['fr','Français','🇫🇷'],['de','Deutsch','🇩🇪'],['pt','Português','🇵🇹'],['pt-BR','Português (Brasil)','🇧🇷'],['it','Italiano','🇮🇹'],['ru','Русский','🇷🇺'],['ar','العربية','🇸🇦'],['id','Bahasa Indonesia','🇮🇩'],['ms','Bahasa Melayu','🇲🇾'],['tr','Türkçe','🇹🇷'],['nl','Nederlands','🇳🇱'],['sv','Svenska','🇸🇪'],['pl','Polski','🇵🇱'],['uk','Українська','🇺🇦']];
export const LANGUAGE_KEY='tourney-language';
export function matchLanguage(value){
 if(typeof value!=='string'||!/^\w+(?:-\w+)*$/.test(value))return null;
 const exact=LANGUAGES.find(([id])=>id.toLowerCase()===value.toLowerCase());if(exact)return exact[0];
 const [base,...regions]=value.toLowerCase().split('-');
 if(base==='zh')return regions.some(r=>['hant','tw','hk','mo'].includes(r))?'zh-Hant':'zh-Hans';
 if(base==='en'&&regions.includes('in'))return 'en-IN';
 if(base==='es'&&regions.includes('mx'))return 'es-MX';
 if(base==='pt'&&regions.includes('br'))return 'pt-BR';
 return LANGUAGES.find(([id])=>id===base)?.[0]||null;
}
export function chooseLanguage(saved,devices=[]){return matchLanguage(saved)||devices.map(matchLanguage).find(Boolean)||'en';}
export const normalize=s=>s.trim().replace(/\s+/g,' ');
const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
export function translateText(source,catalog,escape=false){
 const key=normalize(source);if(!key||!/[\p{L}]/u.test(key.replace(/\{\d+\}/g,'')))return source;
 const translated=catalog[key];if(!translated)return source;
 return source.slice(0,source.indexOf(source.trimStart()))+(escape?escapeText(translated):translated)+source.slice(source.trimEnd().length);
}
// Shared with the catalog extractor: attributes that contain source text only.
export function mapMarkup(source,map){
 const attrs=part=>part.replace(/\b(placeholder|aria-label|title)=(['"])(.*?)\2/g,(_,name,q,text)=>`${name}=${q}${map(text,true)}${q}`);
 if(!source.includes('<')&&/\b(?:placeholder|aria-label|title)=['"]/.test(source))return attrs(source);
 return source.split(/(<[^>]*>)/g).map((part,i)=>i%2?attrs(part):map(part,true)).join('');
}
export function createTranslator(catalog={}){
 const t=source=>{source=String(source??'');return /<\/?[a-z][^>]*>/i.test(source)||/\b(?:placeholder|aria-label|title)=['"]/.test(source)?mapMarkup(source,(part,escaped)=>translateText(part,catalog,escaped)):translateText(source,catalog);};
 const html=(strings,...values)=>{
  const source=strings.reduce((out,part,i)=>out+(i?`{${i-1}}`:'')+part,'');
  return t(source).replace(/\{(\d+)\}/g,(all,index)=>index<values.length?String(values[index]??''):all);
 };
 return {t,html};
}
