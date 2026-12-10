<script>
{
// ================= núcleo =================
var APP_VER='1.02.00'; // súbelo junto con VERSION de sw.js
var $=function(id){return document.getElementById(id);};
function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function todayS(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function dayAdd(s,n){var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function dayDiff(a,b){var x=a.split('-'),y=b.split('-');return Math.round((new Date(+y[0],+y[1]-1,+y[2])-new Date(+x[0],+x[1]-1,+x[2]))/86400000);}
var DOW=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function fdate(s){var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);return DOW[d.getDay()]+' '+(+p[2])+' '+MES[+p[1]-1];}
function nz(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.,;:!¡¿?"'()]/g,' ').replace(/\s+/g,' ').trim();}
function segB(a,v,label,on,extra){return'<button class="seg" data-a="'+a+'" data-v="'+esc(v)+'" aria-pressed="'+(!!on)+'"'+(extra||'')+'>'+label+'</button>';}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}

var CURSOS=['1º ESO','2º ESO','3º ESO','4º ESO','1º Bachillerato','2º Bachillerato','Universidad / adulto'];
var NIVEL={
 '1º ESO':'Tiene unos 12-13 años. Usa frases cortas, vocabulario sencillo y ejemplos de la vida diaria. Define cada término nuevo la primera vez que aparezca.',
 '2º ESO':'Tiene unos 13-14 años. Usa un lenguaje claro y cercano, ejemplos cotidianos y define los términos nuevos.',
 '3º ESO':'Tiene unos 14-15 años. Usa un lenguaje claro y algo más técnico, con ejemplos y analogías. Define los términos clave de la materia.',
 '4º ESO':'Tiene unos 15-16 años. Aumenta el rigor: terminología propia de la materia, relaciones entre ideas y ejemplos bien elegidos.',
 '1º Bachillerato':'Tiene unos 16-17 años. Rigor académico, terminología precisa, relaciones causa-efecto y nivel preuniversitario.',
 '2º Bachillerato':'Tiene unos 17-18 años y prepara la PAU (EBAU). Rigor alto, precisión terminológica y respuestas con la estructura que se pide en el examen de acceso a la universidad.',
 'Universidad / adulto':'Es un adulto. Profundidad y rigor de nivel universitario.'};
var MATHS=/matem|f[ií]sica|qu[ií]mica|econom|tecnolog|estad[ií]st|dibujo t/i;
var SUBJ_DEF={eso:['Matemáticas','Lengua Castellana y Literatura','Inglés','Geografía e Historia','Biología y Geología','Física y Química'],bach:['Matemáticas','Lengua Castellana y Literatura','Inglés','Historia de España','Filosofía','Física','Química','Biología']};

var KEY='taller-estudio';
var st={v:1,theme:'auto',fs:100,easy:false,tour:'',key:'',model:'claude-sonnet-5-5',pid:'',profiles:[],data:{},tab:'hoy'};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv&&typeof sv==='object')for(var k0 in sv)st[k0]=sv[k0];}catch(e){}
if(!Array.isArray(st.profiles))st.profiles=[];if(!st.data||typeof st.data!=='object')st.data={};
if(['auto','light','dark'].indexOf(st.theme)<0)st.theme='auto';if([90,100,115,130].indexOf(st.fs)<0)st.fs=100;
if(!st.profiles.some(function(p){return p.id===st.pid;}))st.pid=st.profiles[0]?st.profiles[0].id:'';
var TABS_ID=['hoy','apuntes','practicar','repasar','plan','progreso'];if(TABS_ID.indexOf(st.tab)<0)st.tab='hoy';
var saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,250);}
function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){toast('No queda espacio para guardar. Haz una copia de seguridad y borra apuntes que no uses.');}}
function prof(){for(var i=0;i<st.profiles.length;i++)if(st.profiles[i].id===st.pid)return st.profiles[i];return null;}
function D(){
 var d=st.data[st.pid];if(!d)d=st.data[st.pid]={};
 ['subj','notes','cards','hist','err','exams','rec'].forEach(function(k){if(!Array.isArray(d[k]))d[k]=[];});
 ['con','days','ach','tutor','stats'].forEach(function(k){if(!d[k]||typeof d[k]!=='object'||Array.isArray(d[k]))d[k]={};});
 return d;
}
function subj(id){var s=D().subj;for(var i=0;i<s.length;i++)if(s[i].id===id)return s[i];return{id:'',name:'Sin asignatura',c:7};}
function note(id){var n=D().notes;for(var i=0;i<n.length;i++)if(n[i].id===id)return n[i];return null;}
function scol(s){return'var(--p'+((s.c||0)%7+1)+')';}
function isMath(sid){return MATHS.test(subj(sid).name);}

// ---------- almacén de textos (IndexedDB) ----------
var NB={},IDB=null,idbP=null;
function idb(){if(idbP)return idbP;idbP=new Promise(function(ok){try{var r=indexedDB.open(KEY,1);r.onupgradeneeded=function(){r.result.createObjectStore('n');};r.onsuccess=function(){IDB=r.result;ok(IDB);};r.onerror=function(){ok(null);};}catch(e){ok(null);}});return idbP;}
function nGet(id){
 if(NB[id])return Promise.resolve(NB[id]);
 return idb().then(function(db){return new Promise(function(ok){
  function fb(){var v=null;try{v=JSON.parse(localStorage.getItem(KEY+'-n-'+id)||'null');}catch(e){}ok(v);}
  if(!db){fb();return;}
  try{var r=db.transaction('n').objectStore('n').get(id);r.onsuccess=function(){if(r.result)ok(r.result);else fb();};r.onerror=fb;}catch(e){fb();}
 });}).then(function(v){v=v||{text:'',gen:{}};if(!v.gen)v.gen={};NB[id]=v;return v;});
}
function nPut(id,v){NB[id]=v;return idb().then(function(db){
 if(!db){try{localStorage.setItem(KEY+'-n-'+id,JSON.stringify(v));}catch(e){toast('No queda espacio para guardar este apunte.');}return;}
 try{db.transaction('n','readwrite').objectStore('n').put(v,id);}catch(e){}
});}
function nDel(id){delete NB[id];try{localStorage.removeItem(KEY+'-n-'+id);}catch(e){}return idb().then(function(db){if(db)try{db.transaction('n','readwrite').objectStore('n').delete(id);}catch(e){}});}

// ---------- librerías ----------
var CDN='https://cdnjs.cloudflare.com/ajax/libs/',LIBP={};
var LIBS={katex:[CDN+'KaTeX/0.16.9/katex.min.js',CDN+'KaTeX/0.16.9/contrib/auto-render.min.js'],pdf:[CDN+'pdf.js/3.11.174/pdf.min.js'],docx:[CDN+'mammoth/1.6.0/mammoth.browser.min.js'],math:[CDN+'mathjs/12.4.2/math.min.js']};
function script(u){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){ko(new Error('No pude cargar una librería necesaria. ¿Tienes conexión?'));};document.head.appendChild(s);});}
function lib(n){if(!LIBP[n]){LIBP[n]=LIBS[n].reduce(function(p,u){return p.then(function(){return script(u);});},Promise.resolve());LIBP[n].catch(function(){delete LIBP[n];});}return LIBP[n];}
function mathIn(el){if(!el)return;lib('katex').then(function(){try{window.renderMathInElement(el,{delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false},{left:'\\(',right:'\\)',display:false}],throwOnError:false});}catch(e){}}).catch(function(){});}

// ---------- markdown sencillo ----------
function inl(s){
 return s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*\w$])\*([^*\n$]+)\*(?!\w)/g,'$1<i>$2</i>');
}
function md(src){
 var L=esc(src||'').replace(/\r/g,'').split('\n'),h='',i=0,para=[];
 function flush(){if(para.length){h+='<p>'+inl(para.join(' '))+'</p>';para=[];}}
 while(i<L.length){
  var l=L[i],t=l.trim(),m;
  if(!t){flush();i++;continue;}
  if((m=/^(#{1,4})\s+(.*)$/.exec(t))){flush();h+=m[1].length<=2?'<h3>'+inl(m[2])+'</h3>':'<h4>'+inl(m[2])+'</h4>';i++;continue;}
  if(/^\$\$/.test(t)){flush();var blk=[t];if(!(t.length>2&&/\$\$$/.test(t.slice(2)))){i++;while(i<L.length&&!/\$\$\s*$/.test(L[i])){blk.push(L[i]);i++;}if(i<L.length)blk.push(L[i]);}h+='<p>'+blk.join('\n')+'</p>';i++;continue;}
  if(/^\|.*\|$/.test(t)){flush();var rows=[];while(i<L.length&&/^\|.*\|$/.test(L[i].trim())){rows.push(L[i].trim());i++;}
   rows=rows.filter(function(r){return!/^\|[\s:\-|]+\|$/.test(r);});
   h+='<div class="scroll"><table>'+rows.map(function(r,ri){var c=r.slice(1,-1).split('|');return'<tr>'+c.map(function(x){return(ri?'<td>':'<th>')+inl(x.trim())+(ri?'</td>':'</th>');}).join('')+'</tr>';}).join('')+'</table></div>';continue;}
  if(/^&gt;\s?/.test(t)){flush();var q=[];while(i<L.length&&/^&gt;\s?/.test(L[i].trim())){q.push(L[i].trim().replace(/^&gt;\s?/,''));i++;}h+='<blockquote>'+inl(q.join(' '))+'</blockquote>';continue;}
  if(/^([-*•]|\d+[.)])\s+/.test(t)){flush();var ol=/^\d/.test(t),items=[];
   while(i<L.length&&/^\s*([-*•]|\d+[.)])\s+/.test(L[i])){var ind=/^\s{2,}/.test(L[i]);items.push((ind?'<span style="display:inline-block;width:14px"></span>':'')+inl(L[i].trim().replace(/^([-*•]|\d+[.)])\s+/,'')));i++;}
   h+=(ol?'<ol>':'<ul>')+items.map(function(x){return'<li>'+x+'</li>';}).join('')+(ol?'</ol>':'</ul>');continue;}
  para.push(t);i++;
 }
 flush();return h;
}
function plain(s){return String(s||'').replace(/\$\$?([^$]+)\$\$?/g,'$1').replace(/[#*`>|]/g,'').replace(/\\[a-z]+/gi,' ').replace(/\s+/g,' ').trim();}

// ---------- avisos ----------
var toastT=0;
function toast(m){var t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:80;background:var(--ctl-on);color:var(--ctl-on-fg);padding:10px 16px;border-radius:12px;max-width:min(92vw,560px);font-size:14px;box-shadow:0 4px 18px rgba(0,0,0,.3)';document.body.appendChild(t);}
 t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true;},4200);}

// ---------- IA ----------
var AI={s:null,img:false,checked:false},CAP={dict:null,tts:null,dl:null};
(function(){
 if(!window.claude||typeof window.claude.use!=='function'){AI.checked=true;return;}
 window.claude.use('sample').then(function(s){AI.s=s||null;AI.checked=true;if(s&&s.limits)s.limits().then(function(l){AI.img=!!(l&&l.images);}).catch(function(){});aiRefresh();}).catch(function(){AI.checked=true;aiRefresh();});
 window.claude.use('dictation').then(function(d){CAP.dict=d||null;if(d)dictInit();refreshMics();}).catch(function(){});
 window.claude.use('tts').then(function(t){CAP.tts=t||null;if(t&&t.onState)t.onState(function(e){ttsOn=e.state==='speaking'||e.state==='paused';refreshTts();});refreshTts();}).catch(function(){});
 window.claude.use('downloads').then(function(d){CAP.dl=d||null;}).catch(function(){});
})();
function aiOk(){return!!(AI.s||st.key);}
function aiRefresh(){var e=$('aiState');if(e)e.innerHTML=aiStateHtml();}
function aiStateHtml(){
 if(AI.s)return'<span class="fb ok">IA conectada a través de Claude.</span>';
 if(st.key)return'<span class="fb ok">IA conectada con tu clave propia.</span>';
 if(!AI.checked)return'<span class="muted">Comprobando la IA…</span>';
 return'<span class="fb no">La IA no está disponible aquí.</span> <span class="muted">Abre la app dentro de Claude, o, si la tienes alojada en tu web, añade abajo una clave de la API de Anthropic.</span>';
}
function ctx(){
 var p=prof()||{name:'el estudiante',curso:'3º ESO'};
 return'Eres el tutor de estudio de '+p.name+', que cursa '+p.curso+' en España (sistema LOMLOE). '+(NIVEL[p.curso]||'')+' Escribe en español de España, con tono amable y directo. Escribe las fórmulas y expresiones matemáticas en LaTeX entre $...$ (o $$...$$ si van solas en una línea). Básate en los apuntes que te doy; si añades algo que no está en ellos, márcalo con «(ampliación)». No inventes datos.';
}
function blob64(b){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]);};r.onerror=ko;r.readAsDataURL(b);});}
function aiErr(e){
 var c=e&&e.code;
 if(c==='no_ai')return'La IA no está disponible aquí. Abre la app dentro de Claude, o añade tu clave en Ajustes (Hoy → Temas varios).';
 if(c==='not_granted')return'No se ha dado permiso para usar Claude desde esta app. Puedes darlo la próxima vez que pulses un botón de IA.';
 if(c==='rate_limited')return'Has hecho muchas peticiones seguidas. Espera un minuto y vuelve a probar.';
 if(c==='aborted'||(e&&e.name==='AbortError'))return'Cancelado.';
 return'No ha salido bien: '+((e&&(e.message||e.code))||'error desconocido')+'. Vuelve a intentarlo.';
}
function ask(input,o){
 o=o||{};
 if(AI.s){
  var opts={modelTier:o.tier||'default'};if(o.signal)opts.signal=o.signal;if(o.onText)opts.onText=o.onText;if(o.images&&o.images.length){if(!AI.img)return Promise.reject({message:'esta vista de Claude no acepta imágenes'});opts.images=o.images;}
  if(o.chat)opts.cache=false;
  return AI.s(input,opts).then(function(r){return r.text||'';});
 }
 if(st.key)return apiAsk(input,o);
 return Promise.reject({code:'no_ai'});
}
function apiAsk(input,o){
 var msgs=typeof input==='string'?[{role:'user',content:input}]:input.map(function(m){return{role:m.role,content:m.content};});
 var imgs=o.images||[];
 return Promise.all(imgs.map(blob64)).then(function(b64){
  if(b64.length){var last=msgs[msgs.length-1];last.content=b64.map(function(d,i){return{type:'image',source:{type:'base64',media_type:imgs[i].type||'image/jpeg',data:d}};}).concat([{type:'text',text:last.content}]);}
  return fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:o.signal,headers:{'content-type':'application/json','x-api-key':st.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:st.model||'claude-sonnet-5-5',max_tokens:o.max||8000,messages:msgs})});
 }).then(function(r){return r.json().then(function(j){if(!r.ok)throw{message:(j&&j.error&&j.error.message)||('error '+r.status)};var t=(j.content||[]).filter(function(c){return c.type==='text';}).map(function(c){return c.text;}).join('');if(o.onText)o.onText({text:t});return t;});});
}
function parseJSON(t){
 t=String(t||'').replace(/```(?:json)?/gi,'').trim();
 var a=t.search(/[\[{]/);if(a<0)throw{message:'la respuesta no tenía el formato esperado'};
 var open=t[a],close=open==='{'?'}':']',b=t.lastIndexOf(close);
 var s=t.slice(a,b+1);
 try{return JSON.parse(s);}catch(e){
  try{return JSON.parse(s.replace(/,\s*([}\]])/g,'$1').replace(/[\u201c\u201d]/g,'"'));}catch(e2){throw{message:'la respuesta no tenía el formato esperado'};}
 }
}
function askJSON(p,o){
 var q=p+'\n\nResponde ÚNICAMENTE con JSON válido (sin texto antes ni después y sin bloques de código). Dentro de las cadenas JSON escribe las barras invertidas de LaTeX dobles (\\\\frac, \\\\sqrt…).';
 return ask(q,o).then(parseJSON).catch(function(e){if(e&&(e.code||e.name==='AbortError'))throw e;return ask(q+'\nIMPORTANTE: tu respuesta anterior no era JSON válido. Devuelve solo el JSON.',o).then(parseJSON);});
}
// tareas de IA con estado visible
var JOB=null;
function run(stId,label,fn){
 if(JOB){toast('Espera a que termine lo que está preparando la IA.');return Promise.resolve();}
 if(!aiOk()){var e0=$(stId);if(e0){e0.className='fb no';e0.textContent=aiErr({code:'no_ai'});}else toast(aiErr({code:'no_ai'}));return Promise.resolve();}
 var ctrl=new AbortController(),t0=Date.now(),el=$(stId);JOB={ctrl:ctrl};
 function show(extra){var e=$(stId);if(!e)return;e.className='';e.innerHTML='<div class="busy"><span class="spin"></span><span>'+esc(label)+(extra?' · '+extra:'')+' · '+Math.round((Date.now()-t0)/1000)+' s</span><button data-a="jobcancel" style="min-height:34px;margin-left:auto">Cancelar</button></div>';}
 show();var iv=setInterval(function(){show(JOB&&JOB.extra);},1000);
 var o={signal:ctrl.signal,onText:function(r){if(JOB)JOB.extra=Math.round((r.text||'').length/100)/10+' k caracteres';}};
 return Promise.resolve().then(function(){return fn(o);}).then(function(){clearInterval(iv);JOB=null;var e=$(stId);if(e&&e.querySelector('.busy')){e.innerHTML='';}},function(err){clearInterval(iv);JOB=null;var e=$(stId);var m=aiErr(err);if(e){e.className='fb no';e.textContent=m;}else toast(m);});
}

// ---------- voz ----------
var ttsOn=false,dictTarget=null,dictOn=false;
function ttsBtn(id){return CAP.tts?'<button class="tts" data-a="tts" data-v="'+id+'" aria-label="Leer en voz alta">'+(ttsOn?'■ Parar':'🔊 Escuchar')+'</button>':'<button class="tts" data-a="tts" data-v="'+id+'" hidden>🔊 Escuchar</button>';}
function refreshTts(){document.querySelectorAll('button.tts').forEach(function(b){b.hidden=!CAP.tts;b.textContent=ttsOn?'■ Parar':'🔊 Escuchar';});}
function speak(txt){
 if(!CAP.tts)return;if(ttsOn){try{CAP.tts.stop();}catch(e){}ttsOn=false;refreshTts();return;}
 var t=plain(txt),lines=[];while(t.length){var cut=t.length>1800?t.lastIndexOf('. ',1800):t.length;if(cut<200)cut=Math.min(1800,t.length);lines.push({text:t.slice(0,cut+1)});t=t.slice(cut+1).trim();}
 if(!lines.length)return;ttsOn=true;refreshTts();
 CAP.tts.speak(lines.slice(0,12)).catch(function(e){if(e&&e.code==='not_granted')CAP.tts=null;}).then(function(){ttsOn=false;refreshTts();});
}
function micBtn(target){return'<button class="mic" data-a="dict" data-v="'+target+'" aria-label="Dictar con la voz"'+(CAP.dict?'':' hidden')+'>'+(dictOn&&dictTarget===target?'■ Parar dictado':'🎤 Dictar')+'</button>';}
function refreshMics(){document.querySelectorAll('button.mic').forEach(function(b){b.hidden=!CAP.dict;b.textContent=dictOn&&dictTarget===b.getAttribute('data-v')?'■ Parar dictado':'🎤 Dictar';});}
function dictInit(){
 CAP.dict.onFinal(function(e){var t=$(dictTarget);if(!t||!e.text)return;var v=t.value;t.value=v+(v&&!/\s$/.test(v)?' ':'')+e.text;t.dispatchEvent(new Event('input',{bubbles:true}));});
 CAP.dict.onState(function(e){dictOn=e.state==='listening';refreshMics();});
}
function dictToggle(target){
 if(!CAP.dict)return;
 if(dictOn){CAP.dict.stop().catch(function(){});if(dictTarget===target)return;}
 dictTarget=target;CAP.dict.start().catch(function(e){if(e&&e.code==='not_granted'){CAP.dict=null;refreshMics();toast('Sin permiso para el micrófono. Puedes seguir escribiendo.');}});
}

// ---------- tiempo de estudio y racha ----------
var lastAct=Date.now();
['pointerdown','keydown','scroll'].forEach(function(ev){document.addEventListener(ev,function(){lastAct=Date.now();},{passive:true});});
setInterval(function(){if(!st.pid||document.visibilityState!=='visible'||Date.now()-lastAct>90000)return;addMins(1);},60000);
function addMins(m){var d=D(),t=todayS();d.days[t]=(d.days[t]||0)+m;save();}
function streak(d){d=d||D();var t=todayS(),n=0;if(!(d.days[t]>0))t=dayAdd(t,-1);while(d.days[t]>0&&n<5000){n++;t=dayAdd(t,-1);}return n;}
function weekMins(d){d=d||D();var a=0;for(var i=0;i<7;i++)a+=d.days[dayAdd(todayS(),-i)]||0;return a;}
function totMins(d){d=d||D();var n=0;for(var k in d.days)n+=d.days[k]||0;return n;}

// ---------- dominio de conceptos ----------
function ckey(sid,c){return sid+'|'+nz(c);}
function conGet(sid,c,nid){var d=D(),k=ckey(sid,c);if(!d.con[k])d.con[k]={s:sid,n:String(c).trim().slice(0,80),nid:nid||'',sc:0,t:0,last:'',due:''};else if(nid&&!d.con[k].nid)d.con[k].nid=nid;return d.con[k];}
function conHit(sid,c,nid,s){
 var o=conGet(sid,c,nid);o.sc=o.t?o.sc*0.55+s*0.45:s;o.t++;o.last=todayS();
 var gap=o.sc>=0.8?(o.t>=3?10:4):o.sc>=0.5?2:1;o.due=dayAdd(todayS(),gap);return o;
}
function mlev(o){if(!o||!o.t)return 0;return o.sc<0.5?1:o.sc<0.8?2:3;}
var MLAB=['Sin practicar','Flojo','A medias','Dominado'];
function conList(sid){var d=D(),r=[];for(var k in d.con)if(!sid||d.con[k].s===sid)r.push(d.con[k]);return r;}
function conDue(){var t=todayS();return conList().filter(function(o){return o.t&&o.due&&o.due<=t;}).sort(function(a,b){return a.sc-b.sc;});}
function subjMastery(sid){var L=conList(sid);if(!L.length)return null;var g=0,sum=0;L.forEach(function(o){if(mlev(o)===3)g++;sum+=o.t?o.sc:0;});return{n:L.length,g:g,avg:sum/L.length};}

// ---------- fichas: repaso espaciado (SM-2) ----------
function cardsDue(){var t=todayS();return D().cards.filter(function(c){return!c.due||c.due<=t;});}
function sm2(c,q){
 c.ef=c.ef||2.5;c.rep=c.rep||0;c.iv=c.iv||0;
 if(q<3){c.rep=0;c.iv=1;c.lap=(c.lap||0)+1;}
 else{c.rep++;c.iv=c.rep===1?1:c.rep===2?3:Math.round(c.iv*c.ef);if(q===3)c.iv=Math.max(1,Math.round(c.iv*0.7));if(q===5)c.iv=Math.round(c.iv*1.3)+1;}
 c.ef=Math.max(1.3,c.ef+(0.1-(5-q)*(0.08+(5-q)*0.02)));c.iv=Math.min(c.iv,180);c.due=dayAdd(todayS(),q<3?0:c.iv);
}
function sm2Prev(c,q){var x={ef:c.ef,rep:c.rep,iv:c.iv};sm2(x,q);return q<3?'hoy':x.iv===1?'1 día':x.iv+' días';}

// ---------- navegación ----------
var TABS=[['hoy','Hoy','<path d="M4 10.5 11 4l7 6.5V19H4z"/><path d="M9 19v-5h4v5"/>'],['apuntes','Apuntes','<path d="M6 3h7l4 4v12H6z"/><path d="M13 3v4h4M9 11h5M9 15h5"/>'],['practicar','Practicar','<path d="M4 12l4 4 10-10"/><circle cx="11" cy="11" r="9"/>'],['repasar','Repasar','<rect x="3" y="6" width="13" height="10" rx="2"/><path d="M7 3h10a2 2 0 0 1 2 2v8"/>'],['plan','Plan','<rect x="3" y="5" width="16" height="14" rx="2"/><path d="M3 9h16M8 3v4M14 3v4"/>'],['progreso','Progreso','<path d="M4 19V11M10 19V5M16 19v-8M3 19h17"/>']];
function rNav(){
 $('nav').innerHTML=TABS.map(function(t){return'<button data-a="tab" data-v="'+t[0]+'"'+(st.tab===t[0]?' aria-current="true"':'')+'><svg viewBox="0 0 22 22" aria-hidden="true">'+t[2]+'</svg>'+t[1]+'</button>';}).join('');
 TABS.forEach(function(t){$('t-'+t[0]).hidden=st.tab!==t[0];});
 var p=prof();$('sub').textContent=p?p.name+' · '+p.curso:'Tu cuaderno de estudio con IA';
}
var V={note:null,nv:'texto',add:false,sf:'',q:null,qcfg:null,card:null,cflip:false,exForm:false,feyC:'',conSel:null};
function render(){
 applyPrefs();rNav();
 if(!prof()&&st.tab!=='hoy')st.tab='hoy';
 var f={hoy:rHoy,apuntes:rApuntes,practicar:rPracticar,repasar:rRepasar,plan:rPlan,progreso:rProgreso}[st.tab];
 try{f();}catch(e){$('t-'+st.tab).innerHTML='<div class="card"><p class="fb no">Algo ha fallado al dibujar esta pantalla: '+esc(e.message)+'</p></div>';console.error(e);}
 mathIn($('t-'+st.tab));save();
}
function go(tab){st.tab=tab;render();window.scrollTo(0,0);}
function applyPrefs(){
 var r=document.documentElement;
 if(st.theme==='light'||st.theme==='dark')r.setAttribute('data-theme',st.theme);else r.removeAttribute('data-theme');
 r.classList.toggle('easy',!!st.easy);
 var w=document.querySelector('.wrap');if(w)w.style.zoom=st.fs===100?'':String(st.fs/100);
}

// ---------- ayuda, buscador y recorrido ----------
var HELP={
 hoy:{t:'Hoy',w:'Tu punto de partida: qué toca hoy, repasos pendientes, exámenes cercanos y accesos rápidos.',s:['«Hoy toca» junta las tareas de tu plan de estudio, las fichas y los conceptos que tienes que repasar hoy.','Los botones rápidos te llevan a subir apuntes, a una práctica de 5 minutos con tus puntos débiles o a repasar fichas.','Abajo, en «Temas varios», están el perfil, los ajustes, la copia de seguridad y los logros.']},
 apuntes:{t:'Apuntes',w:'Aquí guardas tus apuntes por asignatura y tema, y la IA los convierte en resumen, esquema, mapa mental, diagrama, fichas y explicaciones.',s:['Pulsa «Añadir apuntes». Puedes pegar texto, subir fotos (también escritos a mano o de la pizarra), PDF, Word o texto, o dictar mientras escuchas la clase.','Elige la asignatura y el tema. Marca «Examen anterior» si subes un examen para que los simulacros imiten su estilo.','Abre un apunte y usa las pestañas: Resumen, Esquema, Mapa, Diagrama, Fichas, Tutor y Explícamelo.','Con el Tutor puedes preguntar dudas; en modo «Guíame» te da pistas en vez de la solución.','«Practicar con este apunte» crea preguntas solo de ese tema.']},
 practicar:{t:'Practicar',w:'La IA te hace preguntas de tus apuntes, las corrige explicando el porqué y apunta lo que no dominas.',s:['Elige asignatura y apuntes, o «Mis puntos débiles» para que se centre en lo que peor llevas.','Elige los tipos de pregunta y cuántas quieres.','«Práctica»: te corrige pregunta a pregunta, con pistas. «Simulacro»: examen con tiempo y nota al final.','En los problemas numéricos el resultado se comprueba con un motor matemático, y puedes pedir el mismo ejercicio con otros números.','Abajo tienes calculadora y graficadora de funciones.']},
 repasar:{t:'Repasar',w:'Repaso espaciado: la app te pregunta cada ficha y cada concepto justo antes de que se te olvide.',s:['«Repasar fichas» muestra las fichas que tocan hoy. Piensa la respuesta, dale la vuelta y di cómo te ha salido.','Según tu respuesta, la ficha vuelve dentro de 1 día, 3 días, una semana…','El mapa de dominio colorea cada concepto: rojo flojo, ámbar a medias, verde dominado. Toca uno para practicarlo o explicarlo.','En el cuaderno de errores están las preguntas que fallaste: puedes repetirlas.']},
 plan:{t:'Plan',w:'Organiza tus exámenes: la app reparte el temario por días hasta la fecha del examen.',s:['Pulsa «Añadir examen», elige asignatura, fecha y los apuntes que entran.','La app crea un plan: estudiar, hacer fichas, hacer tests y un simulacro el día antes.','Las tareas de hoy salen también en la pestaña Hoy. Márcalas al hacerlas.','El temporizador Pomodoro te ayuda a concentrarte: 25 minutos de estudio y 5 de descanso.']},
 progreso:{t:'Progreso',w:'Cómo vas: racha, tiempo de estudio, dominio por asignatura, notas de tus tests y tus puntos débiles.',s:['La racha cuenta los días seguidos que estudias. El tiempo se apunta solo mientras usas la app.','«Dominio por asignatura» indica qué parte de los conceptos tienes en verde.','En «Familia» ves el resumen de cada perfil de este dispositivo y puedes cambiar de perfil.','«Compartir un tema» crea un código con un apunte y sus fichas para pasarlo a otro perfil o dispositivo.']}
};
function helpOpen(){
 var c=HELP[st.tab]||HELP.hoy,d=$('hlp');
 if(!d){d=document.createElement('div');d.id='hlp';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');document.body.appendChild(d);}
 d.setAttribute('aria-label','Ayuda: '+c.t);
 d.innerHTML='<div class="hb" data-a="helpclose"></div><div class="hs"><h3>'+c.t+'</h3><h4>Para qué sirve</h4><p>'+c.w+'</p><h4>Cómo usarla</h4><ol>'+c.s.map(function(x){return'<li>'+x+'</li>';}).join('')+'</ol><div class="row"><button class="main" data-a="helpclose">Entendido</button></div></div>';
 d.hidden=false;var b=d.querySelector('.hs button');if(b)b.focus();
}
function helpClose(){var d=$('hlp');if(d)d.hidden=true;}
function gsOpen(){
 var d=$('gs');
 if(!d){d=document.createElement('div');d.id='gs';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Buscar');
  d.innerHTML='<div><div class="row" style="gap:8px"><input type="search" id="gsIn" placeholder="Buscar apunte, concepto, ficha…" aria-label="Buscar en toda la app" autocomplete="off" style="flex:1"><button data-a="gsclose">Cerrar</button></div><p class="muted" style="margin:8px 0">Busca en los títulos y el texto de tus apuntes, en los conceptos, en las fichas y en la ayuda.</p><div id="gsRes"></div></div>';
  document.body.appendChild(d);}
 d.hidden=false;var i=$('gsIn');i.value='';$('gsRes').innerHTML='';setTimeout(function(){i.focus();},30);
}
function gsClose(){var d=$('gs');if(d)d.hidden=true;}
function gsSearch(q){
 var el=$('gsRes');q=nz(q);if(!q){el.innerHTML='';return;}
 var r=[],d=D();
 d.notes.forEach(function(n){var body=NB[n.id]?nz(NB[n.id].text):'';var inT=nz(n.title+' '+n.tema+' '+subj(n.sid).name).indexOf(q)>=0;if(inT||body.indexOf(q)>=0)r.push(['note:'+n.id,n.title,subj(n.sid).name+(inT?'':' · en el texto')]);});
 conList().forEach(function(o){if(nz(o.n).indexOf(q)>=0)r.push(['con:'+ckey(o.s,o.n),o.n,'Concepto · '+MLAB[mlev(o)]]);});
 d.cards.forEach(function(c){if(nz(c.q+' '+c.a).indexOf(q)>=0)r.push(['tab:repasar',c.q,'Ficha']);});
 TABS.forEach(function(t){var h=HELP[t[0]];if(nz(t[1]+' '+h.w+' '+h.s.join(' ')).indexOf(q)>=0)r.push(['tab:'+t[0],t[1],'Pestaña · ayuda']);});
 r=r.slice(0,24);
 el.innerHTML=r.length?r.map(function(x){return'<button data-a="gsgo" data-v="'+esc(x[0])+'" style="width:100%;justify-content:space-between;margin-bottom:4px;text-align:left"><span style="overflow-wrap:anywhere">'+esc(x[1])+'</span><span class="muted" style="font-size:12px;flex:none;margin-left:8px">'+esc(x[2])+'</span></button>';}).join(''):'<p class="muted">No encuentro nada con esa palabra.</p>';
 mathIn(el);
}
function gsGo(v){
 gsClose();var k=v.slice(0,v.indexOf(':')),id=v.slice(v.indexOf(':')+1);
 if(k==='note'){openNote(id,'texto');}
 else if(k==='tab')go(id);
 else if(k==='con'){var o=D().con[id];if(o){V.conSel=id;go('repasar');setTimeout(function(){var e=$('conAct');if(e)e.scrollIntoView({block:'center',behavior:'smooth'});},80);}}
}
var TOUR=[
 [null,'Bienvenida','Todo está en la barra de abajo: Hoy, Apuntes, Practicar, Repasar, Plan y Progreso. Te las enseño una a una en un minuto.','hoy'],
 ['hoy','Hoy','Tu resumen del día: lo que toca estudiar, las fichas y conceptos pendientes de repaso y los exámenes que se acercan.','hoy'],
 ['apuntes','Apuntes','Sube tus apuntes (texto, fotos, PDF, Word o dictado). La IA los convierte en resumen, esquema, mapa mental, diagrama y fichas, y puedes preguntarle dudas.','apuntes'],
 ['practicar','Practicar','Preguntas de tus apuntes de muchos tipos, corregidas con explicación. Modo práctica con pistas o simulacro de examen con nota.','practicar'],
 ['repasar','Repasar','Repaso espaciado de fichas y el mapa de dominio: rojo, ámbar o verde para cada concepto. La app insiste en lo que no dominas.','repasar'],
 ['plan','Plan','Añade la fecha de un examen y la app reparte el temario por días. Aquí también está el temporizador Pomodoro.','plan'],
 ['progreso','Progreso','Racha, tiempo, notas, dominio por asignatura y los perfiles de la familia.','progreso'],
 ['hoy','Dos cosas útiles','El botón ? de arriba explica la pantalla en la que estás y el botón 🔍 busca en todos tus apuntes. Al final de Hoy, en «Temas varios», tienes los ajustes y la copia de seguridad: descarga una copia de vez en cuando.',null]
];
var tourI=0;
function tourCard(){if(st.tour)return'';return'<div class="card tourbox"><p style="margin:0 0 8px"><b>¿Primera vez aquí?</b> Te enseño la app en un recorrido de un minuto.</p><div class="row"><button class="main" data-a="tourstart">Ver el recorrido</button><button data-a="tourno">No, gracias</button></div></div>';}
function tourShow(){
 var s=TOUR[tourI];if(s[0]&&st.tab!==s[0]){V.note=null;V.q=null;st.tab=s[0];render();}
 window.scrollTo(0,0);
 var d=$('tour');if(!d){d=document.createElement('div');d.id='tour';d.setAttribute('role','dialog');d.setAttribute('aria-label','Recorrido de bienvenida');document.body.appendChild(d);}
 var dots='';TOUR.forEach(function(x,i){dots+='<i style="width:8px;height:8px;border-radius:50%;background:var(--yl-fg);opacity:'+(i===tourI?'1':'.3')+'"></i>';});
 d.innerHTML='<div class="card tourbox"><div class="row" style="justify-content:space-between;margin-bottom:4px"><b>'+(tourI+1)+' de '+TOUR.length+' · '+s[1]+'</b><button data-a="tourend" style="padding:4px 12px;min-height:36px">Saltar</button></div><p style="margin:0 0 10px">'+s[2]+'</p><div class="row" style="justify-content:space-between"><button data-a="tourprev"'+(tourI?'':' disabled')+'>← Atrás</button><span style="display:flex;gap:5px">'+dots+'</span><button class="main" data-a="tournext">'+(tourI===TOUR.length-1?'Terminar':'Siguiente →')+'</button></div></div>';
 d.hidden=false;
 document.querySelectorAll('nav button').forEach(function(b){b.classList.toggle('tourhl',!!s[3]&&b.getAttribute('data-v')===s[3]);});
}
function tourEnd(){var d=$('tour');if(d)d.hidden=true;document.querySelectorAll('nav button').forEach(function(b){b.classList.remove('tourhl');});st.tour='done';save();if(st.tab==='hoy')rHoy();}

// ---------- copia de seguridad ----------
function b64e(s){return btoa(unescape(encodeURIComponent(s)));}
function b64d(s){return decodeURIComponent(escape(atob(s)));}
function backupData(){
 var ids=[];for(var p in st.data)(st.data[p].notes||[]).forEach(function(n){ids.push(n.id);});
 return Promise.all(ids.map(nGet)).then(function(vs){var n={};ids.forEach(function(id,i){n[id]=vs[i];});return'TE1:'+b64e(JSON.stringify({app:'taller-estudio',ver:APP_VER,d:todayS(),st:st,n:n}));});
}
function restoreData(txt){
 txt=String(txt||'').trim();
 if(txt.indexOf('TE1:')!==0)return Promise.resolve('El código debe empezar por TE1:');
 var o;try{o=JSON.parse(b64d(txt.slice(4)));}catch(e){return Promise.resolve('No he podido leer ese código.');}
 if(!o||!o.st||!Array.isArray(o.st.profiles))return Promise.resolve('El código no es una copia de Taller de Estudio.');
 var keep={tab:st.tab};Object.keys(st).forEach(function(k){delete st[k];});Object.keys(o.st).forEach(function(k){st[k]=o.st[k];});st.tab=keep.tab;
 var ps=Object.keys(o.n||{}).map(function(id){return nPut(id,o.n[id]);});
 return Promise.all(ps).then(function(){saveNow();return'';});
}
function download(name,text,msgId){
 function say(m,ok){var e=$(msgId);if(e){e.className='fb '+(ok?'ok':'no');e.textContent=m;}}
 if(CAP.dl){CAP.dl.save({filename:name,data:text}).then(function(){say('Copia guardada.',true);},function(){say('No se ha guardado. Prueba «Copiar código».');});return;}
 try{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},800);say('Copia creada. Si no se ha descargado, usa «Copiar código».',true);}catch(e){say('Tu navegador no deja descargar aquí. Usa «Copiar código».');}
}
function copyTxt(txt,boxId,fbId){
 var box=$(boxId),fb=$(fbId);box.hidden=false;box.value=txt;function say(m){if(fb){fb.className='fb ok';fb.textContent=m;}}
 try{box.focus();box.select();}catch(e){}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){say('Copiado. Pégalo donde quieras guardarlo.');},function(){say('Selecciona el texto de la caja y cópialo.');});return;}
 var ok=false;try{ok=document.execCommand('copy');}catch(e){}say(ok?'Copiado. Pégalo donde quieras guardarlo.':'Selecciona el texto de la caja y cópialo.');
}

// ---------- perfiles ----------
function newProfile(name,curso){
 var id=uid();st.profiles.push({id:id,name:name,curso:curso});st.pid=id;var d=D();
 var L=/Bach/.test(curso)?SUBJ_DEF.bach:SUBJ_DEF.eso;
 L.forEach(function(n,i){d.subj.push({id:uid()+i,name:n,c:i%7});});
 save();return id;
}
