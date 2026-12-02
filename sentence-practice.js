'use strict';
(function(){
const $=id=>document.getElementById(id);
const site=document.body.dataset.site||"english";
const japanese=site==="japanese";
const language=japanese?"ja-JP":"en-US";
const storageKey="ym782-"+site+"-sentence-practice-v1";
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let data=null,frames=[],currentId="",visibleFrames=[],selected=[];
let progress={mastered:[],completed:[],attempts:{}};
try{const saved=JSON.parse(localStorage.getItem(storageKey)||"{}");if(saved&&typeof saved==="object"){progress.mastered=Array.isArray(saved.mastered)?saved.mastered:[];progress.completed=Array.isArray(saved.completed)?saved.completed:[];progress.attempts=saved.attempts&&typeof saved.attempts==="object"?saved.attempts:{}}}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(progress))}catch{$("notice").textContent="浏览器无法保存学习记录；本次练习仍可继续。"}}
function replaceSlots(source,getValue){return String(source||"").replace(/\{(\d+)\}/g,(_,n)=>getValue(Number(n))??"")}
function getSelected(frame){return (frame.slots||[]).map((slot,i)=>slot.options[Math.min(selected[i]||0,slot.options.length-1)]||slot.options[0])}
function translation(frame,choices){return replaceSlots(frame.translationTemplate,i=>choices[i]?.zh||"")}
function sentenceText(frame,choices){return replaceSlots(frame.template,i=>choices[i]?.text||"")}
function readingText(frame,choices){return replaceSlots(frame.readingTemplate,i=>choices[i]?.reading||"")}
function renderStats(){
$("total").textContent=frames.length;
$("mastered").textContent=progress.mastered.length;
$("completed").textContent=progress.completed.length;
$("remaining").textContent=Math.max(0,frames.length-progress.mastered.length);
}
function filtered(){
const q=$("search").value.trim().toLowerCase(),cat=$("category").value,lev=$("level").value;
return frames.filter(f=>(cat==="all"||f.category===cat)&&(lev==="all"||f.level===lev)&&(!q||[f.pattern,f.template,f.translationTemplate,f.category,f.note,...(f.slots||[]).flatMap(s=>s.options.flatMap(o=>[o.text,o.reading,o.zh]))].join(" ").toLowerCase().includes(q)));
}
function renderList(){
visibleFrames=filtered();
if(!visibleFrames.some(f=>f.id===currentId))currentId=visibleFrames[0]?.id||"";
$("resultCount").textContent="找到 "+visibleFrames.length+" 个句型";
$("frameList").innerHTML=visibleFrames.map(f=>'<button type="button" class="lesson frame-list-item '+(f.id===currentId?"selected":"")+'" data-id="'+esc(f.id)+'"><span class="frame-meta"><span class="badge">'+esc(f.level)+'</span><span class="badge">'+esc(f.category)+'</span></span><strong>'+esc(f.pattern)+'</strong><small>'+esc(f.translationTemplate)+'</small>'+(progress.mastered.includes(f.id)?'<span class="frame-status">✓ 已掌握</span>':"")+'</button>').join("")||'<p class="empty">没有找到匹配的句型，请调整搜索条件。</p>';
$("frameList").querySelectorAll("[data-id]").forEach(btn=>btn.addEventListener("click",()=>{currentId=btn.dataset.id;renderList();renderDetail()}));
}
function renderDetail(){
const frame=frames.find(f=>f.id===currentId);
if(!frame){$("detail").innerHTML='<p class="empty">请先选择一个句型。</p>';return}
selected=(frame.slots||[]).map(()=>0);
const slots=(frame.slots||[]).map((slot,i)=>'<label class="slot-field">'+esc(slot.name||("替换部分 "+(i+1)))+'<select data-slot="'+i+'">'+slot.options.map((o,j)=>'<option value="'+j+'">'+esc(o.text)+' — '+esc(o.zh)+'</option>').join("")+'</select></label>').join("");
$("detail").innerHTML='<span class="badge">'+esc(frame.level)+' · '+esc(frame.category)+'</span><h2>'+esc(frame.pattern)+'</h2><section class="practice-prompt"><strong>中文提示</strong><p>'+esc(frame.translationTemplate.replace(/\{\d+\}/g,"……"))+'</p><p class="muted">'+esc(frame.note||"先自己说，再选择词块组合句子。")+'</p></section><p class="practice-pattern">句型框架：'+esc(frame.pattern)+'</p><div class="slot-grid">'+slots+'</div><div class="practice-actions"><button class="primary" id="build" type="button">生成句子</button><button class="secondary" id="shuffle" type="button">随机替换</button><button class="secondary" id="speak" type="button">朗读句子</button><button class="secondary" id="next" type="button">下一句型</button><button class="secondary" id="master" type="button">'+(progress.mastered.includes(frame.id)?"取消掌握":"我已掌握")+'</button></div><section class="preview-card" id="preview" hidden></section><p class="muted">练习次数：'+(progress.attempts[frame.id]||0)+(progress.mastered.includes(frame.id)?' · <span class="mastered-state">已掌握</span>':"")+'</p>';
$("detail").querySelectorAll("[data-slot]").forEach(sel=>sel.addEventListener("change",()=>{selected[Number(sel.dataset.slot)]=Number(sel.value);if(!$("preview").hidden)renderPreview(frame)}));
$("build").addEventListener("click",()=>{progress.completed=Array.from(new Set(progress.completed.concat(frame.id)));progress.attempts[frame.id]=(progress.attempts[frame.id]||0)+1;save();renderStats();renderPreview(frame)});
$("shuffle").addEventListener("click",()=>{selected=(frame.slots||[]).map(slot=>Math.floor(Math.random()*slot.options.length));$("detail").querySelectorAll("[data-slot]").forEach(sel=>sel.value=String(selected[Number(sel.dataset.slot)]));renderPreview(frame)});
$("speak").addEventListener("click",()=>speak(frame));
$("next").addEventListener("click",nextFrame);
$("master").addEventListener("click",()=>{if(progress.mastered.includes(frame.id))progress.mastered=progress.mastered.filter(id=>id!==frame.id);else progress.mastered.push(frame.id);save();renderStats();renderList();renderDetail()});
}
function renderPreview(frame){
const choices=getSelected(frame);
const text=sentenceText(frame,choices);
const translationText=translation(frame,choices);
const preview=$("preview");
let sentenceHtml;
if(japanese){sentenceHtml=replaceSlots(frame.rubyTemplate||frame.template,i=>choices[i]?.ruby||esc(choices[i]?.text||""))}
else{sentenceHtml=esc(text)}
const reading=japanese?'<div class="sentence-reading">'+esc(readingText(frame,choices))+'</div>':"";
preview.hidden=false;
preview.innerHTML='<div class="sentence-output" lang="'+language+'">'+sentenceHtml+'</div>'+reading+'<div class="sentence-translation"><strong>中文释义</strong><p>'+esc(translationText)+'</p></div><p class="device-note">发音：浏览器／设备语音（非真人录音）</p>';
progress.completed=Array.from(new Set(progress.completed.concat(frame.id)));save();renderStats();
}
function speak(frame){
const choices=getSelected(frame),text=sentenceText(frame,choices);
if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){$("notice").textContent="当前浏览器不支持语音朗读。";return}
window.speechSynthesis.cancel();
const utterance=new SpeechSynthesisUtterance(text);utterance.lang=language;utterance.rate=.88;
window.speechSynthesis.speak(utterance);
}
function nextFrame(){
if(!visibleFrames.length)return;
const i=visibleFrames.findIndex(f=>f.id===currentId);
currentId=visibleFrames[(i+1+visibleFrames.length)%visibleFrames.length].id;
renderList();renderDetail();
}
$("search").addEventListener("input",()=>{renderList();renderDetail()});
$("category").addEventListener("change",()=>{renderList();renderDetail()});
$("level").addEventListener("change",()=>{renderList();renderDetail()});
Promise.all(["./sentence-frames.json","./sentence-frames-extra.json"].map(url=>fetch(url).then(r=>{if(!r.ok)throw new Error(url+" HTTP "+r.status);return r.json()}))).then(datasets=>{
data=datasets[0];frames=datasets.flatMap(json=>Array.isArray(json.frames)?json.frames:[]);
const categories=Array.from(new Set(frames.map(f=>f.category))).sort();
categories.forEach(c=>$("category").insertAdjacentHTML("beforeend",'<option value="'+esc(c)+'">'+esc(c)+'</option>'));
const levels=Array.from(new Set(frames.map(f=>f.level)));if(japanese){const order=["N5","N4","N3前","N3","N2","N1"];levels.sort((a,b)=>order.indexOf(a)-order.indexOf(b))}else{levels.sort()}
levels.forEach(l=>$("level").insertAdjacentHTML("beforeend",'<option value="'+esc(l)+'">'+esc(l)+'</option>'));
$("total").textContent=frames.length;$("notice").textContent="已载入 "+frames.length+" 个句型框架。";
renderStats();renderList();renderDetail();
}).catch(error=>{$("notice").textContent="句型数据加载失败："+error.message+"。请稍后刷新页面。";$("detail").innerHTML='<p class="empty">暂时无法读取句型数据。</p>'});
})();