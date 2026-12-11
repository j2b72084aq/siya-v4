import test from 'node:test';
import assert from 'node:assert/strict';
import G from '../growth.js';
test('自主反思不将 AI 诊断当作学生自己的总结',()=>{
 assert.equal(G.hasReflection({detail:'AI总结'}),false);
 assert.deepEqual(G.reflection({where:'  漏掉条件  ',why:'',next:'先圈关键词'}),{where:'漏掉条件',why:'',next:'先圈关键词'});
 assert.equal(G.hasReflection({selfReflection:{where:'学生亲自填写'}}),true);
});
test('四种把握与结果，排除无信心、无法判定及受反馈影响的重试',()=>{
 const a=[{confidence:'very',verdict:'correct'},{confidence:'fair',verdict:'incorrect'},{confidence:'low',verdict:'correct'},{confidence:'guess',verdict:'partial'},{verdict:'correct'},{confidence:'fair',verdict:'uncertain'},{confidence:'very',verdict:'correct',confidenceAfterUncertain:true}];
 assert.deepEqual(G.calibration(a),{counts:{highCorrect:1,highNotFull:1,lowCorrect:1,lowNotFull:1},n:4,unrecorded:1,notEligible:2});
});
test('花园使用个人原题最新独立检验，不混入示例和关联题',()=>{
 const seed={id:'1'}, sprout={id:'2',detail:'分析',correct:'思路',practice:[{verdict:'incorrect'}]}, leaf={id:'3',detail:'分析',correct:'思路',practice:[{verdict:'incorrect'},{verdict:'correct'}]};
 assert.deepEqual(G.garden([seed,sprout,leaf,leaf,{...leaf,id:'4',demo:true},{...leaf,id:'5',parentId:'3'}]),{seed:1,sprout:1,leaf:1});
 assert.equal(G.gardenStage({...leaf,practice:[],practiceArchive:[leaf.practice]}),'leaf');
 assert.equal(G.gardenStage({...leaf,practice:[{verdict:'incorrect'}],practiceArchive:[leaf.practice]}),'sprout');
});
