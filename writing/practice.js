import {db,state,saved,get,e,icon,btn,a,notify,persist,questionTitle,sectionHead} from './ui.js';
import {chain,bilingual,validBody,bodyNames} from './model.js';

let logicTabSlide=null;
let logicTabAnimating=false;
const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const padStep=n=>String(n).padStart(2,'0');

function placeIndicator(rail,indicator,box,animate){
 const apply=()=>{
  indicator.style.width=box.w+'px';
  indicator.style.transform='translateX('+box.x+'px)';
 };
 if(!animate||reduceMotion()){
  indicator.style.transition='none';
  apply();
  indicator.getBoundingClientRect();
  indicator.style.transition='';
  return;
 }
 apply();
}

export function logicTabSlideBox(){return logicTabSlide;}

export function syncLogicTabs({animate=false,from=null}={}){
 const rail=document.querySelector('.logic-tabs');
 const indicator=rail?.querySelector('.logic-tab-indicator');
 const active=rail?.querySelector('a.active, a[aria-current="page"]');
 if(!rail||!indicator||!active)return;
 if(logicTabAnimating&&!animate)return;
 const railBox=rail.getBoundingClientRect();
 const btnBox=active.getBoundingClientRect();
 const next={x:btnBox.left-railBox.left,w:btnBox.width};
 if(animate&&from&&!reduceMotion()){
  logicTabAnimating=true;
  placeIndicator(rail,indicator,from,false);
  requestAnimationFrame(()=>{
   placeIndicator(rail,indicator,next,true);
   clearTimeout(syncLogicTabs.timer);
   syncLogicTabs.timer=setTimeout(()=>{logicTabAnimating=false;},460);
  });
 }else placeIndicator(rail,indicator,next,false);
 logicTabSlide=next;
}

function stepKind(i,gapIndex,total){
 if(i===gapIndex)return 'exercise';
 if(i===0)return 'anchor';
 if(i===total-1)return 'close';
 return 'flow';
}

function chainStep(item,i,gapIndex,total){
 const kind=stepKind(i,gapIndex,total);
 return `<li class="logic-step is-${kind}"><span class="logic-node" aria-hidden="true">${padStep(i+1)}</span><div class="logic-step-card"><span class="step-pill">${e(item[0])}</span><p>${e(item[1])}</p></div></li>`;
}

function exerciseStep(gap,i,hint,key,answer,show,done,reference){
 const status=done?'已练习':answer.trim()?'已自动保存':'自动保存';
 return `<li class="logic-step is-exercise"><span class="logic-node" aria-hidden="true">${padStep(i+1)}</span><div class="logic-exercise">
  <div class="logic-exercise-head"><span class="step-pill">自己补一步 · ${e(gap[0])}</span><span class="logic-save-status" data-done="${done?'1':'0'}">${status}</span></div>
  <label class="logic-exercise-label" for="logicAnswer">${e(hint)}</label>
  <textarea id="logicAnswer" rows="4" placeholder="先写中文也可以…" data-key="${key}">${e(answer)}</textarea>
  <div class="logic-action">${btn(show?'收起参考思路':'查看参考思路','revealLogic','btn warm logic-reveal',`aria-expanded="${show}" aria-controls="logicReference"`)}</div>
  <div class="logic-reference${show?' is-open':''}" id="logicReference"><div class="logic-reference-inner"><div class="reference-answer"><b>一种写法</b><p>${e(gap[1])}</p><p class="english" lang="en">${e(reference)}.</p></div></div></div>
 </div></li>`;
}

export function logic(d, requested) {
 const body = validBody(d,requested), labels = bodyNames(d);
 const steps = chain(d,body), gapIndex = body===0 ? 1 : 2, gap = steps[gapIndex];
 const hint = ['什么具体情况会让这个结果发生？','什么样的具体场景能支持这个论点？','即使承认上面的顾虑，你的判断为什么仍然成立，或需要怎样调整？'][body];
 const reference = bilingual([d.a[1],d.b[4],d.r?.[3]][body]).en.replace(/^[a-z]/,c=>c.toUpperCase());
 const key = d.id+'@'+body, answer=saved.logicAnswers[key]||'';
 const show = state.logicRevealed, done=!!saved.attempts[key];
 const check = body===2 ? '把你的回应与题干对照。它是否解释了哪种情形会改变结论，或怎样减轻对方指出的问题？' : d.transfer;
 const tabCount=labels.length;
 return `<div class="shell secondary-page logic-page">${sectionHead({index:'02',eyebrow:'LOGIC PRACTICE',title:'补一条逻辑链',subtitle:'从一个抽象观点往下追问，写出中间真正发生的事。'})}<div class="logic-page-grid"><section class="logic-work"><div class="logic-chooser"><label class="chooser-label">练习题目<select id="logicSelect" data-body="${body}">${db.essays.map(x=>`<option value="${x.id}" ${d.id===x.id?'selected':''}>${e(x.title)}</option>`).join('')}</select></label>${btn(icon('shuffle',17)+'换一题','shuffleLogic','btn subtle')}</div>
 <div class="logic-block"><div class="logic-block-title"><div><div class="section-kicker"><span></span> TASK 2 <i></i> ${e(d.type)} · ${e(d.topic)}</div><h2>${questionTitle(d)}</h2></div>${btn(icon('bookmark',18),'starLogic','icon-btn logic-star'+(saved.logicStars[key]?' on':''),`aria-label="收藏本条逻辑链" aria-pressed="${!!saved.logicStars[key]}"`)}</div>
 <div class="logic-switch"><div class="logic-tabs" role="tablist" aria-label="选择段落" style="--logic-tab-count:${tabCount}"><span class="logic-tab-indicator" aria-hidden="true"></span>${labels.map((label,i)=>`<a class="logic-tab${body===i?' active':''}" href="#/logic/${d.id}@${i}" role="tab" aria-selected="${body===i}"${body===i?' aria-current="page"':''}>${e(label)}</a>`).join('')}</div></div>
 <ol class="logic-chain">${steps.map((item,i)=>i===gapIndex?exerciseStep(gap,i,hint,key,answer,show,done,reference):chainStep(item,i,gapIndex,steps.length)).join('')}</ol></div></section>
 <aside><section class="panel logic-check"><div class="panel-heading">${icon('bulb',18)}<h3>检查这一步</h3></div><p>${e(check)}</p>${a('对照完整范文','#/task/'+d.id,'btn soft wide')}</section><section class="panel logic-prompt"><div class="panel-heading">${icon('book',18)}<h3>英文题干</h3></div><p class="english">${e(d.prompt)}</p></section></aside></div></div>`;
}

function currentLogic(path){
 const [id,raw]=String(path[1]||'').split('@');
 const found=get(id),d=found&&db.essays.includes(found)?found:db.essays[0];
 const body=validBody(d,raw),key=d.id+'@'+body;
 return {d,body,key};
}

function paintReveal(show){
 const panel=document.querySelector('#logicReference');
 const button=document.querySelector('[data-act="revealLogic"]');
 if(panel)panel.classList.toggle('is-open',show);
 if(button){
  button.textContent=show?'收起参考思路':'查看参考思路';
  button.setAttribute('aria-expanded',String(show));
 }
}

export function handlePractice(action,el,path,render){
 if(path[0]!=='logic')return false;
 const {d,body,key}=currentLogic(path);
 if(action==='revealLogic'){
  state.logicRevealed=!state.logicRevealed;
  if(state.logicRevealed&&saved.logicAnswers[key]?.trim())saved.attempts[key]=true;
  persist();
  if(document.querySelector('#logicReference')){
   paintReveal(state.logicRevealed);
   const status=document.querySelector('.logic-save-status');
   if(status&&saved.attempts[key]){status.textContent='已练习';status.dataset.done='1';}
   return true;
  }
  render();
  return true;
 }
 if(action==='starLogic'){if(saved.logicStars[key])delete saved.logicStars[key];else saved.logicStars[key]=true;persist();notify(saved.logicStars[key]?'已收藏这条逻辑链':'已移出收藏');render();return true;}
 if(action==='shuffleLogic'){
  const others=db.essays.filter(v=>v.id!==d.id&&validBody(v,body)===body);
  if(others.length) location.hash='#/logic/'+others[Math.floor(Math.random()*others.length)].id+'@'+body;
  return true;
 }
 return false;
}

export function logicInput(el){
 if(el.id!=='logicAnswer')return false;
 saved.logicAnswers[el.dataset.key]=el.value;
 persist();
 const status=document.querySelector('.logic-save-status');
 if(status&&status.dataset.done!=='1')status.textContent=el.value.trim()?'已自动保存':'自动保存';
 return true;
}
