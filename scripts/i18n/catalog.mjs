import fs from 'node:fs';import {parse} from 'acorn';import {mapMarkup,normalize} from '../../dist/i18n-core.js';
export function extractCatalog(){
 const keys=new Set([...JSON.parse(fs.readFileSync(new URL('./extra-source.json',import.meta.url))),'Quản lý giải thể thao','Đơn nam','Đơn nữ','Đôi nam','Đôi nữ','Đôi nam nữ','Khác']);
 const add=source=>{
  const collect=part=>{const key=normalize(part);if(/[\p{L}]/u.test(key.replace(/\{\d+\}/g,'')))keys.add(key);return part;};
  if(/<\/?[a-z][^>]*>/i.test(source)||/\b(?:placeholder|aria-label|title)=['"]/.test(source))mapMarkup(source,collect);else collect(source);
 };
 for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.js')&&!f.startsWith('firebase')&&!f.startsWith('i18n'))){
  const ast=parse(fs.readFileSync('dist/'+file,'utf8'),{ecmaVersion:'latest',sourceType:'module'});
  function walk(n){
   if(n.type==='CallExpression'&&['tr','t'].includes(n.callee.name)&&n.arguments[0]?.type==='Literal'&&typeof n.arguments[0].value==='string')add(n.arguments[0].value);
   if(n.type==='TaggedTemplateExpression'&&n.tag.name==='html')add(n.quasi.quasis.map((q,i)=>(i?`{${i-1}}`:'')+q.value.cooked).join(''));
   for(const v of Object.values(n))if(v&&typeof v==='object')Array.isArray(v)?v.forEach(x=>x?.type&&walk(x)):v.type&&walk(v);
  }walk(ast);
 }
 return [...keys].sort();
}
if(process.argv[1]?.endsWith('/catalog.mjs')){const keys=extractCatalog();fs.mkdirSync('work/i18n',{recursive:true});fs.writeFileSync('work/i18n/source.json',JSON.stringify(keys,null,2));console.log(`${keys.length} source messages extracted.`);}
