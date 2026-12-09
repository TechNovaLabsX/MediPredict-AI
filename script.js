
'use strict';
const data=[
{id:'A-01',score:91,actual:true,note:'Fictional training example with strong input signal.'},
{id:'A-02',score:83,actual:false,note:'Strong simulated signal, but the reference label is negative.'},
{id:'A-03',score:76,actual:true,note:'Positive reference example that a high threshold can miss.'},
{id:'A-04',score:62,actual:true,note:'Positive reference example close to the standard threshold.'},
{id:'A-05',score:58,actual:false,note:'Negative reference example just below the standard threshold.'},
{id:'A-06',score:47,actual:true,note:'Weak simulated signal despite a positive reference label.'},
{id:'A-07',score:32,actual:false,note:'Negative reference example with a weak input signal.'},
{id:'A-08',score:18,actual:false,note:'Negative reference example with very low simulated signal.'}];
function evaluate(records,threshold){const counts={tp:0,fp:0,tn:0,fn:0};for(const x of records){const predicted=x.score>=threshold;counts[predicted?(x.actual?'tp':'fp'):(x.actual?'fn':'tn')]++}return counts}
const by=id=>document.getElementById(id);
for(const x of data)by('sample').add(new Option(x.id,x.id));
function draw(){
const threshold=Number(by('threshold').value),sample=data.find(x=>x.id===by('sample').value);
by('sampleDescription').textContent=sample.note;by('score').value=sample.score;
by('sampleResult').textContent='Score '+sample.score+'/100 · '+(sample.score>=threshold?'Flagged':'Not flagged')+' · Simulated reference: '+(sample.actual?'positive':'negative');
const stats=evaluate(data,threshold),tiles=by('counts'),records=by('records');tiles.replaceChildren();records.replaceChildren();
for(const [key,label] of [['tp','True positives'],['fp','False positives'],['tn','True negatives'],['fn','False negatives']]){const tile=document.createElement('div'),value=document.createElement('b');value.textContent=stats[key];tile.append(value,label);tiles.append(tile)}
for(const x of data){const tr=document.createElement('tr');for(const t of [x.id,x.score,x.actual?'Positive':'Negative',x.score>=threshold?'Yes':'No']){const td=document.createElement('td');td.textContent=t;tr.append(td)}records.append(tr)}
}
by('threshold').onchange=by('sample').onchange=draw;draw();
function setExperiment(first,second,sample){
  by('sample').value=sample;
  by('threshold').value=String(first);
  by('second').value=String(second);
  by('scenario').value='all';
  by('filter').value='different';
  draw();
  return compareLab();
}
let walkIndex=0;
const walkSteps=[
 {first:40,second:60,sample:'A-06',label:'See which rows change',reason:'Compare two cutoffs. A-06 scores 47: flagged at 40, not flagged at 60.'},
 {first:60,second:80,sample:'A-03',label:'Make both cutoffs equal',reason:'Read the disagreement rows. A-03 and A-04 are flagged at 60 but not at 80.'},
 {first:60,second:60,sample:'A-03',label:'Restart walkthrough',reason:'With equal cutoffs every flag matches. With no displayed rows, CSV export is unavailable.'}
];
function resetWalkStatus(message){
 walkIndex=0;
 by('walk-status').textContent=message;
 by('walk-next').textContent='Start walkthrough';
}
function nextWalkStep(){
 const step=walkSteps[walkIndex];
 const shown=setExperiment(step.first,step.second,step.sample).list.length;
 by('walk-status').textContent='Step '+(walkIndex+1)+' of 3. '+step.reason+' '+shown+' of '+data.length+' fictional records differ.';
 by('walk-next').textContent=step.label;
 walkIndex=(walkIndex+1)%walkSteps.length;
}
by('walk-next').onclick=nextWalkStep;
by('experiment').onclick=()=>{
  setExperiment(60,80,'A-02');
  resetWalkStatus('Fictional example loaded. Start the walkthrough or explore the controls yourself.');
};

function scores(counts){const {tp,fp,tn,fn}=counts;return {precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null,accuracy:tp+fp+tn+fn?(tp+tn)/(tp+fp+tn+fn):null}}
function filteredComparison(records,t1,t2,filter){return records.map(r=>({...r,left:r.score>=t1,right:r.score>=t2})).filter(r=>filter==='different'?r.left!==r.right:filter==='errors'?r.left!==r.actual||r.right!==r.actual:filter==='false-positive'?!r.actual&&(r.left||r.right):filter==='false-negative'?r.actual&&(!r.left||!r.right):true)}
function currentScenario(){const mode=by('scenario').value;return mode==='edge'?data.filter(x=>x.score>=40&&x.score<=80):mode==='negative'?data.filter(x=>!x.actual||x.id==='A-01'):data}
function labelPct(value){return value===null?'N/A':Math.round(value*100)+'%'}
function compareLab(){const first=Number(by('threshold').value),second=Number(by('second').value),records=currentScenario(),list=filteredComparison(records,first,second,by('filter').value);
const cards=by('comparison');cards.replaceChildren();
for(const [title,value] of [['First',first],['Second',second]]){const total=evaluate(records,value),stats=scores(total),card=document.createElement('div'),name=document.createElement('b');card.className='modelcard';name.textContent=title+' threshold: '+value;card.append(name);for(const [key,label] of [['precision','Precision'],['recall','Recall'],['accuracy','Accuracy']]){const p=document.createElement('p');p.textContent=label+' '+labelPct(stats[key]);if(stats[key]!==null){const bar=document.createElement('progress');bar.max=1;bar.value=stats[key];bar.setAttribute('aria-label',title+' '+label);p.append(bar)}card.append(p)}card.append(total.fp+' false alerts · '+total.fn+' missed cases');cards.append(card)}
const tbody=by('labRows');tbody.replaceChildren();by('record-focus').textContent='';for(const r of list){const tr=document.createElement('tr');for(const value of [r.id,r.score,r.left?'Flagged':'Not flagged',r.right?'Flagged':'Not flagged']){const cell=document.createElement('td');cell.textContent=value;tr.append(cell)}
 const explore=document.createElement('td'),focus=document.createElement('button');
 focus.type='button';focus.textContent='Inspect '+r.id;
 focus.onclick=()=>{
  by('sample').value=r.id;draw();
  resetWalkStatus('You chose a fictional record from the comparison. Start the walkthrough to return to its examples.');
  by('record-focus').textContent=r.id+' scores '+r.score+'. At '+first+': '+(r.left?'flagged':'not flagged')+'. At '+second+': '+(r.right?'flagged':'not flagged')+'. The synthetic reference is '+(r.actual?'positive':'negative')+'.';
 };
 explore.append(focus);tr.append(explore);tbody.append(tr)}
 renderMetricChange(records,first,second);renderSweep(records,second);by('labCount').textContent=list.length+' of '+records.length+' fictional records shown.';by('exportLab').disabled=!list.length;return {first,second,list}}
function renderMetricChange(records,first,second){
 const left=evaluate(records,first),right=evaluate(records,second);
 const phrase=(delta,label)=>!delta?'no change in '+label:Math.abs(delta)+' '+(delta>0?'more':'fewer')+' '+label;
 by('metric-change').textContent='Second cutoff versus first for '+records.length+' fictional records: '+phrase(right.fp-left.fp,'false alerts')+'; '+phrase(right.fn-left.fn,'missed positives')+'.';
}
function renderSweep(records,active){
 const area=by('cutoff-sweep');area.replaceChildren();
 for(const cut of [40,60,80]){
  const c=evaluate(records,cut),row=document.createElement('div'),info=document.createElement('p'),apply=document.createElement('button');
  info.textContent='Cutoff '+cut+': '+(c.tp+c.fp)+' flagged; '+c.fp+' false alerts; '+c.fn+' missed positives.';
  apply.type='button';apply.textContent=cut===active?'Current second cutoff: '+cut:'Use '+cut+' as second cutoff';
  apply.disabled=cut===active;
  apply.onclick=()=>{
   by('second').value=String(cut);compareLab();
   resetWalkStatus('You chose a cutoff from the fictional sweep. Start the walkthrough to return to its examples.');
   const next=by('second');if(typeof next.focus==='function')next.focus();
  };
  row.append(info,apply);area.append(row);
 }
}
by('predict-choice').addEventListener('change',()=>{by('prediction-explain').textContent=''});
by('check-prediction').onclick=()=>{
 const answer=by('predict-choice').value;
 by('prediction-explain').textContent=!answer?'Choose an answer first.':
  answer==='60'?'Correct. 76 reaches 60, but does not reach 80.':'Try again. A flag appears only if the invented score reaches the cutoff.';
};
for(const id of ['threshold','second','scenario','filter'])by(id).addEventListener('change',()=>{
  compareLab();
  resetWalkStatus('You changed the controls. Start the walkthrough to return to its fictional examples.');
});
by('sample').addEventListener('change',()=>resetWalkStatus('You selected a sample. Start the walkthrough to return to its fictional examples.'));
compareLab();
by('exportLab').onclick=()=>{const {first,second,list}=compareLab();if(!list.length)return;const csv='Fictional record,Score,Reference,Flag at '+first+',Flag at '+second+'\n'+list.map(r=>[r.id,r.score,r.actual?'Positive':'Negative',r.left?'Yes':'No',r.right?'Yes':'No'].join(',')).join('\n')+'\n';const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.download='fictional-threshold-comparison.csv';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
