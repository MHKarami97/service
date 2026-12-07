const fs=require('fs');
const cat=fs.readFileSync('src/data/defaultServiceCatalog.js','utf8');
const ids=[...cat.matchAll(/\{ id: '([^']+)', title: '([^']+)' \}/g)].map(m=>m[1]);
for(const f of ['car.js','carPart2.js','carPart3.js','motorcycle.js','bicycle.js','bicyclePart2.js']){
  const t=fs.readFileSync('src/data/guides/'+f,'utf8');
  const keys=[...t.matchAll(/^  '([a-z0-9-]+)': \{/gm)].map(m=>m[1]);
  const missing=keys.filter(k=>!ids.includes(k));
  console.log(f,'keys',keys.length,'missingInCatalog',JSON.stringify(missing));
}
console.log('catalog ids',ids.length);
