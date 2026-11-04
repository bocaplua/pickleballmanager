import catalogs from './locales/catalogs.js';
import {t} from './i18n.js';
export const CATEGORY_NAMES=['Đơn nam','Đơn nữ','Đôi nam','Đôi nữ','Đôi nam nữ'];
const aliases=new Map();
for(const name of CATEGORY_NAMES){aliases.set(name,name);for(const catalog of Object.values(catalogs)){if(catalog[name])aliases.set(catalog[name],name);}}
// Older builds saved preset labels in the language active at creation time.
export function categoryPreset(category){
 if(Object.hasOwn(category,'namePreset'))return CATEGORY_NAMES.includes(category.namePreset)?category.namePreset:null;
 return aliases.get(category.name)||null;
}
export function categoryLabel(category){const preset=categoryPreset(category);return preset?t(preset):category.name;}
