import {icon} from './icons.js';
import {isChart} from './model.js';
export {icon};
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const e=esc;
export const btn=(label,act,cls='',opts='')=>`<button type="button" class="${cls}" data-act="${act}" ${opts}>${label}</button>`;
export const a=(label,url,cls='')=>`<a class="${cls}" href="${esc(url)}">${label}</a>`;
export const STORE_KEY='ruby-writing-studio-1';
const empty={edition:'full',stars:{},drafts:{},blanks:{},logicAnswers:{},logicStars:{},recent:[],checks:{},timers:{},attempts:{},prefs:{spellcheck:false,fontSize:'md',studentName:'',chartCollapsed:false}};
function clone(v){return JSON.parse(JSON.stringify(v));}
function normalize(record={}){
 const next=Object.fromEntries(Object.entries(empty).map(([k,v])=>[k,record[k]??clone(v)]));
 next.prefs={...clone(empty.prefs),...(record.prefs&&typeof record.prefs==='object'?record.prefs:{})};
 if(!['sm','md','lg'].includes(next.prefs.fontSize))next.prefs.fontSize='md';
 next.prefs.spellcheck=!!next.prefs.spellcheck;
 next.prefs.chartCollapsed=!!next.prefs.chartCollapsed;
 next.prefs.studentName=String(next.prefs.studentName||'');
 return next;
}
function load(){try{return normalize(JSON.parse(localStorage.getItem(STORE_KEY)||'{}'));}catch{return normalize();}}
export const saved=load();
let storageIssue=false;
export function persist(){try{localStorage.setItem(STORE_KEY,JSON.stringify(saved));}catch{if(!storageIssue){storageIssue=true;notify('浏览器暂时无法保存记录，当前页面仍可继续练习。');}}}
export function replaceSaved(record){
 const next=normalize(record);
 for(const k of Object.keys(empty))saved[k]=next[k];
 persist();
}
export const db={essays:[],charts:[]};
export const state={bank:2,collection:'',type:'',topic:'',search:'',page:1,per:9,detailId:'',tab:'read',selected:'',translated:{},phraseOpen:{},phraseMore:false,openHint:false,readZh:false,showReview:false,logicBody:0,highlight:null,logicRevealed:false,handLane:'topics',handGroup:'教育',handQuery:'',handRole:'',handLimit:24,mine:'收藏题目',tabMotion:false,tabFrom:null,logicTabMotion:false,logicTabFrom:null};
export const all=()=>[...db.essays,...db.charts];
export const get=id=>db.essays.find(x=>x.id===id)||db.charts.find(x=>x.id===id);
export function notify(msg){const n=document.querySelector('#notice');if(!n)return;n.textContent=msg;n.classList.add('visible');clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.classList.remove('visible'),1900);}
export function navigate(path){if(location.hash===path)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=path;}
export const route=()=>decodeURI(location.hash.replace(/^#\/?/,'')).split('?')[0].split('/').filter(Boolean);
export function touch(d){saved.recent=[d.id,...saved.recent.filter(x=>x!==d.id)].slice(0,30);persist();}
export function mark(id){if(saved.stars[id])delete saved.stars[id];else saved.stars[id]=true;persist();notify(saved.stars[id]?'已加入收藏':'已移出收藏');}
export const bookButton=(d,inline=false)=>btn(icon('bookmark',inline?17:18)+(inline?' '+(saved.stars[d.id]?'已收藏':'收藏题目'):''),'star',(inline?'btn subtle':'star icon-btn')+(saved.stars[d.id]?' on':''),`data-id="${d.id}" aria-label="${saved.stars[d.id]?'取消收藏':'收藏'}${esc(d.title)}" aria-pressed="${!!saved.stars[d.id]}"`);
export const taskUrl=d=>'#/task/'+d.id;
export function openModal(title,content,cls=''){const m=document.querySelector('#modal');m.className=cls;m.setAttribute('aria-labelledby','dialog-title');m.innerHTML=`<div class="dialog-top"><h2 id="dialog-title">${esc(title)}</h2>${btn(icon('close'),'close','icon-btn','aria-label="关闭"')}</div><div class="dialog-body">${content}</div>`;if(!m.open)m.showModal();}
export const chartIcons={'折线图':'line','柱状图':'bars','饼图':'pie','表格':'table','混合图':'stack','地图':'map','流程图':'chain'};
const byTopic={'教育':['grad','olive'],'犯罪':['scales','plum'],'科技与媒体':['talk','blue'],'交通':['bus','peach'],'环境':['leaf','mint'],'政府':['scales','olive'],'工作':['brief','peach'],'文化艺术与旅游':['globe','plum'],'社会':['talk','blue'],'体育与休闲':['globe','mint']};
export function identity(d){return isChart(d)?[chartIcons[d.type],({'折线图':'mint','饼图':'peach','柱状图':'blue','表格':'olive','混合图':'plum','流程图':'mint','地图':'blue'})[d.type]]:byTopic[d.topic]||['book','olive'];}
export function positionLine(d) {
 const chart=isChart(d),label=chart?'写作方式':'范文立场';
 return `<span class="position-line"><span class="stance-pill${chart?' objective':''}"><span class="sr">${label}，</span>${esc(d.stance)}</span><span class="stance-judgment">${esc(d.stanceSummary)}</span></span>`;
}
export function questionTitle(d){
 return d.november ? `<span class="november-title">${esc(d.title)}</span>` : esc(d.title);
}
export function catalogIndex(d){
 if(state.collection==='november'&&d.november)return d.november.number;
 const list=isChart(d)?db.charts:db.essays;
 const i=list.findIndex(x=>x.id===d.id);
 return i>=0?i+1:0;
}
export function padIndex(n){return String(n).padStart(3,'0');}
export function sectionHead({index='01',eyebrow='IELTS WRITING ARCHIVE',title,subtitle='',asideRight=true}={}){
 return `<header class="archive-head"><div class="archive-head-main"><div class="archive-kicker"><b>${esc(index)}</b><span>${esc(eyebrow)}</span></div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div>${asideRight?`<div class="archive-head-side"><span>YIMING EDUCATION</span><small>日常积累 · 有效练习</small></div>`:''}</header>`;
}
export function row(d) {
 const chart=isChart(d);
 const topic=chart?d.mode:(d.tags?.includes('社交媒体')?'社交媒体':d.topic);
 const num=padIndex(catalogIndex(d));
 return `<article class="q-card"><a class="q-card-link" href="${taskUrl(d)}"><div class="q-card-top"><div class="q-card-tags"><span class="q-badge">${chart?'T1':'T2'}</span><span class="q-tag">${esc(d.type)}</span>${d.november?`<span class="q-tag">11 月 · ${d.november.number}</span>`:''}</div><b class="q-num">${num}</b></div><strong>${questionTitle(d)}</strong><span class="q-card-meta">${esc(topic)} · ${esc(d.stance)}</span><span class="q-card-go">进入练习 <i>↗</i></span></a>${bookButton(d)}</article>`;
}
export function emptyView(title,desc,cta=''){return `<div class="empty-view">${icon('book',29)}<strong>${esc(title)}</strong><p>${esc(desc)}</p>${cta}</div>`;}
export function highlightBox(ev){if(!ev?.rect||ev.rect.length!==4)return '';const [x,y,w,h]=ev.rect.map(v=>Math.min(1,Math.max(0,Number(v)))*100);return `<span class="chart-highlight" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></span>`;}
