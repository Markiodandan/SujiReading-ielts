import {saved,persist,get,e,notify,openModal,replaceSaved,STORE_KEY} from './ui.js';
import {isChart,wordCount} from './model.js';

const stamp=()=>{
 const d=new Date();
 const p=n=>String(n).padStart(2,'0');
 return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fileStamp=()=>stamp().replace(/[: ]/g,'-');
function download(name,blob){
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),800);
}
export function defaultDuration(d){return (isChart(d)?20:40)*60;}
export function timerRecord(d){
 const t=saved.timers[d.id]||{};
 const duration=Number(t.duration)>0?Number(t.duration):defaultDuration(d);
 return {duration,left:t.left,end:t.end,spent:Number(t.spent)||0,startedAt:t.startedAt||0};
}
export function remaining(d){
 const t=timerRecord(d);
 return t.end?Math.max(0,Math.ceil((t.end-Date.now())/1000)):(t.left??t.duration);
}
export function timeSpent(d){
 const t=timerRecord(d);
 if(t.end)return Math.max(0,t.duration-remaining(d));
 if(typeof t.left==='number')return Math.max(0,t.duration-t.left);
 return t.spent||0;
}
export function formatSpent(sec){
 const n=Math.max(0,Math.round(sec||0));
 const m=Math.floor(n/60),s=n%60;
 return m?`${m} 分 ${String(s).padStart(2,'0')} 秒`:`${s} 秒`;
}
function promptText(d){return d.november?.prompt||d.prompt;}
function homeworkFields(d,text,name){
 const chart=isChart(d);
 return {
  name:String(name||saved.prefs.studentName||'').trim(),
  title:d.title,
  task:chart?'Task 1 小作文':'Task 2 大作文',
  type:d.type,
  prompt:promptText(d),
  promptZh:d.q||d.promptZh||'',
  words:wordCount(text),
  min:chart?150:250,
  spent:formatSpent(timeSpent(d)),
  date:stamp(),
  essay:String(text||'').trim()
 };
}
function txtBody(f){
 return [
  '壹名教育 · IELTS PRACTICE CENTER',
  '雅思写作练习室 · 作业提交',
  '',
  f.name?`学生姓名：${f.name}`:'学生姓名：',
  `日期：${f.date}`,
  `题目：${f.title}`,
  `任务：${f.task} · ${f.type}`,
  `字数：${f.words} / ${f.min}`,
  `用时：${f.spent}`,
  '',
  '【题目】',
  f.prompt,
  f.promptZh?`\n【中文题意】\n${f.promptZh}`:'',
  '',
  '【学生作文】',
  f.essay||'（尚未写作）',
  ''
 ].filter((line,i,arr)=>line!==''||arr[i-1]!=='').join('\n');
}
function htmlBody(f){
 const escHtml=s=>e(s).replace(/\n/g,'<br>');
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${e(f.title)} · 壹名教育</title>
 <style>
  body{font-family:"Songti SC","Noto Serif CJK SC",Georgia,serif;color:#111;max-width:760px;margin:32px auto;padding:0 24px;line-height:1.7}
  h1{font-size:22px;margin:0 0 4px} .sub{color:#666;font-size:13px;letter-spacing:.12em;text-transform:uppercase}
  hr{border:0;border-top:2px solid #111;margin:16px 0}
  .meta{font-size:14px} .prompt{font-family:Georgia,serif;font-size:16px}
  .essay{white-space:pre-wrap;font-family:Georgia,serif;font-size:16px;border-top:1px solid #ccc;padding-top:12px}
 </style></head><body>
 <div class="sub">YIMING EDUCATION · IELTS PRACTICE CENTER</div>
 <h1>壹名教育 · 雅思写作作业</h1>
 <hr>
 <p class="meta">${f.name?`学生姓名：${escHtml(f.name)}<br>`:''}日期：${escHtml(f.date)}<br>题目：${escHtml(f.title)}<br>任务：${escHtml(f.task)} · ${escHtml(f.type)}<br>字数：${f.words} / ${f.min}<br>用时：${escHtml(f.spent)}</p>
 <h2>题目</h2><p class="prompt">${escHtml(f.prompt)}</p>
 ${f.promptZh?`<p>${escHtml(f.promptZh)}</p>`:''}
 <h2>学生作文</h2><div class="essay">${escHtml(f.essay||'（尚未写作）')}</div>
 </body></html>`;
}
export function exportHomework(id,format,name){
 const d=get(id);if(!d){notify('找不到这道题的草稿。');return;}
 const text=saved.drafts[id]||'';
 if(name!==undefined){saved.prefs.studentName=String(name||'').trim();persist();}
 const f=homeworkFields(d,text,saved.prefs.studentName);
 const base=`壹名教育-${d.id}-${fileStamp()}`;
 if(format==='txt')download(base+'.txt',new Blob([txtBody(f)],{type:'text/plain;charset=utf-8'}));
 else if(format==='print'){
  const w=window.open('','_blank');
  if(!w){notify('浏览器拦截了打印窗口，请允许弹出窗口后重试。');return;}
  w.document.write(htmlBody(f));w.document.close();w.focus();w.print();
 }else download(base+'.doc',new Blob(['\ufeff',htmlBody(f)],{type:'application/msword'}));
 notify(format==='print'?'已打开打印视图':'作业已导出');
}
export function openExportModal(id){
 const d=get(id);if(!d)return;
 const name=saved.prefs.studentName||'';
 openModal('交给老师批改',`<p class="export-lead">导出「${e(d.title)}」的作文，含题目、字数、用时和日期。</p>
  <label class="input-label" for="studentName">学生姓名（可选）</label>
  <input class="small-input" id="studentName" maxlength="40" value="${e(name)}" placeholder="填写后会记在本机">
  <div class="export-actions">
   <button type="button" class="btn forest" data-act="exportDoc" data-id="${e(id)}">下载 Word（.doc）</button>
   <button type="button" class="btn subtle" data-act="exportTxt" data-id="${e(id)}">下载纯文本（.txt）</button>
   <button type="button" class="btn subtle" data-act="exportPrint" data-id="${e(id)}">打印 / PDF</button>
  </div>`);
}
export function backupAll(){
 const payload={app:'yiming-writing-studio',sourceKey:STORE_KEY,version:1,exportedAt:new Date().toISOString(),data:saved};
 download(`壹名教育-写作备份-${fileStamp()}.json`,new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 notify('备份已导出');
}
export async function restoreFromFile(file){
 if(!file)return;
 try{
  const raw=JSON.parse(await file.text());
  const data=raw&&raw.data&&typeof raw.data==='object'?raw.data:raw;
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('bad');
  if(!('drafts' in data||'stars' in data||'recent' in data||'blanks' in data))throw new Error('bad');
  if(!confirm('导入将覆盖当前浏览器中的草稿、收藏和练习记录。确定恢复这份备份吗？'))return;
  replaceSaved(data);
  notify('备份已恢复');
  location.reload();
 }catch{
  notify('无法读取这份备份，请确认是本练习室导出的 JSON 文件。');
 }
}
