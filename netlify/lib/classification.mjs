import catalog from '../../classification.js';

export const classificationSchema = {
  type:'object', additionalProperties:false, required:Object.keys(catalog.fields),
  properties:Object.fromEntries(Object.keys(catalog.fields).map(k=>[k,{type:'string'}]))
};
export const classifyInstruction = '同时填写 classification 的 subject（学科）、module（知识模块）、point（具体知识点）、type（题型）。逐项依据题目证据，优先使用候选标准名。本题目标决定优先候选范围，个人学习阶段不限制科目；多目标不代表本题所属学科，允许候选之外有证据的科目。缺少证据的字段写“待确认”。知识点写可学习的内容，错因只进原错因字段。分类不改变对话引导。';
export function classContext(raw={}){
  const stage=Object.hasOwn(catalog.stages,raw?.stage)?raw.stage:'middle';
  const goals=Array.isArray(raw?.goals)?catalog.goals.filter(g=>raw.goals.includes(g)):[];
  const goal=catalog.goals.includes(raw?.goal)?raw.goal:catalog.pending;
  const choices=catalog.catalogForGoal(stage,goal,goals);
  const modules=Object.fromEntries(Object.values(choices).flat().filter(k=>catalog.modules[k]).map(k=>[k,catalog.modules[k]]));
  return JSON.stringify({学习阶段:catalog.stages[stage]||'中学',学习目标:goals,本题目标:goal,候选学科:choices,候选模块:modules,已有分类:catalog.clean(raw?.current)});
}

