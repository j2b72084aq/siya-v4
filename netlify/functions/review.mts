import { jsonChat, json, readBody } from '../lib/ai.mjs';
import {
  REVIEW_SCHEMA, buildProblemMessage, buildReviewSystemPrompt, cleanHistory, cleanProblem,
  normalizeStage, turnState, validSummary,
} from '../lib/prompts.mjs';

import { classificationSchema, classifyInstruction, classContext } from '../lib/classification.mjs';
const schema={...REVIEW_SCHEMA,required:[...REVIEW_SCHEMA.required,'classification'],properties:{...REVIEW_SCHEMA.properties,classification:classificationSchema}};
async function runTurn(problem: any, history: any[], stage: string, state: any, context: any) {
  const messages: any[] = [
    { role: 'system', content: buildReviewSystemPrompt(stage, state)+classifyInstruction },
    { role: 'user', content: buildProblemMessage(problem)+'\n学习上下文：'+classContext(context) },
    ...history,
  ];
  if (state.mustComplete) {
    messages.push({ role: 'user', content: '（系统提示：请现在结束追问，输出 stage="complete" 和完整 summary。）' });
  }
  return jsonChat({ messages, schema, name: 'review_turn', maxTokens: 2000 });
}

export default async (req: Request) => {
  const body = await readBody(req);
  if (!body) return json({ error: '请求格式错误' }, 400);
  const problem = cleanProblem(body.problem);
  if (!problem.question || !problem.my || !problem.correct || !problem.thinking) return json({ error: '题目信息不完整' }, 400);
  const stage = normalizeStage(body.stage);
  const history = cleanHistory(body.history);
  let state = turnState(stage, history, body.requestSummary);

  try {
    let turn = await runTurn(problem, history, stage, state, body.classificationContext);
    const bad = (t: any) =>
      !t || typeof t.message !== 'string' || !t.message.trim() ||
      (state.mustComplete && t.stage !== 'complete') ||
      (t.stage === 'complete' && !validSummary(t.summary));
    if (bad(turn)) {
      state = { ...state, mustComplete: state.mustComplete || turn?.stage === 'complete' };
      turn = await runTurn(problem, history, stage, state, body.classificationContext);
      if (bad(turn)) return json({ error: 'AI 返回格式异常' }, 502);
    }
    return json({
      classification:turn.classification,
      stage: turn.stage,
      message: turn.message.trim(),
      summary: turn.stage === 'complete' ? turn.summary : null,
      learningStage: stage,
      round: state.asked + 1,
      maxRounds: state.max,
    });
  } catch (error) {
    console.error('review failed', error);
    return json({ error: 'AI 暂时不可用' }, 503);
  }
};

export const config = { path: '/api/review' };
