import {db,state,saved,get,e,icon,btn,a,row,questionTitle,emptyView,openModal,sectionHead} from './ui.js';
import {essayTypes,chartTypes,bodyNames,validBody} from './model.js';
import {openExportModal} from './export.js';
const typePath=t=>t===1?db.charts:db.essays;
export function hero(){return `<section class="hero" aria-labelledby="hero-title">${sectionHead({index:'01',eyebrow:'IELTS WRITING ARCHIVE',title:'<span id="hero-title">雅思写作练习室</span>',subtitle:'对照两版范文，练习把每个观点写具体。'})}<div class="hero-actions">${a('练大作文 ↗','#/bank/2','btn warm')}${a('练小作文 ↗','#/bank/1','btn subtle')}</div></section>`;}
export const lessonTabs=()=>`<div class="mode-switch" aria-label="选择写作任务">${[2,1].map((n,i)=>btn(`<b>0${i+1}</b><span>${n===2?'大作文':'小作文'}<small lang="en">Task ${n}</small></span>`,'bankTab','mode-tab'+(state.bank===n?' active':''),`data-n="${n}" aria-pressed="${state.bank===n}"`)).join('')}</div>`;
function collectionFilter(){
 const isNovember=state.collection==='november';
 const count=db.essays.filter(d=>d.november).length;
 const link=(url,label,active)=>`<a class="collection-link${active?' selected':''}" href="${url}"${active?' aria-current="page"':''}>${label}</a>`;
 return `<div class="batch-filter" aria-label="按题单浏览"><span>题单</span>${link('#/bank/2','全部题目',!isNovember)}${link('#/bank/2/november','<span class="november-title">11 月题单</span> <small>'+count+'</small>',isNovember)}</div>`;
}
function printRows(){
 const q=state.search.trim().toLowerCase();
 const items=typePath(state.bank).filter(d=>(!state.collection||d.november)&&(!state.type||d.type===state.type)&&(!state.topic||[d.topic,...(d.tags||[]),d.mode].includes(state.topic))&&(!q||[d.title,d.prompt,d.november?.prompt,d.topic,d.type,...(d.tags||[]),...(d.keywords||[]),d.q,d.promptZh,d.stance,d.stanceSummary].filter(Boolean).join(' ').toLowerCase().includes(q)));
 if(state.collection==='november')items.sort((a,b)=>a.november.number-b.november.number);
 const pages=Math.max(1,Math.ceil(items.length/state.per));state.page=Math.min(state.page,pages);
 const start=(state.page-1)*state.per;
 return `<div class="list-caption"><span>练习目录 · ${state.collection==='november'?'11 月题单 · ':''}${state.type||'全部题型'}<span class="caption-count">${items.length} 道</span></span>${(q||state.type||state.topic)?btn('清除筛选','resetFilter','link-btn'):''}</div>${items.length?'<div class="question-grid">'+items.slice(start,start+state.per).map(row).join('')+'</div>':emptyView('没有找到这道题','试试题目里的其他关键词，或清除筛选。')}${pages>1?`<div class="pagination"><span>第 ${start+1}–${Math.min(items.length,start+state.per)} 道</span><div>${btn(icon('left',17),'page','pager',`data-page="${state.page-1}" aria-label="上一页" ${state.page<=1?'disabled':''}`)}<span>${state.page} / ${pages}</span>${btn(icon('right',17),'page','pager',`data-page="${state.page+1}" aria-label="下一页" ${state.page>=pages?'disabled':''}`)}</div></div>`:''}`;
}
export function updateResults(){const box=document.querySelector('#bankResults');if(box)box.innerHTML=printRows();}
function aside(){
 const selected=get('e074')||db.essays[0];const last=get(saved.recent[0]);return `<aside class="home-side">
 <section class="logic-promo"><div class="promo-kicker">专项练习</div><h3>补一条逻辑链</h3><p>从「交通更便利」往下想一步。</p><div class="mini-chain"><div><i></i><span>增加公共交通投入</span></div><div class="mini-gap"><i></i><span>中间发生了什么？</span></div><div><i></i><span>早班护士能够准时到岗</span></div></div>${a('开始拆解 ↗','#/logic/'+(selected?.id||''),'btn forest wide')}</section>
 ${state.bank===2?`<a class="reference-promo" href="#/corpus"><div><h3>大作文语料库</h3><p>查填空写法、话题观点和范文高频搭配</p></div><span class="card-go">↗</span></a>`:''}
 <a class="reference-promo handbook-promo" href="${state.bank===1?'#/language/小作文/句式':'#/language/大作文'}"><div><h3>写作表达手册</h3><p>大作文话题词组<br>小作文句式与同义替换</p></div><span class="card-go">↗</span></a>
 ${last?`<section class="resume"><span class="mini-label">上次练到</span>${a(questionTitle(last), '#/task/'+last.id,'resume-title')}</section>`:''}
 </aside>`;
}
export function catalog(showHero=true){
 const d=typePath(state.bank),chart=state.bank===1;const topics=chart?['动态图','静态图','空间变化','过程顺序',...new Set(d.map(x=>x.topic))]:['教育','犯罪','科技','社交媒体','健康','社会','政府','工作','环境','交通','科技与媒体','文化艺术与旅游',...new Set(d.flatMap(x=>[x.topic,...(x.tags||[])]))];
 const bankTitle=state.collection==='november'?'11 月大作文题单':chart?'小作文图表题库':'大作文真题题库';
 const bankSub=state.collection==='november'?'按原题顺序练习 11 月回忆题。':chart?'按图表类型练习概述、比较与流程。':'按题型与话题练习大作文，把观点写具体。';
 return `<div class="shell">${showHero?hero():sectionHead({index:chart?'02':'01',eyebrow:'IELTS WRITING ARCHIVE',title:bankTitle,subtitle:bankSub})}<section class="catalog" id="bank">
 <div class="catalog-main"><div class="mode-switch-wrap">${lessonTabs()}</div>
 <div class="catalog-controls"><div class="catalog-top"><label class="search-box">${icon('search',17)}<input id="bankSearch" type="search" aria-label="搜索题目、立场或关键词" placeholder="输入题目关键词…" value="${e(state.search)}"></label>
 <label class="select-wrap"><span>${chart?'图表特征':'话题'}</span><select id="topicSelect" aria-label="按话题或图表特征筛选"><option value="">${chart?'全部特征':'全部话题'}</option>${[...new Set(topics)].map(t=>`<option ${state.topic===t?'selected':''} value="${e(t)}">${e(t)}</option>`).join('')}</select></label></div>
 <div class="filter-line"><div class="chips" aria-label="题型筛选">${['',...(chart?chartTypes:essayTypes)].map(t=>btn(t||'全部','type','chip '+(state.type===t?'active':''),`data-value="${e(t)}" aria-pressed="${state.type===t}"`)).join('')}</div></div>
 ${chart?'':collectionFilter()}</div>
 <div id="bankResults">${printRows()}</div></div>
 ${showHero?`<div class="catalog-aside">${aside()}</div>`:''}</section></div>`;
}
export function setBank(n,collection=''){state.bank=n;state.collection=n===2&&collection==='november'?'november':'';state.search='';state.topic='';state.type='';state.page=1;}
export function mine(){
 const mode=state.mine;
 const ids=mode==='收藏题目'?Object.keys(saved.stars).reverse():mode==='写作草稿'?Object.keys(saved.drafts).filter(k=>saved.drafts[k]?.trim()).reverse():mode==='逻辑收藏'?Object.keys(saved.logicStars).reverse():saved.recent;
 const tools=`<div class="mine-tools"><div><b>防丢稿</b><p>导出当前浏览器里的草稿、收藏和练习记录，或从备份文件恢复。</p></div><div class="mine-tool-actions">${btn('导出备份 (JSON)','backupAll','btn forest')}${btn('导入恢复 (JSON)','restorePick','btn subtle')}<input id="restoreFile" type="file" accept="application/json,.json" hidden></div></div>`;
 return `<div class="shell secondary-page">${sectionHead({index:'05',eyebrow:'MY PRACTICE',title:'我的练习',subtitle:'在这个浏览器里继续上次写到的地方。'})}${tools}<div class="mine-switch"><div class="mine-tabs" role="tablist" aria-label="练习记录分类">${['收藏题目','写作草稿','逻辑收藏','最近浏览'].map(n=>btn(n,'mineTab',mode===n?'active':'',`data-value="${n}" role="tab" aria-selected="${n===mode}" aria-pressed="${n===mode}"`)).join('')}</div></div><div class="mine-list">${ids.length?ids.map(id=>{
 const [base,body]=id.split('@');const d=get(base);if(!d)return '';if(mode==='逻辑收藏')return a(`<span><strong>${questionTitle(d)}</strong><small>${e(bodyNames(d)[validBody(d,body)])} · 逻辑链</small></span><i>↗</i>`,'#/logic/'+id,'mine-link');
 if(mode==='写作草稿')return `<div class="mine-draft">${a(`<span><strong>${questionTitle(d)}</strong><small>${e(saved.drafts[id].slice(0,85))}</small></span>`,'#/task/'+id+'/write','mine-link')}<button type="button" class="btn small subtle" data-act="exportDraft" data-id="${e(id)}">交给老师批改</button></div>`;
 return row(d);}).join(''):emptyView('这里还没有'+mode,'喜欢的题目可以点书签；写作草稿会随输入自动保存。',a('去题库选题','#/','btn forest'))}</div></div>`;
}
export function info(){
 openModal('练习室使用说明',`<div class="guide-section"><span class="section-kicker"><span></span> MODEL ANSWER</span><h3>读双色范文</h3><p><span class="fixed-key">深蓝表示固定句式</span>，<span class="fill-key">朱红下划线表示本题填充</span>。点选朱红部分可查看它在段落中的作用。两版模板共用你的填空记录。</p></div><div class="guide-section"><span class="section-kicker"><span></span> LANGUAGE BANK</span><h3>查表达</h3><p>大作文可以按话题和论证用途找搭配。小作文可以按图表写作场景查句式，或按词性比较近义词。</p></div><div class="guide-section"><span class="section-kicker"><span></span> SELF CHECK</span><h3>核对自己的作文</h3><p>大作文至少写 250 词，检查是否回应了每个问题、立场是否贯穿全文。小作文至少写 150 词，核对概述、比较对象和图中的关键信息。两项任务都可以从衔接、词汇和语法复查。</p></div><div class="guide-section"><span class="section-kicker"><span></span> TIMED WRITING</span><h3>限时写作</h3><p>宽屏时题目在左、作文在右，两侧可分别滚动。可重置计时、自定义时长、关闭拼写检查，并把作文导出给老师批改。</p></div>`,'guide-dialog');
}
export {openExportModal};
