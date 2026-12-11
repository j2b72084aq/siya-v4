// Shared by the form, offline preview, reports and server prompt.
const Classification = (() => {
  const pending = '待确认';
  const goals = '日常学习 中考 高考 专业课 考研 考公 事业单位 专升本 语言考试 职业考试 自主学习'.split(' ');
  const stages = {primary:'小学',junior:'初中',senior:'高中',vocational:'中职/高职',university:'大学本科',graduate:'研究生',adult:'社会学习者'};
  const styles = {junior:'middle',senior:'middle',vocational:'university',graduate:'university'};
  const groups = {};
  function group(name, text) { groups[name] = text.split(' '); }
  const common = '语文 数学 英语 其他外语 音乐 美术 其他艺术 体育与健康 劳动 综合实践活动 校本课程';
  group('小学', common+' 道德与法治 科学 信息科技 地方课程');
  group('初中', common+' 道德与法治 综合科学 信息科技 地方课程 历史 地理 物理 化学 生物学');
  group('高中', common+' 思想政治 历史 地理 物理 化学 生物学 信息技术 通用技术');
  group('公共课','体育 军事理论 心理健康教育 创新创业教育');
  group('数学类','高等数学 线性代数 概率论与数理统计 离散数学 数学分析 高等代数');
  group('外语类','大学英语 学术英语 日语 俄语 德语 法语 西班牙语 其他外语');
  group('计算机类','计算机基础 程序设计 数据结构 操作系统 计算机网络 数据库 人工智能');
  group('思想政治类','马克思主义基本原理 毛泽东思想和中国特色社会主义理论体系概论 中国近现代史纲要 思想道德与法治 习近平新时代中国特色社会主义思想概论 形势与政策');
  group('自然科学类','大学物理 大学化学 普通生物学');
  group('研究方法类','研究方法 学术写作 统计学 计量经济学 数据分析');
  group('专业门类','哲学 经济学 法学 教育学 文学 历史学 理学 工学 农学 医学 军事学 管理学 艺术学 交叉学科');
  const higher = Object.keys(groups).slice(3);
  group('考研','考研政治 英语一 英语二 其他外语 数学一 数学二 数学三 数学（农） 专业课一 专业课二 199管理类综合 396经济类综合 复试');
  group('考研专业课','311教育学专业基础 333教育综合 312心理学专业基础 347心理学专业综合 313历史学专业基础 408计算机学科专业基础 法硕（法学）专业基础 法硕（法学）综合 法硕（非法学）专业基础 法硕（非法学）综合 临床医学综合能力（西医） 临床医学综合能力（中医） 化学（农） 植物生理学与生物化学 动物生理学与生物化学 院校自主命题科目');
  group('考公','行测 申论 岗位专业科目 公务员面试');
  group('事业单位','职测 综应 公共基础知识 专业知识 事业单位面试');
  group('专升本','大学语文 高等数学 英语 政治 计算机基础 专业课');
  group('语言考试','英语四级 英语六级 英语专四 英语专八 雅思 托福 GRE GMAT 日语等级考试 韩语等级考试 德语考试 法语考试');
  group('教师考试','教师资格 教师招聘');
  group('法律','法律职业资格考试');
  group('财会','初级会计 中级会计 高级会计 注册会计师 税务师');
  group('经济金融','经济师 银行从业 证券从业 基金从业');
  group('建筑工程','建造师 造价工程师 监理工程师 消防工程师');
  group('医药卫生','医师资格 护士执业资格 执业药师 卫生专业技术资格');
  group('计算机考试','计算机等级考试 计算机技术与软件专业技术资格考试');
  const exams = {中考:['初中'],高考:['高中'],考研:['考研','考研专业课'],职业考试:['教师考试','法律','财会','经济金融','建筑工程','医药卫生','计算机考试']};
  function catalog(stage, selected = []) {
    const base = groups[stages[stage]] ? [stages[stage]] : stage==='middle'?['初中','高中']:higher;
    return Object.fromEntries([...base,...selected.flatMap(g=>exams[g] || (groups[g]?[g]:[]))].map(k=>[k,groups[k]]));
  }
  // The current question's goal controls the directory; the profile stage only orders it.
  function catalogForGoal(stage, goal, selected = []) {
    const academic=['小学','初中','高中',...higher];
    const preferred=Object.keys(catalog(stage,[]));
    const academicOrdered=[...new Set([...preferred,...academic])];
    let keys;
    if(goal==='中考'||goal==='高考'||goal==='考研'||goal==='职业考试') keys=exams[goal];
    else if(['考公','事业单位','专升本','语言考试'].includes(goal)) keys=[goal];
    else if(goal==='专业课') keys=higher;
    else if(goal==='日常学习'||goal==='自主学习') keys=academicOrdered;
    else keys=[...new Set([...Object.keys(catalog(stage,selected)),...academicOrdered,...Object.keys(groups)])];
    return Object.fromEntries(keys.map(k=>[k,groups[k]]));
  }
  const modules = {
    考研政治:'马原 毛中特 史纲 思修法基 习思想 形势与政策',行测:'政治理论 常识判断 言语理解与表达 数量关系 判断推理 资料分析',
    申论:'归纳概括 综合分析 提出对策 应用文写作 文章写作',岗位专业科目:'公安 金融监管 证监 外语水平测试',
    公务员面试:'结构化面试 结构化小组面试 无领导小组讨论',职测:'A类 B类 C类 D类 E类',综应:'A类 B类 C类 D类 E类',
    公共基础知识:'政治 法律 经济 管理 公文 人文 科技',事业单位面试:'结构化面试 专业面试',
    '199管理类综合':'数学基础 逻辑推理 写作','396经济类综合':'数学基础 逻辑推理 写作',复试:'专业知识 外语 综合面试',
    教师资格:'综合素质 保教知识与能力 教育教学知识与能力 教育知识与能力 学科知识与教学能力',教师招聘:'教育综合知识 学科专业知识 公共基础知识 面试',
    法律职业资格考试:'民法 刑法 行政法 商法 诉讼法',其他外语:'日语 俄语 德语 法语 西班牙语',其他艺术:'舞蹈 戏剧 影视'
  };
  const fields = {subject:'学科',module:'知识模块',point:'具体知识点',type:'题型'};
  const aliases = {生物:'生物学',道法:'道德与法治',行政职业能力测验:'行测',职业能力倾向测验:'职测',综合应用能力:'综应',百分比应用:'百分数应用',百分比:'百分数',资料判读:'资料分析',增长速度:'增长率',选择题型:'选择题',未知:pending,不确定:pending};
  function term(v) {
    const s=typeof v==='string'?v.normalize('NFKC').trim().replace(/\s+/g,' ').slice(0,80):'';
    const standard = Object.values(groups).flat().find(k=>k.normalize('NFKC')===s);
    return standard || (Object.hasOwn(aliases,s)?aliases[s]:s) || pending;
  }
  function clean(v={}) {return Object.fromEntries(Object.keys(fields).map(k=>[k,term(v?.[k])]));}
  function merge(current,incoming) {
    const next=clean(incoming);
    const conflict=(level)=>current.locks?.includes(level)&&next[level]!==pending&&term(current[level])!==next[level];
    if(conflict('subject')){next.module=pending;next.point=pending;}
    if(conflict('module'))next.point=pending;
    for(const k of Object.keys(fields)) if(current.locks?.includes(k)||next[k]===pending) next[k]=term(current[k]);
    return next;
  }
  function simulate(question, selected=[]) {
    const rules=[
      [/欧姆定律|电阻.{0,18}电流|电压.{0,18}电阻/,'物理','电学','欧姆定律'],
      [/光合作用/,'生物学','植物生理','光合作用'],[/一元二次方程/,'数学','方程','一元二次方程'],
      [/占\s*\d+(\.\d+)?[%％]/,'数学','数与代数','百分数应用'],
      [/文言文/,'语文','古诗文','文言文阅读'],[/过去完成时/,'英语','语法','过去完成时']
    ];
    if(selected.includes('考公')||/行测/.test(question)) rules.push([/同比增长率/,'行测','资料分析','增长率'],[/类比推理/,'行测','判断推理','类比推理']);
    const hits=rules.filter(([pattern])=>pattern.test(question));
    const [,subject,module,point]=hits.length===1?hits[0]:[];
    return clean({subject,module,point,type:question.match(/选择题|填空题|简答题|计算题|判断题/)?.[0]});
  }
  function normalizeRecord(e) {
    return {...e,...clean(e),locks:Array.isArray(e.locks)?e.locks.filter(k=>Object.hasOwn(fields,k)):[],goal:term(e.goal)};
  }
  function counts(records,key) {
    const result=new Map(), seen=new Set();
    for(const e of records){
      if(e.demo||e.parentId||seen.has(String(e.id))) continue;
      seen.add(String(e.id));
      const v=term(e[key]);
      if(v===pending) continue;
      const label=key==='point'&&term(e.subject)!==pending?term(e.subject)+' · '+v:v;
      result.set(label,(result.get(label)||0)+1);
    }
    return [...result].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'zh'));
  }
  return {pending,fields,goals,stages,styles,modules,catalog,catalogForGoal,term,clean,merge,simulate,normalizeRecord,counts};
})();
if(typeof module!=='undefined') module.exports=Classification;

