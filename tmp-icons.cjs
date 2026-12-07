const fs=require('fs');
const t=fs.readFileSync('src/data/iconPaths.js','utf8');
const keys=[...t.matchAll(/^\s{2}'?([a-zA-Z0-9_-]+)'?:/gm)].map(m=>m[1]);
console.log(keys.join(' '));
