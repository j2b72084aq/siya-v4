const C=Classification;
function selectedGoals(){
  try {const values=JSON.parse(localStorage.getItem('rethink-goals')||'["日常学习"]');return C.goals.filter(g=>values.includes(g));}
  catch {return ['日常学习'];}
}
function initProfileCatalog(){
  const box=$('.stage-options');
  box.replaceChildren();
  $('#chat-stage').replaceChildren();
  if(learningStage==='middle') $('#chat-stage').add(new Option('中学（旧设置）','middle'));
  for(const [key,label] of Object.entries(C.stages)){
    const b=document.createElement('button');b.type='button';b.className='stage-option';b.dataset.stage=key;b.role='radio';b.textContent=label;box.append(b);
    $('#chat-stage').add(new Option(label,key));
  }
  for(const goal of C.goals){
    const label=document.createElement('label'), input=document.createElement('input');
    input.type='checkbox';input.value=goal;input.checked=selectedGoals().includes(goal);
    input.onchange=()=>{
      const choices=$('#goal-options input:checked').map(i=>i.value);
      localStorage.setItem('rethink-goals',JSON.stringify(choices));
      flushEntry();entryClass.goal=choices.length===1?choices[0]:C.pending;mountEntry();
    };
    label.append(input,goal);$('#goal-options').append(label);
  }
}
function freshClassification(){
  const goals=selectedGoals();
  return {...C.clean(),locks:[],goal:goals.length===1?goals[0]:C.pending,stage:currentStage()};
}
function copyClass(e){
  return {...C.clean(e),goal:e.goal||C.pending,locks:[...(e.locks||[])],stage:e.stage||currentStage(),source:e.source||'待识别'};
}
function editor(host,record,onSave){
  const details=document.createElement('details'), summary=document.createElement('summary');
  const values=C.clean(record);
  summary.textContent='题目分类 · '+Object.values(values).join(' / ')+' · '+(record.goal||C.pending)+' · '+(record.locks?.length?'含人工确认':record.source||'待识别');
  details.append(summary);details.className='class-editor';
  const grid=document.createElement('div');grid.className='class-grid';details.append(grid);
  const controls={};
  const uid='cl-'+host.id;
  const catalogs=C.catalog(record.stage||currentStage(),[...new Set([...selectedGoals(),record.goal])]);
  function field(label,input){const wrap=document.createElement('label');wrap.append(label,input);grid.append(wrap);}
  const category=document.createElement('select'),chooser=document.createElement('select');category.add(new Option('选择课程类别',''));
  for(const name of Object.keys(catalogs)){
    category.add(new Option(name,name));
    
  }
  function showGroup(){chooser.replaceChildren(new Option('选择科目或填写自定义学科',''));for(const s of catalogs[category.value]||[])chooser.add(new Option(s,s));}
  category.onchange=showGroup;showGroup();field('课程类别',category);field('预设科目',chooser);
  const list=document.createElement('datalist');list.id=uid+'-modules';grid.append(list);
  function modules(){list.replaceChildren(...(C.modules[controls.subject.value]||'').split(' ').filter(Boolean).map(s=>new Option(s)));}
  const changed=new Set();
  for(const [key,label] of Object.entries(C.fields)){
    const input=document.createElement('input');input.maxLength=80;input.value=values[key]===C.pending?'':values[key];input.placeholder=C.pending+' / 自定义';
    input.oninput=()=>{changed.add(key);if(key==='subject') modules();};controls[key]=input;
    if(key==='module')input.setAttribute('list',list.id);
    field(label,input);
  }
  modules();chooser.onchange=()=>{if(chooser.value){controls.subject.value=chooser.value;controls.subject.oninput();}};
  const goal=document.createElement('select');
  for(const g of [C.pending,...C.goals])goal.add(new Option(g,g));goal.value=record.goal||C.pending;goal.dataset.field='goal';field('本题学习目标',goal);
  const btn=document.createElement('button');btn.type='button';btn.className='outline';btn.textContent='确认分类';details.append(btn);
  function commit(){
    for(const k of Object.keys(C.fields)) if(controls[k].value.trim()||changed.has(k)){
      record[k]=C.term(controls[k].value);if(!record.locks.includes(k))record.locks.push(k);
    }
    record.goal=goal.value;
  }
  btn.onclick=()=>{commit();onSave();};
  host.replaceChildren(details);
  return ()=>{if(changed.size||goal.value!==record.goal)commit();};
}
function classStats(host){
  host.replaceChildren();const area=document.createElement('section');area.className='report-card spaced';
  for(const [key,title] of [['subject','学科分布'],['point','待巩固知识点']]){
    const h=document.createElement('h3');h.textContent=title;area.append(h);
    const row=document.createElement('p');row.textContent=C.counts(key==='point'?entries.filter(e=>!good(e)):entries,key).slice(0,8).map(([name,n])=>name+'（'+n+'题）').join('　')||'暂无已分类的个人原题';area.append(row);
  }
  const note=document.createElement('small');note.textContent='按个人原题去重，知识点统计尚待巩固或检验的原题，展示前八项。示例、关联练习及待确认项不计入。';area.append(note);host.append(area);
}
function mountEntry(){
  entryClass.stage=currentStage();
  flushEntry=editor($('#entry-class'),entryClass,()=>{mountEntry();toast('分类已确认');});
}
function recordEditor(host,e,refresh){
  editor(host,e,()=>{save();refresh();toast('分类已保存');});
}
function extraFilters(){
  for(const [key,label] of [['module','模块'],['point','知识点'],['goal','学习目标']])
    options('#filter-'+key,[...new Set(entries.map(e=>e[key]))],'全部'+label);
}
function matchesExtra(e){
  return ['module','point','goal'].every(k=>!$('#filter-'+k).value||$('#filter-'+k).value===e[k]);
}

