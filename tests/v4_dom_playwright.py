from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json
html=(Path(__file__).resolve().parents[1] / '再想一次_V4_本地预览.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page(viewport={'width':1280,'height':900});page.set_default_timeout(3500);errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.on('dialog',lambda d:d.accept());page.evaluate('''()=>{const map=new Map;Object.defineProperty(window,'localStorage',{value:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()}});localStorage.setItem('rethink-preview-v2',JSON.stringify([{id:'old',subject:'生物',question:'V2历史题',errors:['审题'],practice:[]}]))}''');page.set_content(html,wait_until='domcontentloaded'); L=page.locator
 def click(s): L(s).click()
 def active(s): expect(L(s)).to_have_class('page active')
 def records(): return page.evaluate("JSON.parse(localStorage.getItem('rethink-preview-v2'))")
 def reflect(skip=False):
  click('#summarize-chat');active('#self-reflect')
  if skip:click('#reflection-skip')
  else:
   click('#reflection-quotes summary');click('#reflection-quotes .quote-option button:first-of-type');expect(L('#reflection-where')).not_to_have_value('');L('#reflection-next').fill('下次先写出总量和比例');click('#reflection-save')
  active('#result')
 click('#choose-student');expect(L('#home-garden [data-garden=seed] strong')).to_have_text('1');click('[data-page=new]');L('#question').fill('一个班有50人，女生占40%，女生有多少人？');L('#my-answer').fill('40');L('#correct-answer').fill('20');L('#thinking').fill('把百分比当成了具体数量');click('#mistake-form button[type=submit]');active('#chat');reflect();root=records()[-1];assert root['selfReflection']['next']=='下次先写出总量和比例';assert '把百分比' in root['selfReflection']['where'];print('PASS 原题自主反思与原话引用')
 click('#practice-start');expect(L('#practice-form')).to_be_visible();L('#practice-answer').fill('99');click('input[value=very]');click('#practice-submit');active('#chat');expect(L('#messages')).to_contain_text('自我判断反馈');reflect();expect(L('#practice-form')).to_be_visible();expect(L('input[name=confidence]:checked')).to_have_count(0);L('#practice-answer').fill('18');click('input[value=low]');click('#practice-submit');expect(L('#practice-status')).to_contain_text('独立作答正确');expect(L('#practice-feedback')).to_contain_text('虽然把握不高');rows=records();r=next(x for x in rows if x['id']==root['id']);assert [x['confidence'] for x in r['practice']]==['very','low'];assert r['practice'][0]['selfReflection']['next'];print('PASS 高把握答错、关联反思、低把握答对及逐题记录')
 click('[data-page=report]');expect(L('#confidence-report')).to_contain_text('有效记录 2 题');expect(L('#report-garden [data-garden=leaf] strong')).to_have_text('1');expect(L('#reflection-report')).to_contain_text('关联错题自主反思');click('#report-garden [data-garden=leaf]');active('#diary');expect(L('#diary-list article')).to_have_count(1);click('#diary-list [data-entry]');expect(L('#detail-content')).to_contain_text('下次先写出总量和比例');expect(L('#detail-content')).to_contain_text('非常确定');print('PASS 报告统计、花园筛选、日记详情')
 click('[data-page=new]');L('#question').fill('100元的商品打8折是多少？');L('#my-answer').fill('20');L('#correct-answer').fill('80');L('#thinking').fill('混淆折扣');click('#mistake-form button[type=submit]');active('#chat');reflect(True);assert records()[-1]['selfReflection'] is None;click('#practice-skip');click('[data-page=home]');expect(L('#home-garden [data-garden=sprout] strong')).to_have_text('1');print('PASS 跳过反思及练习不虚增记录')
 click('[data-page=new]');L('#question').fill('一个班有50人，女生占40%，女生有多少人？');L('#my-answer').fill('40');L('#correct-answer').fill('20');L('#thinking').fill('混淆百分数');click('#mistake-form button[type=submit]');reflect(True);three=records()[-1]['id'];click('#practice-start')
 for i in range(3):
  expect(L('#practice-form')).to_be_visible();L('#practice-answer').fill('99');click('#practice-submit');active('#chat');reflect(True)
 expect(L('#practice-status')).to_contain_text('三道同类题');expect(L('#practice-start')).to_be_hidden();r=next(x for x in records() if x['id']==three);assert len(r['practice'])==3 and all(x['confidence'] is None for x in r['practice']);print('PASS 三次答错上限及不选自信度照常作答')
 click('[data-page=report]');expect(L('#confidence-report')).to_contain_text('有效记录 2 题 · 未选择把握 3 题');click('[data-page=profile]');click('#switch-role');click('#choose-teacher');active('#teacher');expect(L('#teacher-content')).to_contain_text('演示班级');print('PASS 自信度样本口径和教师端保留')
 assert not errs,errs;print('PASS 无页面脚本错误');b.close()
