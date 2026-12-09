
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
by('experiment').onclick=()=>{
  by('sample').value='A-02';
  by('threshold').value='60';
  by('second').value='80';
  by('scenario').value='all';
  by('filter').value='different';
  draw();
  compareLab();
};

function scores(counts){const {tp,fp,tn,fn}=counts;return {precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null,accuracy:tp+fp+tn+fn?(tp+tn)/(tp+fp+tn+fn):null}}
function filteredComparison(records,t1,t2,filter){return records.map(r=>({...r,left:r.score>=t1,right:r.score>=t2})).filter(r=>filter==='different'?r.left!==r.right:filter==='errors'?r.left!==r.actual||r.right!==r.actual:true)}
function currentScenario(){const mode=by('scenario').value;return mode==='edge'?data.filter(x=>x.score>=40&&x.score<=80):mode==='negative'?data.filter(x=>!x.actual||x.id==='A-01'):data}
function labelPct(value){return value===null?'N/A':Math.round(value*100)+'%'}
function compareLab(){const first=Number(by('threshold').value),second=Number(by('second').value),records=currentScenario(),list=filteredComparison(records,first,second,by('filter').value);
const cards=by('comparison');cards.replaceChildren();
for(const [title,value] of [['First',first],['Second',second]]){const total=evaluate(records,value),stats=scores(total),card=document.createElement('div'),name=document.createElement('b');card.className='modelcard';name.textContent=title+' threshold: '+value;card.append(name);for(const [key,label] of [['precision','Precision'],['recall','Recall'],['accuracy','Accuracy']]){const p=document.createElement('p');p.textContent=label+' '+labelPct(stats[key]);if(stats[key]!==null){const bar=document.createElement('progress');bar.max=1;bar.value=stats[key];bar.setAttribute('aria-label',title+' '+label);p.append(bar)}card.append(p)}card.append(total.fp+' false alerts · '+total.fn+' missed cases');cards.append(card)}
const tbody=by('labRows');tbody.replaceChildren();for(const r of list){const tr=document.createElement('tr');for(const value of [r.id,r.score,r.left?'Flagged':'Not flagged',r.right?'Flagged':'Not flagged']){const cell=document.createElement('td');cell.textContent=value;tr.append(cell)}tbody.append(tr)}by('labCount').textContent=list.length+' of '+records.length+' fictional records shown.';by('exportLab').disabled=!list.length;return {first,second,list}}
for(const id of ['threshold','second','scenario','filter'])by(id).addEventListener('change',compareLab);compareLab();
by('exportLab').onclick=()=>{const {first,second,list}=compareLab();if(!list.length)return;const csv='Fictional record,Score,Reference,Flag at '+first+',Flag at '+second+'\n'+list.map(r=>[r.id,r.score,r.actual?'Positive':'Negative',r.left?'Yes':'No',r.right?'Yes':'No'].join(',')).join('\n')+'\n';const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.download='fictional-threshold-comparison.csv';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
