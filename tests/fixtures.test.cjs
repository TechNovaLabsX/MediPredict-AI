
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
