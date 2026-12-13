const $ = (s) => document.querySelector(s);
const STORAGE_KEY = 'yearlight-moments-v1';
let moments = loadMoments();
const icons = {Milestone:'✳',Launch:'↗',Learning:'◒',People:'◎',Experiment:'⌁',Challenge:'△'};
function loadMoments(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(moments));renderMoments()}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderMoments(){
  const list=$('#momentsList'); $('#entryCount').textContent=`${moments.length} moment${moments.length===1?'':'s'} captured`;
  $('#progressBar').style.width=`${Math.min(100,moments.length/8*100)}%`;
  $('#generateBtn').disabled=moments.length<3;
  $('#momentHint').textContent=moments.length?`${moments.length} pieces of your story so far.`:'Your story starts here.';
  if(!moments.length){list.innerHTML=`<div class="empty-state"><div class="empty-icon">✳</div><b>A blank page is a beginning.</b><p>Add a moment, or load the sample year to see what a finished yearbook can look like.</p><button id="emptyDemo" type="button" class="sample-btn">Load a sample year ↗</button></div>`;$('#emptyDemo').onclick=loadSample;return}
  list.innerHTML=moments.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(m=>`<div class="moment-item"><div class="moment-type">${icons[m.type]||'✳'}</div><div class="moment-copy"><b>${escapeHTML(m.title)}</b><small>${escapeHTML(m.type)}${m.detail?' · '+escapeHTML(m.detail.slice(0,95))+(m.detail.length>95?'…':''):''}</small></div><time class="moment-date">${escapeHTML(m.date)}</time><button class="remove-moment" data-id="${m.id}" aria-label="Remove ${escapeHTML(m.title)}">×</button></div>`).join('');
  list.querySelectorAll('.remove-moment').forEach(b=>b.addEventListener('click',()=>{moments=moments.filter(m=>m.id!==b.dataset.id);save()}));
}
function scrollStudio(){ $('#studio').scrollIntoView({behavior:'smooth'});setTimeout(()=>$('#momentTitle').focus({preventScroll:true}),650) }
['#topStart','#heroStart','#bottomStart'].forEach(s=>$(s).addEventListener('click',scrollStudio));
$('#momentForm').addEventListener('submit',e=>{e.preventDefault();const title=$('#momentTitle').value.trim();if(!title)return;moments.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),title,date:$('#momentDate').value,type:$('#momentType').value,detail:$('#momentDetail').value.trim()});save();$('#momentForm').reset();$('#momentDate').value='2026-06';$('#momentTitle').focus();$('#statusMessage').textContent='Moment added. Keep going — the small details count.';});
$('#clearMoments').addEventListener('click',()=>{if(!moments.length)return;if(confirm('Clear every moment from this browser?')){moments=[];save();$('#report').classList.add('hidden');$('#statusMessage').textContent='Your workspace is clear.'}});
const sample=[
 ['Shipped the first version of our client portal','2026-02','Launch','Moved client updates out of scattered messages and into one shared place.'],
 ['Ran our first customer feedback sessions','2026-03','People','Spoke with 8 customers and learned that onboarding was the biggest point of friction.'],
 ['Cut weekly admin work with a simple automation','2026-04','Milestone','A repeatable workflow gave the team back several hours each week.'],
 ['Tested a new onboarding sequence','2026-05','Experiment','The shorter welcome flow helped new users reach their first success sooner.'],
 ['Documented the process we kept explaining','2026-06','Learning','Turned recurring answers into a practical internal guide.'],
 ['Welcomed two new collaborators','2026-07','People','Added design and operations support and made ownership clearer.'],
 ['Paused a feature that was not solving the real problem','2026-08','Challenge','Used customer feedback to stop polishing the wrong thing and refocus.'],
 ['Launched the refreshed experience','2026-10','Launch','Brought the portal, onboarding and help content into a more consistent experience.'],
 ['Closed the year with a clearer operating rhythm','2026-12','Milestone','Set a monthly review habit and agreed on three priorities for the next cycle.']
];
function loadSample(){moments=sample.map((x,i)=>({id:'sample-'+i,title:x[0],date:x[1],type:x[2],detail:x[3]}));save();$('#statusMessage').textContent='Sample year loaded. Edit or remove anything before generating.';}
$('#sampleButton').addEventListener('click',loadSample);$('#emptyDemo').addEventListener('click',loadSample);$('#tryDemo').addEventListener('click',()=>{loadSample();scrollStudio()});
function bullets(id,items){$(id).innerHTML=(Array.isArray(items)?items:[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')||'<li>No clear pattern surfaced from the notes provided.</li>'}
function showReport(r){
 $('#reportTitle').innerHTML=`${escapeHTML(r.titleLine||'A year of')}<br><em>${escapeHTML(r.titleEmphasis||'real distance.')}</em>`;
 $('#reportIntro').textContent=r.introduction||'';$('#reportMomentCount').textContent=String(moments.length).padStart(2,'0');$('#reportTheme').textContent=r.throughLineTitle||'The through-line';$('#reportNarrative').textContent=r.throughLine||'';$('#reportStandout').textContent=r.standoutTitle||'The standout moment';$('#reportStandoutWhy').textContent=r.standoutWhy||'';
 bullets('#reportLessons',r.lessons);bullets('#reportNext',r.nextBets);
 $('#reportTimeline').innerHTML=moments.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(m=>`<div class="timeline-row"><time>${escapeHTML(m.date)}</time><div><b>${escapeHTML(m.title)}</b><p>${escapeHTML(m.detail||m.type)}</p></div></div>`).join('');
 $('#report').classList.remove('hidden');$('#report').scrollIntoView({behavior:'smooth'});
}
$('#generateBtn').addEventListener('click',async()=>{
 if(moments.length<3)return;const btn=$('#generateBtn');btn.disabled=true;btn.textContent='Finding the through-line…';$('#statusMessage').className='status-message';$('#statusMessage').textContent='Your notes are being shaped into a yearbook. This can take a few seconds.';
 try{const res=await fetch('/.netlify/functions/generate-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year:'2026',moments:moments.map(({title,date,type,detail})=>({title,date,type,detail}))})});const data=await res.json();if(!res.ok)throw new Error(data.error||'The yearbook could not be generated.');showReport(data);$('#statusMessage').textContent='Your yearbook is ready. Keep it, print it, or make changes to your moments.';}
 catch(err){$('#statusMessage').className='status-message error';$('#statusMessage').textContent=err.message.includes('fetch')?'The AI service is not connected yet. Deploy this project to Netlify on a credit-based plan, then try again.':err.message;}
 finally{btn.disabled=moments.length<3;btn.innerHTML='Generate my yearbook <span>↗</span>';}
});
$('#printReport').addEventListener('click',()=>window.print());$('#editYear').addEventListener('click',scrollStudio);
renderMoments();
