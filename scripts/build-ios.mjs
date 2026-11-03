import {execFileSync} from 'node:child_process';
import fs from 'node:fs';import {createHash} from 'node:crypto';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const run=(program,args)=>execFileSync(program,args,{cwd:root,stdio:'inherit'});
const mode=process.argv[2]||'simulator';
if(!['simulator','archive','archive-unsigned','export'].includes(mode))throw Error('Use simulator, archive or export.');
if(mode!=='export'){
 run(process.execPath,['scripts/i18n/build.mjs']);run(process.execPath,['scripts/prepare-ios.mjs']);run(path.join(root,'node_modules/.bin/cap'),['sync','ios']);
}
const project=['-project','ios/App/App.xcodeproj','-scheme','App'];
if(mode==='simulator')run('xcodebuild',[...project,'-configuration','Debug','-destination','generic/platform=iOS Simulator','-derivedDataPath','work/ios-derived','build','CODE_SIGNING_ALLOWED=NO','ARCHS=arm64','ONLY_ACTIVE_ARCH=YES','COMPILER_INDEX_STORE_ENABLE=NO']);
else if(mode==='archive-unsigned')run('xcodebuild',[...project,'-configuration','Release','-destination','generic/platform=iOS','-derivedDataPath','work/ios-derived','-archivePath','releases/Tourney-1.0.0-unsigned.xcarchive','archive','CODE_SIGNING_ALLOWED=NO','COMPILER_INDEX_STORE_ENABLE=NO']);
else if(mode==='archive')run('xcodebuild',[...project,'-configuration','Release','-destination','generic/platform=iOS','-derivedDataPath','work/ios-derived','-archivePath','releases/Tourney-1.0.0.xcarchive','archive','COMPILER_INDEX_STORE_ENABLE=NO']);
else run('xcodebuild',['-exportArchive','-archivePath','releases/Tourney-1.0.0.xcarchive','-exportPath','releases/ios','-exportOptionsPlist','ios/ExportOptions.plist']);

if(mode==='export'){
 const exported=fs.readdirSync(path.join(root,'releases/ios')).find(name=>name.endsWith('.ipa'));
 if(!exported)throw Error('Xcode export did not produce an IPA.');
 const info=JSON.parse(execFileSync('/usr/bin/plutil',['-convert','json','-o','-',path.join(root,'releases/Tourney-1.0.0.xcarchive/Products/Applications/App.app/Info.plist')],{encoding:'utf8'}));
 const filename=`tourney-ios-${info.CFBundleShortVersionString}-${info.CFBundleVersion}.ipa`,target=path.join(root,'releases',filename);
 fs.copyFileSync(path.join(root,'releases/ios',exported),target);
 fs.writeFileSync(target+'.sha256',createHash('sha256').update(fs.readFileSync(target)).digest('hex')+'  '+filename+'\n');
 console.log('IPA: '+target);
}
