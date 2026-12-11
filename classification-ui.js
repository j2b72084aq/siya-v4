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
  let catalogs={};
  function field(label,input){const wrap=document.createElement('label');wrap.append(label,input);grid.append(wrap);}
  const goal=document.createElement('select');
  for(const g of [C.pending,...C.goals])goal.add(new Option(g,g));
  goal.value=C.goals.includes(record.goal)?record.goal:C.pending;goal.dataset.field='goal';
  field('本题学习目标',goal);
  const category=document.createElement('select'),chooser=document.createElement('select');
  function showGroup(subject=''){
    chooser.replaceChildren(new Option('快速选择，或在下方自定义',''));
    for(const s of catalogs[category.value]||[])chooser.add(new Option(s,s));
    if((catalogs[category.value]||[]).includes(subject))chooser.value=subject;
  }
  function refreshCatalog(subject=''){
    catalogs=C.catalogForGoal(record.stage||currentStage(),goal.value,selectedGoals());
    category.replaceChildren(new Option('选择科目类别',''));
    for(const name of Object.keys(catalogs))category.add(new Option(name,name));
    const matches=Object.keys(catalogs).filter(k=>catalogs[k].includes(subject));
    category.value=matches.includes(category.dataset.previous)?category.dataset.previous:matches[0]||(Object.keys(catalogs).length===1?Object.keys(catalogs)[0]:'');
    category.dataset.previous=category.value;
    showGroup(subject);
  }
  category.onchange=()=>{category.dataset.previous=category.value;showGroup(controls.subject?.value||'');};
  field('科目类别',category);field('快速选择科目',chooser);
  const list=document.createElement('datalist');list.id=uid+'-modules';grid.append(list);
  function modules(){list.replaceChildren(...(C.modules[controls.subject.value]||'').split(' ').filter(Boolean).map(s=>new Option(s)));}
  const changed=new Set();
  for(const [key,label] of Object.entries(C.fields)){
    const input=document.createElement('input');input.maxLength=80;input.value=values[key]===C.pending?'':values[key];input.placeholder=C.pending+' / 自定义';
    input.oninput=()=>{changed.add(key);if(key==='subject') modules();};controls[key]=input;
    if(key==='module')input.setAttribute('list',list.id);
    field(key==='subject'?'学科 / 科目（可自定义）':label,input);
  }
  modules();refreshCatalog(values.subject);
  chooser.onchange=()=>{
    if(chooser.value){
      if(C.term(controls.subject.value)!==chooser.value){
        for(const k of ['module','point']){controls[k].value='';changed.add(k);}
      }
      controls.subject.value=chooser.value;controls.subject.oninput();
    }
  };
  goal.onchange=()=>refreshCatalog(controls.subject.value);
  const hint=document.createElement('small');hint.className='muted-note';
  hint.textContent='先选本题目标，科目目录会随之更新；学习阶段仅用于调整引导方式。已填写的内容保留，可自行修改；未列出的科目可直接输入。';
  details.append(hint);
  const btn=document.createElement('button');btn.type='button';btn.className='outline';btn.textContent='确认分类';details.append(btn);
  function commit(confirmAll=false){
    if(!Array.isArray(record.locks))record.locks=[];
    for(const k of Object.keys(C.fields)) if(changed.has(k)||(confirmAll&&controls[k].value.trim())){
      record[k]=C.term(controls[k].value);
      if(record[k]===C.pending)record.locks=record.locks.filter(x=>x!==k);
      else if(!record.locks.includes(k))record.locks.push(k);
    }
    record.goal=goal.value;
  }
  btn.onclick=()=>{commit(true);onSave();};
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

