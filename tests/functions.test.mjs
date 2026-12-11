import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

// Exercise the actual handlers and AI Gateway adapter, replacing only the SDK transport.
let calls=[];
const stub='data:text/javascript,'+encodeURIComponent(
  'export default class { chat={completions:{create:async request=>globalThis.__v3Transport(request)}} }'
);
registerHooks({resolve(specifier,context,next){
  return specifier==='openai'?{url:stub,shortCircuit:true}:next(specifier,context);
}});
globalThis.__v3Transport=async request=>{
  calls.push(request);
  const classification={subject:'行测',module:'资料分析',point:'增长率',type:'选择题'};
  const payload=request.response_format.json_schema.name==='recognize_question'?
    {question:'同比增长率是多少？',warning:'',classification}:
    {stage:'continue',message:'题目给出了哪一期的数据？',summary:null,classification};
  return {choices:[{message:{content:JSON.stringify(payload)}}]};
};
const req=body=>new Request('http://localhost/test',{method:'POST',body:JSON.stringify(body)});
const ctx={stage:'graduate',goals:['考公'],goal:'考公'};
test('拍照接口一次请求同时返回题干和分类',async()=>{
  const {default:recognize}=await import('../netlify/functions/recognize.mts');
  calls=[];const res=await recognize(req({image:'data:image/png;base64,AA==',classificationContext:ctx}));
  assert.equal(res.status,200);assert.equal((await res.json()).classification.point,'增长率');
  assert.equal(calls.length,1);assert.match(JSON.stringify(calls[0].messages),/资料分析/);
});
test('文字复盘一次请求保留原引导和分类',async()=>{
  const {default:review}=await import('../netlify/functions/review.mts');
  calls=[];const res=await review(req({stage:'graduate',classificationContext:ctx,problem:{question:'同比增长率是多少？',my:'10%',correct:'20%',thinking:'按现期量计算'}}));
  const turn=await res.json();assert.equal(turn.stage,'continue');assert.equal(turn.maxRounds,2);assert.equal(turn.classification.subject,'行测');
  assert.equal(calls.length,1);assert.ok(calls[0].response_format.json_schema.schema.required.includes('classification'));
});

