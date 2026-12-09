
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {Blob}=require('node:buffer');
class Elem{
 constructor(){this.children=[];this.value='';this.textContent='';this.hidden=false;this.listeners={};this.classList={add(){},remove(){}}}
 add(x){this.children.push(x);if(!this.value)this.value=x.value}
 append(...x){this.children.push(...x)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 fire(k){if(this['on'+k])this['on'+k]({preventDefault(){}});for(const f of this.listeners[k]??[])f({preventDefault(){}})}
 click(){this.fire('click')}
 focus(){}
 requestSubmit(){this.fire('submit')}
}
function setup(src,defaults={}){
 const elements=new Map();
 const el=k=>{if(!elements.has(k)){const n=new Elem();n.value=defaults[k]??'';elements.set(k,n)}return elements.get(k)};
 let file=null;let downloads=[];
 const URLMock=class extends URL{static createObjectURL(blob){file=blob;return 'blob:fixture'}static revokeObjectURL(){}};
 const ctx=vm.createContext({URL:URLMock,Blob,Intl,Option:class{constructor(text,value){this.text=text;this.value=value}},document:{getElementById:el,createElement(tag){const n=new Elem();if(tag==='a')n.onclick=()=>downloads.push(n.download);return n}},window:{print(){}},navigator:{clipboard:{async writeText(){}}},crypto:{getRandomValues(b){b.fill(1)}},setTimeout(f){f()}});
 vm.runInContext(src,ctx);
 return {ctx,el,downloads,getFile:()=>file};
}

const M=fs.readFileSync(require('node:path').join(__dirname,'../script.js'),'utf8');

test('fixed synthetic experiment reflects threshold disagreement, metrics, and CSV',async()=>{
 const {ctx,el,downloads,getFile}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'all'});
 el('experiment').click();
 assert.equal(el('sample').value,'A-02');
 assert.equal(el('labCount').textContent,'2 of 8 fictional records shown.');
 assert.equal(el('labRows').children.map(x=>x.children[0].textContent).join(','),'A-03,A-04');
 assert.equal(JSON.stringify(ctx.scores(ctx.evaluate(ctx.currentScenario(),60))),JSON.stringify({precision:.75,recall:.75,accuracy:.75}));
 assert.equal(JSON.stringify(ctx.scores(ctx.evaluate(ctx.currentScenario(),80))),JSON.stringify({precision:.5,recall:.25,accuracy:.5}));
 el('exportLab').click();assert.equal(downloads[0],'fictional-threshold-comparison.csv');
 assert.match(await getFile().text(),/A-03,76,Positive,Yes,No\nA-04,62,Positive,Yes,No/);
});
test('empty disagreement disables CSV and metrics handle absent denominators',()=>{
 const {ctx,el,downloads}=setup(M,{threshold:'60',second:'60',scenario:'all',filter:'different'});
 assert.equal(el('exportLab').disabled,true);el('exportLab').click();assert.equal(downloads.length,0);
 assert.equal(JSON.stringify(ctx.scores({tp:0,fp:0,tn:0,fn:0})),JSON.stringify({precision:null,recall:null,accuracy:null}));
});

test('walkthrough applies three distinct comparison states and supports a clean restart',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'all'});
 el('walk-next').click();
 assert.match(el('walk-status').textContent,/Step 1 of 3.*A-06.*2 of 8/);
 assert.equal(el('sample').value,'A-06');
 assert.equal(el('threshold').value,'40');
 el('walk-next').click();
 assert.match(el('walk-status').textContent,/Step 2 of 3.*A-03 and A-04.*2 of 8/);
 assert.equal(el('labRows').children.map(row=>row.children[0].textContent).join(','),'A-03,A-04');
 el('walk-next').click();
 assert.match(el('walk-status').textContent,/Step 3 of 3.*0 of 8/);
 assert.equal(el('exportLab').disabled,true);
 assert.equal(el('walk-next').textContent,'Restart walkthrough');
 el('walk-next').click();
 assert.match(el('walk-status').textContent,/Step 1 of 3/);
});
test('manual and preset changes clear stale guidance',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'all'});
 el('walk-next').click();
 el('second').value='80';
 el('second').fire('change');
 assert.match(el('walk-status').textContent,/You changed the controls/);
 assert.equal(el('walk-next').textContent,'Start walkthrough');
 el('walk-next').click();
 assert.match(el('walk-status').textContent,/Step 1 of 3/);
 el('experiment').click();
 assert.match(el('walk-status').textContent,/Fictional example loaded/);
 assert.equal(el('labCount').textContent,'2 of 8 fictional records shown.');
});

test('cutoff sweep reflects selected dataset and applies second cutoff',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'all'});
 let area=el('cutoff-sweep');assert.equal(area.children.length,3);
 assert.match(area.children[0].children[0].textContent,/Cutoff 40: 6 flagged; 2 false alerts; 0 missed/);
 assert.equal(area.children[2].children[1].disabled,true);
 area.children[0].children[1].click();assert.equal(el('second').value,'40');
 assert.match(el('walk-status').textContent,/fictional sweep/);
 el('scenario').value='negative';el('scenario').fire('change');
 assert.match(area.children[0].children[0].textContent,/Cutoff 40: 3 flagged; 2 false alerts; 0 missed/);
});
test('false-alert and missed-positive filters isolate the matching fictional records',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'false-positive'});
 const ids=()=>el('labRows').children.map(x=>x.children[0].textContent).join(',');
 assert.equal(ids(),'A-02');
 el('filter').value='false-negative';el('filter').fire('change');
 assert.equal(ids(),'A-03,A-04,A-06');
 assert.match(el('metric-change').textContent,/2 more missed positives/);
});
test('inspect record explains both threshold outcomes without changing cutoffs',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'different'});
 const first=el('labRows').children[0].children[4].children[0];
 first.click();assert.equal(el('sample').value,'A-03');
 assert.equal(el('threshold').value,'60');assert.equal(el('second').value,'80');
 assert.match(el('record-focus').textContent,/A-03 scores 76\. At 60: flagged\. At 80: not flagged\./);
 el('filter').value='all';el('filter').fire('change');assert.equal(el('record-focus').textContent,'');
});
test('metric delta is based on dataset rather than active row filter and handles identical cutoffs',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'different'});
 const first=el('metric-change').textContent;
 assert.match(first,/8 fictional records: no change in false alerts; 2 more missed positives/);
 el('filter').value='false-positive';el('filter').fire('change');assert.equal(el('metric-change').textContent,first);
 el('second').value='60';el('second').fire('change');
 assert.match(el('metric-change').textContent,/no change in false alerts; no change in missed positives/);
});
test('threshold comprehension exercise provides correct, retry and empty feedback',()=>{
 const {el}=setup(M,{threshold:'60',second:'80',scenario:'all',filter:'all'});
 el('check-prediction').click();assert.match(el('prediction-explain').textContent,/Choose an answer/);
 el('predict-choice').value='80';el('check-prediction').click();assert.match(el('prediction-explain').textContent,/Try again/);
 el('predict-choice').value='60';el('predict-choice').fire('change');assert.equal(el('prediction-explain').textContent,'');
 el('check-prediction').click();assert.match(el('prediction-explain').textContent,/Correct/);
 assert.equal(el('threshold').value,'60');assert.equal(el('second').value,'80');
});
