// Pure V4 growth and metacognitive record helpers. No network or storage.
const Growth=(()=>{
 const confidenceLabels={very:'非常确定',fair:'比较确定',low:'不太确定',guess:'基本是猜的'};
 const reflectLabels={where:'我错在哪里',why:'我为什么会错',next:'下次我会怎么做'};
 const confidenceKey=(c,v)=>Object.hasOwn(confidenceLabels,c)&&['correct','incorrect','partial'].includes(v)?((c==='very'||c==='fair')?'high':'low')+(v==='correct'?'Correct':'NotFull'):null;
 const keys={highCorrect:['较高把握 · 独立正确','你的把握与本次正确结果相符，可以保留有效思路。'],highNotFull:['较高把握 · 未完全正确','这次的把握高于实际表现。试着检查哪一步的依据还不充分。'],lowCorrect:['较低把握 · 独立正确','虽然把握不高，你的答案通过了检验。回顾哪些依据支持了正确判断。'],lowNotFull:['较低把握 · 未完全正确','这次的不确定值得关注。先明确哪一步还不理解，再尝试新题。']};
 function calibration(attempts){const counts=Object.fromEntries(Object.keys(keys).map(k=>[k,0]));let unrecorded=0,notEligible=0;for(const p of attempts){if(!['correct','incorrect','partial'].includes(p.verdict)||p.confidenceAfterUncertain){notEligible++;continue}const key=confidenceKey(p.confidence,p.verdict);if(key)counts[key]++;else unrecorded++}const n=Object.values(counts).reduce((a,b)=>a+b,0);return {counts,n,unrecorded,notEligible}}
 function reflection(values){return Object.fromEntries(Object.keys(reflectLabels).map(k=>[k,String(values[k]||'').trim().slice(0,2000)]))}
 const hasReflection=e=>Object.keys(reflectLabels).some(k=>typeof e?.selfReflection?.[k]==='string'&&e.selfReflection[k].trim());
 function gardenStage(e){if(!e.detail||!e.correct)return 'seed';const active=Array.isArray(e.practice)?e.practice:[],prior=Array.isArray(e.practiceArchive)?e.practiceArchive:[],group=active.length?active:prior.at(-1)||[];return group.at(-1)?.verdict==='correct'?'leaf':'sprout'}
 function garden(records){const seen=new Set(),counts={seed:0,sprout:0,leaf:0};for(const e of records){if(e.demo||e.parentId||seen.has(String(e.id)))continue;seen.add(String(e.id));counts[gardenStage(e)]++}return counts}
 return {confidenceLabels,reflectLabels,confidenceKey,keys,calibration,reflection,hasReflection,gardenStage,garden};
})();
if(typeof module!=='undefined')module.exports=Growth;
