// The signed-out view should work without running the dashboard or the history modules.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('index.html','utf8');
const startup=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes("loader('appAssets')"))?.[1];
assert.ok(startup);
const templates=[...html.matchAll(/<template id="([^"]+)">([\s\S]*?)<\/template>/g)];
const initial=html.replace(/<template[\s\S]*?<\/template>/g,'');
assert.doesNotMatch(initial,/<script src="(?:partner|logic|srm-workflow|trend)\.js/);
for(const resume of [false,true]){
 const elements={},requests=[];
 for(const [,id,source] of templates){
  const scripts=[...source.matchAll(/src="(.*?)\?/g)].map(m=>({src:m[1],dataset:{}}));
  elements[id]={content:{querySelectorAll:()=>scripts}};
 }
 let clicks=0,interrupted=!resume;
 const get=id=>elements[id]??={addEventListener(){},click(){this.onclick();}};
 const document={getElementById:get,createElement:tag=>({tag,remove(){}}),addEventListener(){},
  head:{append(script){
   if(script.tag!=='script')return;
   requests.push(script.src);
   if(interrupted&&script.src==='trend.js'){interrupted=false;script.onerror();return;}
   if(script.src==='partner.js')get('loginBtn').onclick=()=>clicks++;
   script.onload();
  }}};
 vm.runInNewContext(startup,{document,window:{},sessionStorage:{getItem:()=>resume?'fixture':null}});
 const btn=get('loginBtn');
 if(!resume){
  assert.deepEqual(requests,[]);
  await btn.onclick();
  assert.deepEqual(requests,[]);
  get('loginPartner').value='fixture';get('loginPassword').value='fixture';
  await btn.onclick();
  assert.match(get('loginError').textContent,/다시/);
  assert.equal(clicks,0);
  assert.equal(btn.disabled,false);
  await btn.onclick();
  assert.equal(clicks,1);
 }
 await new Promise(r=>setImmediate(r));
 assert.equal(requests.filter(src=>src==='trend.js').length,resume?1:2);
 assert.deepEqual([...new Set(requests)],['logic.js','data/monthly-action-history.js','trend.js','partner.js']);
 await Promise.all([startupSRM(),startupSRM()]);
 function startupSRM(){return document.getElementById('srmRetry').onclick();}
 assert.deepEqual(requests.filter(src=>src.startsWith('srm-')),['srm-metrics.js','srm-workflow.js']);
}
console.log('PASS login asset deferral, ordered loading, retry, session startup and concurrent workflow requests');
