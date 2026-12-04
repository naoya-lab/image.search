'use strict';

const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const hash=data=>createHash('sha256').update(data).digest('hex');
const assetNames=fs.readdirSync(root).filter(name=>
  /\.(html|js|css|webmanifest)$/.test(name)&&!['app-worker.js','app-release.js'].includes(name)
).sort();
const assets=Object.fromEntries(assetNames.map(name=>[name,hash(fs.readFileSync(path.join(root,name)))]));
const worker=hash(fs.readFileSync(path.join(root,'app-worker.js')));
const version='2.0.0-'+hash(JSON.stringify({assets,worker})).slice(0,8);
const release="'use strict';\nconst mriRelease = "+JSON.stringify({version,assets},null,2)+';\n';
const target=path.join(root,'app-release.js');
if(process.argv.includes('--check')){
  if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==release){
    throw Error('MRI release is stale. Run node mri/tests/build-release.cjs.');
  }
}else fs.writeFileSync(target,release);
console.log('MRI Assist '+version);
