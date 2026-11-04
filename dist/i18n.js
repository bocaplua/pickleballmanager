import catalogs from './locales/catalogs.js';
import {LANGUAGES,LANGUAGE_KEY,chooseLanguage,createTranslator} from './i18n-core.js';
export {LANGUAGES} from './i18n-core.js';
let saved;try{saved=globalThis.localStorage?.getItem(LANGUAGE_KEY);}catch{}
export let language=chooseLanguage(saved,globalThis.document?(globalThis.navigator?.languages||[]):['vi']);
let translator;
// Stable functions also keep native callbacks and imported helpers on the current language.
export const t=(...args)=>translator.t(...args);
export const html=(...args)=>translator.html(...args);
function updateLanguage(){
 const base={'en-IN':'en','es-MX':'es','pt-BR':'pt'}[language]||language;
 translator=createTranslator(catalogs[base]);
 if(globalThis.document){document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';document.title=`Tourney · ${t('Quản lý giải thể thao')}`;}
}
updateLanguage();
export function setLanguage(value){
 if(!LANGUAGES.some(([id])=>id===value))return false;
 if(value===language)return true;
 try{globalThis.localStorage.setItem(LANGUAGE_KEY,value);}catch{return false;}
 language=value;updateLanguage();return true;
}
