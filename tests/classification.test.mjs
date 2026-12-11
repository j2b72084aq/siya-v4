import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../classification.js';
import {classContext,classificationSchema} from '../netlify/lib/classification.mjs';
import {normalizeStage} from '../netlify/lib/prompts.mjs';
test('阶段与多目标目录',()=>{
  assert.deepEqual(Object.keys(C.catalog('primary',[])),['小学']);
  const choices=C.catalog('graduate',['考研','考公','事业单位','职业考试']);
  for(const k of ['专业门类','考研专业课','考研','考公','事业单位','教师考试','医药卫生'])assert.ok(choices[k]);
  assert.equal(normalizeStage('graduate'),'university');
  assert.equal(C.modules['行测'].split(' ').length,6);
});
test('识别有证据的字段及模糊输入',()=>{
  assert.equal(C.simulate('关于欧姆定律的选择题').type,'选择题');
  assert.equal(C.simulate('一项调查').subject,C.pending);
  assert.equal(C.simulate('同比增长率',['考公']).module,'资料分析');
  assert.equal(C.simulate('欧姆定律和光合作用').subject,C.pending);
});
test('锁定与领域冲突',()=>{
  const record={subject:'阅读课',locks:['subject']};
  assert.deepEqual(C.merge(record,C.simulate('关于欧姆定律的选择题')),{subject:'阅读课',module:C.pending,point:C.pending,type:'选择题'});
});
test('历史字段保留、同义词及重复计数',()=>{
  const old=C.normalizeRecord({id:1,subject:'生物',errors:['误读题目']});
  assert.equal(old.point,C.pending);assert.deepEqual(old.errors,['误读题目']);
  assert.deepEqual(C.counts([old,old,{...old,id:2,parentId:1},{...old,id:3,demo:true}],'subject'),[['生物学',1]]);
  assert.deepEqual(C.counts([old],'point'),[]);
});
test('线上分类使用同一目录与必填结构',()=>{
  assert.match(classContext({stage:'graduate',goals:['考公']}),/言语理解与表达/);
  assert.deepEqual(classificationSchema.required,Object.keys(C.fields));
});


test('本题目标独立于个人阶段，并联动科目目录',()=>{
  assert.deepEqual(Object.keys(C.catalogForGoal('middle','考公')),['考公']);
  assert.ok(C.catalogForGoal('middle','考公')['考公'].includes('行测'));
  assert.deepEqual(Object.keys(C.catalogForGoal('junior','考研')),['考研','考研专业课']);
  assert.ok(C.catalogForGoal('middle','日常学习')['小学']);
  assert.ok(C.catalogForGoal('middle','日常学习')['数学类']);
  assert.ok(C.catalogForGoal('middle',C.pending)['考公']);
  assert.ok(C.catalogForGoal('primary','职业考试')['教师考试']);
  const ctx=JSON.parse(classContext({stage:'junior',goal:'考公',goals:['日常学习']}));
  assert.deepEqual(Object.keys(ctx['候选学科']),['考公']);
  assert.match(JSON.stringify(ctx),/言语理解与表达/);
});
