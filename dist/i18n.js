import catalogs from './locales/catalogs.js';
import {LANGUAGES,LANGUAGE_KEY,chooseLanguage,createTranslator} from './i18n-core.js';
export {LANGUAGES} from './i18n-core.js';
let saved;try{saved=globalThis.localStorage?.getItem(LANGUAGE_KEY);}catch{}
export const language=chooseLanguage(saved,globalThis.document?(globalThis.navigator?.languages||[]):['vi']);
const base={'en-IN':'en','es-MX':'es','pt-BR':'pt'}[language]||language;
export const {t,html}=createTranslator(catalogs[base]);
if(globalThis.document){document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';document.title=`Tourney · ${t('Quản lý giải thể thao')}`;}
export function setLanguage(value){if(!LANGUAGES.some(([id])=>id===value))return false;try{localStorage.setItem(LANGUAGE_KEY,value);return true;}catch{return false;}}
