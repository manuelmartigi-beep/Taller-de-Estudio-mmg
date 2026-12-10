
// ================= REPASAR =================
var RATE=[[1,'Otra vez','No me acordaba',0.1],[3,'Difícil','Me ha costado',0.6],[4,'Bien','Me acordaba',0.85],[5,'Fácil','Sin pensar',1]];
function cardStart(nid,all){
 var d=D(),t=todayS(),L=d.cards.filter(function(c){return(!nid||c.nid===nid)&&(all||!c.due||c.due<=t);});
 if(!L.length&&nid){L=d.cards.filter(function(c){return c.nid===nid;});}
 if(!L.length){V.card=null;toast(d.cards.length?'No hay fichas pendientes para hoy. ¡Al día!':'Aún no tienes fichas. Créalas desde un apunte, en la pestaña Fichas.');go('repasar');return;}
 L=shuffle(L).slice(0,40);
 V.card={ids:L.map(function(c){return c.id;}),i:0,flip:false,ok:0,n:L.length,again:{}};
 V.note=null;go('repasar');
}
function cardById(id){var c=D().cards;for(var i=0;i<c.length;i++)if(c[i].id===id)return c[i];return null;}
function cardHtml(){
 var S=V.card;while(S.i<S.ids.length&&!cardById(S.ids[S.i]))S.i++;
 if(S.i>=S.ids.length){var h='<div class="card hoy" style="text-align:center"><h2>Sesión terminada</h2><p class="big2">'+S.n+'</p><p class="muted">fichas repasadas · '+S.ok+' a la primera</p><p style="margin-top:8px">Las que te han costado volverán antes. Mañana tendrás las que toquen.</p><div class="row" style="justify-content:center;margin-top:10px"><button class="main" data-a="cardend">Hecho</button></div></div>';return h;}
 var c=cardById(S.ids[S.i]),s=subj(c.sid),n=note(c.nid);
 var h='<div class="row"><b style="flex:1">Ficha '+(S.i+1)+' de '+S.ids.length+'</b><button data-a="cardend">Terminar</button></div><div class="prog"><i style="width:'+Math.round(100*S.i/S.ids.length)+'%"></i></div>';
 h+='<div class="card"><div class="row" style="margin-bottom:8px"><span class="dot" style="--c:'+scol(s)+'"></span><span class="muted" style="flex:1;min-width:0">'+esc(s.name)+(n?' · '+esc(n.title):'')+(c.c?' · '+esc(c.c):'')+'</span>'+ttsBtn('card')+'</div>';
 h+='<div class="fc" data-a="cflip" role="button" tabindex="0" aria-label="Dar la vuelta a la ficha" style="cursor:pointer"><div class="md">'+md(c.q)+'</div>'+(S.flip?'<div class="bk md">'+md(c.a)+'</div>':'<span class="muted" style="font-size:14px">Piensa la respuesta y toca para darle la vuelta</span>')+'</div>';
 if(!S.flip)h+='<div class="row" style="margin-top:10px"><button class="main" data-a="cflip" style="flex:1;min-height:52px">Ver respuesta</button></div>';
 else h+='<p class="muted" style="margin:10px 0 6px;text-align:center">¿Cómo te ha salido?</p><div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">'+RATE.map(function(r){return'<button data-a="crate" data-v="'+r[0]+'" style="flex-direction:column;gap:0;min-height:60px"><b>'+r[1]+'</b><small class="muted">'+r[2]+' · '+sm2Prev(c,r[0])+'</small></button>';}).join('')+'</div>';
 return h+'</div>';
}
function cardRate(q){
 var S=V.card,c=cardById(S.ids[S.i]);if(!c)return;var d=D();
 var first=!S.again[c.id];sm2(c,q);if(q>=4&&first)S.ok++;
 if(q<3&&!S.again[c.id]){S.again[c.id]=1;S.ids.push(c.id);}
 d.stats.rev=(d.stats.rev||0)+1;
 var r=RATE.filter(function(x){return x[0]===q;})[0];if(c.c)conHit(c.sid,c.c,c.nid,r?r[3]:0.5);
 S.i++;S.flip=false;save();rRepasar();mathIn($('t-repasar'));
}
function rRepasar(){
 var el=$('t-repasar');
 if(V.card){el.innerHTML=cardHtml();return;}
 var d=D(),cd=cardsDue().length,cnd=conDue(),h='';
 h+='<div class="card hoy"><h2>Repaso de hoy</h2>';
 h+='<div class="row" style="flex-wrap:nowrap;margin:4px 0"><span style="min-width:44px;text-align:center;flex:none;font-size:22px">🃏</span><span style="flex:1"><b>'+cd+'</b> '+(cd===1?'ficha pendiente':'fichas pendientes')+' <span class="muted">de '+d.cards.length+'</span></span><button class="main" data-a="cardstart"'+(d.cards.length?'':' disabled')+' style="flex:none">'+(cd?'Repasar':'Repasar igualmente')+'</button></div>';
 h+='<div class="row" style="flex-wrap:nowrap;margin:4px 0"><span style="min-width:44px;text-align:center;flex:none;font-size:22px">🎯</span><span style="flex:1"><b>'+cnd.length+'</b> '+(cnd.length===1?'concepto toca repasar':'conceptos tocan repasar')+(cnd.length?': <span class="muted">'+cnd.slice(0,4).map(function(o){return esc(o.n);}).join(', ')+(cnd.length>4?'…':'')+'</span>':'')+'</span><button data-a="qweak" style="flex:none"'+(cnd.length?'':' disabled')+'>Practicar</button></div>';
 if(!d.cards.length)h+='<p class="muted" style="margin-top:6px">Crea fichas desde cualquier apunte (pestaña «Fichas» dentro del apunte) y aparecerán aquí cuando toque repasarlas.</p>';
 h+='</div>';
 // mapa de dominio
 h+='<div class="card"><h2>Mapa de dominio</h2><p class="muted" style="margin:0 0 8px">Cada concepto de tus apuntes según lo que has acertado. Toca uno para practicarlo o explicarlo.</p><div class="legend" style="margin-bottom:8px">'+MLAB.map(function(l,i){return'<span><i style="background:'+['var(--m0)','var(--mr)','var(--my)','var(--mg)'][i]+'"></i>'+l+'</span>';}).join('')+'</div>';
 var any=false;
 d.subj.forEach(function(s){var L=conList(s.id);if(!L.length)return;any=true;
  L.sort(function(a,b){return mlev(a)-mlev(b)||a.sc-b.sc;});
  var m=subjMastery(s.id);
  h+='<div style="margin:12px 0 4px" class="row"><span class="dot" style="--c:'+scol(s)+'"></span><b style="flex:1">'+esc(s.name)+'</b><span class="muted">'+m.g+' de '+m.n+' dominados</span></div><div class="row" style="flex-wrap:wrap;gap:6px">'+L.map(function(o){var k=ckey(o.s,o.n);return'<button class="chip m'+mlev(o)+'" data-a="consel" data-v="'+esc(k)+'" aria-pressed="'+(V.conSel===k)+'"'+(V.conSel===k?' style="outline:2px solid var(--acc)"':'')+'>'+esc(o.n)+'</button>';}).join('')+'</div>';
  if(V.conSel&&d.con[V.conSel]&&d.con[V.conSel].s===s.id)h+=conActHtml(d.con[V.conSel]);
 });
 if(!any)h+='<p class="muted">Aún no hay conceptos. Aparecen cuando practicas, creas fichas o usas «Explícamelo» en un apunte.</p>';
 h+='</div>';
 // cuaderno de errores
 var E=d.err;
 h+='<div class="card"><h2>Cuaderno de errores</h2>';
 if(!E.length)h+='<p class="muted">Aquí se guardan las preguntas que fallas en las prácticas, para que puedas volver a intentarlas. De momento, ninguna.</p>';
 else{
  var et={};E.forEach(function(e){if(e.et&&ERRT[e.et])et[e.et]=(et[e.et]||0)+1;});var ek=Object.keys(et).sort(function(a,b){return et[b]-et[a];});
  if(ek.length)h+='<p class="muted" style="margin:0 0 8px">Tus fallos más frecuentes: '+ek.slice(0,3).map(function(k){return ERRT[k].toLowerCase()+' ('+et[k]+')';}).join(', ')+'.</p>';
  h+='<div class="row" style="margin-bottom:8px"><button class="main" data-a="errretry">Reintentar '+Math.min(10,E.length)+(E.length===1?' error':' errores')+'</button><span class="muted">'+E.length+' en total</span></div>';
  h+=E.slice(0,25).map(function(e){var q=e.q,s=subj(q.sid);return'<details style="margin:6px 0;padding:10px 12px;background:var(--ctl);border:0"><summary><span class="dot" style="--c:'+scol(s)+'"></span> '+esc(String(q.enunciado).replace(/_{3,}/g,'___').replace(/\{(\w+)\}/g,'$1').slice(0,100))+'</summary><p class="muted">'+esc(s.name)+' · '+esc(q.concepto||'')+' · '+esc(fdate(e.d))+(e.et&&ERRT[e.et]?' · '+ERRT[e.et]:'')+'</p>'+(e.a?'<p><b>Tu respuesta:</b> '+esc(e.a)+'</p>':'')+(q.explicacion?'<p>'+esc(q.explicacion)+'</p>':'')+'<div class="row"><button data-a="errone" data-v="'+e.id+'">Reintentar</button><button class="danger" data-a="errdel" data-v="'+e.id+'">Quitar</button></div></details>';}).join('');
 }
 h+='</div>';
 el.innerHTML=h;
}
function conActHtml(o){
 var n=note(o.nid),lv=mlev(o);
 return'<div class="card" id="conAct" style="background:var(--ctl);margin-top:8px"><p style="margin:0 0 4px"><b>'+esc(o.n)+'</b> <span class="chip m'+lv+'" style="pointer-events:none">'+MLAB[lv]+'</span></p><p class="muted" style="margin:0 0 8px">'+(o.t?'Practicado '+o.t+(o.t===1?' vez':' veces')+' · acierto '+Math.round(o.sc*100)+' %'+(o.due?' · próximo repaso: '+esc(fdate(o.due)):''):'Aún no lo has practicado.')+(n?' · De «'+esc(n.title)+'»':'')+'</p><div class="row"><button class="main" data-a="conprac">Practicar este concepto</button>'+(n?'<button data-a="confey">Explícamelo</button><button data-a="conopen">Ver el apunte</button>':'')+'</div><div id="conSt"></div></div>';
}
function conPractice(k){
 var o=D().con[k];if(!o)return;
 var c=qcfg();c.sid=o.s;c.weak=false;c.nids=o.nid&&note(o.nid)?[o.nid]:[];c.mode='prac';c.n=5;
 V.q=null;go('practicar');
 c.focus=[o.n];qGen();
}
function errRetry(ids){
 var d=D(),L=ids?d.err.filter(function(e){return ids.indexOf(e.id)>=0;}):d.err.slice(0,10);if(!L.length)return;
 var snaps=L.map(function(e){return e.q;});
 d.err=d.err.filter(function(e){return L.indexOf(e)<0;});save();
 V.q=null;st.tab='practicar';retryQs(snaps);
}

// ================= PLAN =================
var TK_ICON={note:'📖',quiz:'✍️',sim:'⏱',cards:'🃏',weak:'🎯'};
function mkPlan(ex){
 var t=todayS(),N=ex.nids.map(note).filter(Boolean),T=[];
 N.forEach(function(n){T.push({t:'Leer y resumir «'+n.title+'»',a:'note:'+n.id+':resumen'});T.push({t:'Fichas y esquema de «'+n.title+'»',a:'note:'+n.id+':fichas'});});
 N.forEach(function(n){T.push({t:'Test de «'+n.title+'»',a:'quiz:'+n.id});});
 if(N.length)T.push({t:'Explica con tus palabras lo más difícil',a:'note:'+N[0].id+':feyn'});
 T.push({t:'Practicar tus puntos débiles',a:'weak:'+ex.sid});
 var days=Math.max(1,dayDiff(t,ex.date)),last={t:'Simulacro de examen',a:'sim:'+ex.id},out=[];
 if(days===1){T.forEach(function(k){out.push({d:t,t:k.t,a:k.a,done:false});});out.push({d:t,t:last.t,a:last.a,done:false});return out;}
 var avail=days-1;
 T.forEach(function(k,i){var di=Math.min(avail-1,Math.floor(i*avail/T.length));out.push({d:dayAdd(t,di),t:k.t,a:k.a,done:false});});
 for(var i=2;i<avail;i+=2)out.push({d:dayAdd(t,i),t:'Repasar fichas pendientes',a:'cards',done:false});
 out.push({d:dayAdd(ex.date,-1),t:'Repasar fichas pendientes',a:'cards',done:false});
 out.push({d:dayAdd(ex.date,-1),t:last.t,a:last.a,done:false});
 out.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0;});
 return out;
}
function exById(id){var e=D().exams;for(var i=0;i<e.length;i++)if(e[i].id===id)return e[i];return null;}
function tkGo(v){
 var p=v.split(':'),ex=exById(p[0]),k=ex&&ex.tasks[+p[1]];if(!k)return;
 k.done=true;save();
 var a=k.a.split(':');
 if(a[0]==='note'){openNote(a[1],a[2]||'texto');return;}
 if(a[0]==='quiz'){var n=note(a[1]);if(!n){toast('Ese apunte ya no existe.');return;}var c=qcfg();c.sid=n.sid;c.nids=[n.id];c.weak=false;c.mode='prac';c.n=8;V.q=null;go('practicar');qGen();return;}
 if(a[0]==='sim'){var e=exById(a[1]);var c2=qcfg();c2.sid=e?e.sid:c2.sid;c2.nids=e?e.nids.filter(note):[];c2.weak=false;c2.mode='sim';c2.n=10;c2.mins=45;
  c2.types=['test','vf','huecos','corta','desarrollo'].concat(isMath(c2.sid)?['num']:[]);var ex2=D().notes.filter(function(n){return n.sid===c2.sid&&n.kind==='examen';});c2.style=ex2.length?ex2[ex2.length-1].id:'';V.q=null;go('practicar');toast('Revisa la configuración y pulsa «Generar preguntas».');return;}
 if(a[0]==='weak'){var c3=qcfg();c3.sid=a[1];c3.weak=true;c3.mode='prac';c3.n=6;V.q=null;go('practicar');qGen();return;}
 if(a[0]==='cards'){cardStart();return;}
}
function exFormHtml(){
 var d=D(),f=V.exF||(V.exF={sid:V.sf||(d.subj[0]&&d.subj[0].id)||'',name:'',date:dayAdd(todayS(),14),nids:[]});
 var h='<div class="card" id="exCard"><p class="big" style="margin:0 0 8px">Nuevo examen</p><div class="row"><label class="lbl"><span>Asignatura</span><select id="eSid">'+d.subj.map(function(s){return'<option value="'+s.id+'"'+(s.id===f.sid?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select></label><label class="lbl"><span>Fecha</span><input type="date" id="eDate" value="'+f.date+'" min="'+todayS()+'"></label></div>';
 h+='<div class="row" style="margin-top:8px"><label class="lbl"><span>Nombre (opcional)</span><input type="text" id="eName" maxlength="60" value="'+esc(f.name)+'" placeholder="Ej.: Examen tema 3 y 4"></label></div>';
 var L=d.notes.filter(function(n){return n.sid===f.sid&&n.kind!=='examen';});
 h+='<p style="margin:12px 0 6px"><b>¿Qué entra?</b></p>';
 if(!L.length)h+='<p class="muted">No hay apuntes de esta asignatura. Puedes crear el examen igualmente y añadir apuntes después, pero el plan será más útil con ellos.</p>';
 else h+=L.map(function(n){var on=f.nids.indexOf(n.id)>=0;return'<button class="seg" data-a="enid" data-v="'+n.id+'" aria-pressed="'+on+'" style="width:100%;justify-content:flex-start;margin-bottom:4px;text-align:left;min-height:44px;line-height:1.3;padding:8px 12px">'+(on?'✓ ':'○ ')+esc(n.title)+(n.tema?' <span class="muted" style="margin-left:4px">· '+esc(n.tema)+'</span>':'')+'</button>';}).join('');
 h+='<div class="row" style="margin-top:10px"><button class="main" data-a="exsave" style="flex:1">Crear plan de estudio</button><button data-a="excancel">Cancelar</button></div><p class="fb no" id="eMsg"></p></div>';
 return h;
}
function exSave(){
 var f=V.exF;f.date=$('eDate').value;f.name=$('eName').value.trim();
 var m=$('eMsg');if(!f.date||f.date<todayS()){m.textContent='Elige una fecha a partir de hoy.';return;}
 if(!f.sid){m.textContent='Elige una asignatura.';return;}
 var ex={id:uid(),sid:f.sid,name:f.name||subj(f.sid).name,date:f.date,nids:f.nids.slice()};
 if(!ex.nids.length)ex.nids=D().notes.filter(function(n){return n.sid===f.sid&&n.kind!=='examen';}).map(function(n){return n.id;});
 ex.tasks=mkPlan(ex);D().exams.push(ex);V.exForm=false;V.exF=null;save();rPlan();mathIn($('t-plan'));toast('Plan creado: '+ex.tasks.length+' tareas repartidas hasta el '+fdate(ex.date)+'.');
}
function exHtml(ex,past){
 var s=subj(ex.sid),t=todayS(),dd=dayDiff(t,ex.date),done=ex.tasks.filter(function(k){return k.done;}).length,open=V.exOpen===ex.id;
 var h='<div class="card" style="border-left:5px solid '+scol(s)+'"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><p class="big" style="margin:0;overflow-wrap:anywhere">'+esc(ex.name)+'</p><p class="muted">'+esc(s.name)+' · '+esc(fdate(ex.date))+(past?'':' · '+(dd===0?'¡hoy!':dd===1?'mañana':'faltan '+dd+' días'))+'</p></div><button data-a="exopen" data-v="'+ex.id+'" style="flex:none">'+(open?'Ocultar':'Ver plan')+'</button></div>';
 if(ex.tasks.length)h+='<div class="prog" style="margin-top:8px"><i style="width:'+Math.round(100*done/ex.tasks.length)+'%"></i></div><p class="muted" style="margin-top:4px">'+done+' de '+ex.tasks.length+' tareas hechas</p>';
 if(past)h+='<div class="row" style="margin-top:6px"><label class="lbl" style="flex:0 1 200px"><span>Nota que sacaste</span><input type="number" min="0" max="10" step="0.1" class="exGrade" data-v="'+ex.id+'" value="'+(ex.grade!=null?ex.grade:'')+'" placeholder="0-10"></label></div>';
 if(open){
  var by={};ex.tasks.forEach(function(k,i){(by[k.d]=by[k.d]||[]).push([k,i]);});
  h+='<div style="margin-top:10px">'+Object.keys(by).sort().map(function(day){return'<p style="margin:10px 0 4px"><b>'+(day===t?'Hoy':esc(fdate(day)))+'</b>'+(day<t&&by[day].some(function(x){return!x[0].done;})?' <span class="tag">pendiente</span>':'')+'</p>'+by[day].map(function(x){var k=x[0];return'<div class="row" style="margin:3px 0;flex-wrap:nowrap"><button data-a="tkdone" data-v="'+ex.id+':'+x[1]+'" aria-label="'+(k.done?'Marcar como no hecha':'Marcar como hecha')+'" style="min-width:44px;flex:none">'+(k.done?'✔':'○')+'</button><span style="flex:1;min-width:0;'+(k.done?'text-decoration:line-through;color:var(--muted)':'')+'">'+(TK_ICON[k.a.split(':')[0]]||'')+' '+esc(k.t)+'</span>'+(past?'':'<button data-a="tkgo" data-v="'+ex.id+':'+x[1]+'" style="flex:none">Ir</button>')+'</div>';}).join('');}).join('')+'</div>';
  h+='<div class="row" style="margin-top:10px">'+(past?'':'<button data-a="exreplan" data-v="'+ex.id+'">↻ Rehacer el plan desde hoy</button>')+'<span class="sp"></span><button class="danger" data-a="exdel" data-v="'+ex.id+'">'+(V.exDel===ex.id?'¿Seguro? Pulsa otra vez':'Borrar examen')+'</button></div>';
 }
 return h+'</div>';
}
function rPlan(){
 var el=$('t-plan'),d=D(),t=todayS(),h='';
 h+='<div class="row"><button class="main" data-a="exnew" style="flex:1;min-height:52px;font-size:16px">＋ Añadir examen</button></div>';
 if(V.exForm)h+=exFormHtml();
 var up=d.exams.filter(function(e){return e.date>=t;}).sort(function(a,b){return a.date<b.date?-1:1;}),past=d.exams.filter(function(e){return e.date<t;}).sort(function(a,b){return a.date<b.date?1:-1;});
 if(!up.length&&!V.exForm)h+='<div class="card"><p class="big" style="margin:0 0 6px">Sin exámenes a la vista</p><p class="muted">Añade la fecha de tu próximo examen y los apuntes que entran. La app reparte el estudio por días: leer y resumir, fichas, tests, explicar lo difícil y un simulacro el día antes. Las tareas de cada día aparecen en Hoy.</p></div>';
 h+=up.map(function(e){return exHtml(e,false);}).join('');
 h+=pomoHtml();
 if(past.length)h+='<details class="card"><summary>Exámenes pasados ('+past.length+')</summary><p class="muted" style="margin:6px 0">Apunta la nota que sacaste para seguir tu evolución en Progreso.</p>'+past.map(function(e){return exHtml(e,true);}).join('')+'</details>';
 el.innerHTML=h;pomoTick();
}
// ---------- pomodoro ----------
var POMO={mode:'work',len:25,left:25*60,run:false,end:0,iv:0};
function pomoHtml(){
 return'<div class="card" id="pomoCard"><h2>Temporizador Pomodoro</h2><p class="muted" style="margin:0 0 8px">Estudia concentrado un rato y descansa 5 minutos. Sin móvil ni distracciones durante el bloque.</p><div class="row" style="justify-content:center;margin-bottom:6px">'+[[25,'25 min'],[45,'45 min'],[15,'15 min']].map(function(x){return segB('pomolen',x[0],x[1],POMO.len===x[0]);}).join('')+'</div><p id="pomoM" class="muted" style="text-align:center;margin:6px 0 0">'+(POMO.mode==='work'?'Bloque de estudio':'Descanso')+'</p><p class="timer" id="pomoT">--:--</p><div class="row" style="justify-content:center;margin-top:10px"><button class="main" data-a="pomogo" id="pomoB" style="min-width:140px">'+(POMO.run?'Pausa':'Empezar')+'</button><button data-a="pomoreset">Reiniciar</button></div><p class="muted" style="text-align:center;margin-top:6px">Pomodoros completados: '+(D().stats.pomo||0)+'</p></div>';
}
function pomoTick(){
 if(POMO.run){POMO.left=Math.max(0,Math.round((POMO.end-Date.now())/1000));}
 var e=$('pomoT');if(e)e.textContent=Math.floor(POMO.left/60)+':'+('0'+POMO.left%60).slice(-2);
 if(POMO.run&&POMO.left<=0){
  POMO.run=false;clearInterval(POMO.iv);beep();
  if(POMO.mode==='work'){var d=D();d.stats.pomo=(d.stats.pomo||0)+1;addMins(Math.round(POMO.len*0.5));toast('¡Bloque terminado! Descansa 5 minutos.');POMO.mode='break';POMO.left=5*60;}
  else{toast('Descanso terminado. ¿Otro bloque?');POMO.mode='work';POMO.left=POMO.len*60;}
  save();if(st.tab==='plan')rPlan();
 }
}
function pomoGo(){
 if(POMO.run){POMO.run=false;clearInterval(POMO.iv);pomoTick();}
 else{POMO.run=true;POMO.end=Date.now()+POMO.left*1000;clearInterval(POMO.iv);POMO.iv=setInterval(pomoTick,500);}
 var b=$('pomoB');if(b)b.textContent=POMO.run?'Pausa':'Empezar';
}
function beep(){try{var A=new(window.AudioContext||window.webkitAudioContext)();[0,0.35,0.7].forEach(function(t){var o=A.createOscillator(),g=A.createGain();o.frequency.value=880;g.gain.setValueAtTime(0.0001,A.currentTime+t);g.gain.exponentialRampToValueAtTime(0.3,A.currentTime+t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,A.currentTime+t+0.25);o.connect(g);g.connect(A.destination);o.start(A.currentTime+t);o.stop(A.currentTime+t+0.3);});}catch(e){}}

// ================= PROGRESO =================
function rProgreso(){
 var el=$('t-progreso'),d=D(),t=todayS(),h='';achCheck();
 var sk=streak(),tot=totMins();
 h+='<div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">'+[[sk+(sk===1?' día':' días'),'Racha'],[(d.days[t]||0)+' min','Hoy'],[weekMins()+' min','Últimos 7 días'],[(tot>=60?Math.floor(tot/60)+' h '+(tot%60)+' min':tot+' min'),'En total']].map(function(x){return'<div class="card" style="margin:0;text-align:center"><p class="big" style="margin:0">'+x[0]+'</p><p class="muted">'+x[1]+'</p></div>';}).join('')+'</div>';
 // barras 14 días
 var mx=1,days=[];for(var i=13;i>=0;i--){var x=dayAdd(t,-i);days.push([x,d.days[x]||0]);mx=Math.max(mx,d.days[x]||0);}
 h+='<div class="card"><h2>Tiempo de estudio (14 días)</h2><div style="display:flex;align-items:flex-end;gap:4px;height:120px;margin-top:8px" role="img" aria-label="Minutos de estudio por día">'+days.map(function(x){var wd='DLMXJVS'[new Date(+x[0].slice(0,4),+x[0].slice(5,7)-1,+x[0].slice(8,10)).getDay()];return'<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;height:100%;justify-content:flex-end" title="'+esc(fdate(x[0]))+': '+x[1]+' min"><span style="font-size:10px;color:var(--muted)">'+(x[1]||'')+'</span><i style="display:block;width:100%;max-width:26px;border-radius:5px 5px 2px 2px;background:'+(x[0]===t?'var(--acc)':'var(--p5)')+';height:'+Math.max(2,Math.round(80*x[1]/mx))+'px;opacity:'+(x[1]?1:.3)+'"></i><span style="font-size:11px;color:var(--muted)">'+wd+'</span></div>';}).join('')+'</div><p class="muted" style="margin-top:6px">El tiempo se cuenta solo mientras usas la app (y con los pomodoros).</p></div>';
 // dominio por asignatura
 var rows=d.subj.map(function(s){var L=conList(s.id),c=[0,0,0,0];L.forEach(function(o){c[mlev(o)]++;});return{s:s,c:c,n:L.length};}).filter(function(r){return r.n;});
 h+='<div class="card"><h2>Dominio por asignatura</h2>';
 if(!rows.length)h+='<p class="muted">Practica o crea fichas para ver cuánto dominas de cada asignatura.</p>';
 else h+=rows.map(function(r){return'<div style="margin:10px 0"><div class="row" style="margin-bottom:4px"><span class="dot" style="--c:'+scol(r.s)+'"></span><b style="flex:1">'+esc(r.s.name)+'</b><span class="muted">'+Math.round(100*r.c[3]/r.n)+' % dominado</span></div><div style="display:flex;height:14px;border-radius:99px;overflow:hidden;background:var(--ctl)" role="img" aria-label="'+r.c[3]+' dominados, '+r.c[2]+' a medias, '+r.c[1]+' flojos, '+r.c[0]+' sin practicar">'+[3,2,1,0].map(function(l){return r.c[l]?'<i style="flex:'+r.c[l]+';background:'+['var(--m0)','var(--mr)','var(--my)','var(--mg)'][l]+'"></i>':'';}).join('')+'</div></div>';}).join('')+'<div class="legend">'+MLAB.slice().reverse().map(function(l,i){return'<span><i style="background:'+['var(--mg)','var(--my)','var(--mr)','var(--m0)'][i]+'"></i>'+l+'</span>';}).join('')+'</div>';
 h+='</div>';
 // notas
 var H=d.hist.slice(-24);
 h+='<div class="card"><h2>Notas de tus prácticas</h2>';
 if(!H.length)h+='<p class="muted">Cuando termines prácticas y simulacros verás aquí tu evolución.</p>';
 else{h+='<div class="fig" id="scFig" style="min-height:200px"></div>';
  var avg={};d.hist.forEach(function(x){(avg[x.sid]=avg[x.sid]||[]).push(x.nota);});
  h+='<div style="margin-top:8px">'+Object.keys(avg).map(function(sid){var a=avg[sid],m=a.reduce(function(p,q){return p+q;},0)/a.length,s=subj(sid);return'<div class="row" style="margin:4px 0"><span class="dot" style="--c:'+scol(s)+'"></span><span style="flex:1">'+esc(s.name)+'</span><span class="muted">'+a.length+(a.length===1?' práctica':' prácticas')+' · media</span><b>'+fnum(m,1)+'</b></div>';}).join('')+'</div>';
  var G=d.exams.filter(function(e){return e.grade!=null&&e.grade!=='';});if(G.length)h+='<p style="margin:10px 0 4px"><b>Notas de exámenes reales</b></p>'+G.map(function(e){return'<div class="row" style="margin:3px 0"><span style="flex:1">'+esc(e.name)+' <span class="muted">'+esc(fdate(e.date))+'</span></span><b>'+fnum(+e.grade,1)+'</b></div>';}).join('');
 }
 h+='</div>';
 // puntos débiles
 var W=conList().filter(function(o){return o.t&&o.sc<0.6;}).sort(function(a,b){return a.sc-b.sc;}).slice(0,10);
 h+='<div class="card"><h2>Puntos débiles</h2>'+(W.length?'<div class="row" style="flex-wrap:wrap;gap:6px">'+W.map(function(o){return'<button class="chip m'+mlev(o)+'" data-a="gocon" data-v="'+esc(ckey(o.s,o.n))+'">'+esc(o.n)+' <span class="muted" style="margin-left:4px">'+esc(subj(o.s).name)+'</span></button>';}).join('')+'</div><div class="row" style="margin-top:10px"><button class="main" data-a="qweak">Practicar mis puntos débiles</button></div>':'<p class="muted">Nada en rojo ahora mismo. ¡Bien!</p>')+'</div>';
 h+=logrosHtml().replace('<details class="card lesson">','<details class="card lesson" open>');
 h+=familiaHtml();
 el.innerHTML=h;
 if($('scFig'))scoreChart();
}
function scoreChart(){
 var f=$('scFig'),H=D().hist.slice(-24);if(!f||!H.length)return;
 var W=f.clientWidth||600,Ht=200,n=H.length;
 function X(i){return 34+(n===1?0.5:i/(n-1))*(W-50);}function Y(v){return 12+(10-v)/10*(Ht-40);}
 var s='<svg viewBox="0 0 '+W+' '+Ht+'" role="img" aria-label="Evolución de tus notas">';
 [0,5,10].forEach(function(v){s+='<line x1="30" x2="'+(W-10)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)" stroke-width="'+(v===5?1.2:.6)+'"'+(v===5?' stroke-dasharray="4 4"':'')+'/><text x="24" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="var(--muted)">'+v+'</text>';});
 s+='<path d="'+H.map(function(x,i){return(i?'L':'M')+X(i).toFixed(1)+' '+Y(x.nota).toFixed(1);}).join('')+'" fill="none" stroke="var(--acc)" stroke-width="2.4" stroke-linejoin="round"/>';
 H.forEach(function(x,i){s+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.nota).toFixed(1)+'" r="'+(x.mode==='sim'?6:4.5)+'" fill="'+scol(subj(x.sid))+'" stroke="var(--panel)" stroke-width="1.5"><title>'+esc(subj(x.sid).name)+' · '+esc(fdate(x.d))+' · '+fnum(x.nota,1)+(x.mode==='sim'?' (simulacro)':'')+'</title></circle>';});
 s+='<text x="'+(W-10)+'" y="'+(Ht-6)+'" text-anchor="end" font-size="11" fill="var(--muted)">últimas '+n+' prácticas · punto grande = simulacro</text>';
 f.innerHTML=s+'</svg>';
}
function familiaHtml(){
 var h='<details class="card lesson"><summary><span class="n">👪</span><span class="tt">Familia ('+st.profiles.length+(st.profiles.length===1?' perfil':' perfiles')+')</span></summary><div class="body">';
 h+=st.profiles.map(function(p){var d=st.data[p.id]||{},days=d.days||{},hist=d.hist||[],con=d.con||{},g=0,n=0;for(var k in con){n++;if(mlev(con[k])===3)g++;}
  var dd={days:days},sk=streak(dd),wm=weekMins(dd),last=hist[hist.length-1];
  return'<div class="nrow" style="cursor:default"><div class="tt"><b>'+esc(p.name)+(p.id===st.pid?' <span class="tag">tú</span>':'')+'</b><span class="muted">'+esc(p.curso)+' · racha '+sk+' · '+wm+' min esta semana · '+g+' de '+n+' conceptos dominados'+(last?' · última nota '+fnum(last.nota,1):'')+'</span></div>'+(p.id===st.pid?'':'<button data-a="pswitch" data-v="'+p.id+'" style="flex:none">Cambiar</button>')+'</div>';}).join('');
 h+='<div class="row" style="margin-top:8px"><button data-a="pnew">＋ Nuevo perfil</button></div>';
 // compartir un apunte
 var N=D().notes;
 h+='<p style="margin:14px 0 6px"><b>Compartir un apunte</b></p><p class="muted" style="margin:0 0 6px">Pasa un apunte (con su resumen, esquema y fichas) a otro perfil de este dispositivo, o crea un código para enviarlo a otro móvil u ordenador.</p>';
 if(N.length){h+='<div class="row"><select id="shNote" style="flex:1 1 220px">'+N.map(function(n){return'<option value="'+n.id+'">'+esc(subj(n.sid).name+' · '+n.title)+'</option>';}).join('')+'</select></div><div class="row" style="margin-top:6px">'+st.profiles.filter(function(p){return p.id!==st.pid;}).map(function(p){return'<button data-a="shto" data-v="'+p.id+'">Pasar a '+esc(p.name)+'</button>';}).join('')+'<button data-a="shcode">Crear código</button></div><textarea id="shBox" hidden readonly rows="3" style="margin-top:6px" aria-label="Código del apunte"></textarea><p class="fb" id="shFb"></p>';}
 else h+='<p class="muted">Aún no tienes apuntes para compartir.</p>';
 h+='<textarea id="shIn" rows="2" placeholder="Pega aquí un código TA1:… para recibir un apunte" aria-label="Pegar código de apunte" style="margin-top:6px"></textarea><div class="row"><button data-a="shimp">Recibir apunte</button></div><p class="fb" id="shMsg"></p>';
 return h+'</div></details>';
}
function notePack(id){var n=note(id);return nGet(id).then(function(b){return{n:JSON.parse(JSON.stringify(n)),s:subj(n.sid).name,b:b||{text:'',gen:{}},c:D().cards.filter(function(c){return c.nid===id;}).map(function(c){return{q:c.q,a:c.a,c:c.c};})};});}
function noteUnpack(P,pid){
 var keep=st.pid;st.pid=pid;var d=D();
 var s=d.subj.filter(function(x){return nz(x.name)===nz(P.s);})[0];if(!s){s={id:uid(),name:P.s||'Otra',c:d.subj.length%7};d.subj.push(s);}
 var n=P.n;n.id=uid();n.sid=s.id;n.date=todayS();d.notes.push(n);
 (P.c||[]).forEach(function(c){d.cards.push({id:uid(),nid:n.id,sid:s.id,q:c.q,a:c.a,c:c.c||'',due:todayS(),ef:2.5,rep:0,iv:0});});
 (n.con||[]).forEach(function(c){conGet(s.id,c,n.id);});
 st.pid=keep;save();return nPut(n.id,P.b).then(function(){return n;});
}

// ================= EVENTOS =================
function tourGo(i){tourI=clamp(i,0,TOUR.length-1);tourShow();}
function quickWeak(){
 var d=D();if(!d.notes.length){toast('Primero sube algún apunte.');go('apuntes');return;}
 var due=conDue(),sid=due.length?due[0].s:(conList().filter(function(o){return o.t;}).sort(function(a,b){return a.sc-b.sc;})[0]||{}).s;
 if(!sid||!d.notes.some(function(n){return n.sid===sid;}))sid=d.notes[d.notes.length-1].sid;
 var c=qcfg();c.sid=sid;c.weak=true;c.mode='prac';c.n=5;V.q=null;V.note=null;go('practicar');qGen();
}
var ACT={
 tab:function(v){if(v===st.tab){if(v==='apuntes'){V.note=null;V.add=false;}if(v==='repasar')V.card=null;}go(v);},
 help:helpOpen,helpclose:helpClose,gsopen:gsOpen,gsclose:gsClose,gsgo:function(v){gsGo(v);},
 jobcancel:function(){if(JOB&&JOB.ctrl)JOB.ctrl.abort();},
 tourstart:function(){tourGo(0);},tourno:function(){st.tour='no';save();rHoy();},tournext:function(){if(tourI>=TOUR.length-1)tourEnd();else tourGo(tourI+1);},tourprev:function(){tourGo(tourI-1);},tourend:tourEnd,
 tts:function(v){var t='';if(v==='text'&&NB[V.note])t=NB[V.note].text;else if(v==='sum'&&NB[V.note])t=NB[V.note].gen.sum||'';else if(v==='qx'){var b=$('qxBox');t=b?b.getAttribute('data-t')||'':'';}else if(v==='card'&&V.card){var c=cardById(V.card.ids[V.card.i]);if(c)t=c.q+(V.card.flip?'. '+c.a:'');}if(t)speak(t);},
 dict:function(v){dictToggle(v);},
 ins:function(v){var p=v.indexOf('|'),id=v.slice(0,p),s=v.slice(p+1),e=$(id);if(!e)return;var a=e.selectionStart==null?e.value.length:e.selectionStart,b=e.selectionEnd==null?a:e.selectionEnd;e.value=e.value.slice(0,a)+s+e.value.slice(b);e.focus();try{e.setSelectionRange(a+s.length,a+s.length);}catch(x){}e.dispatchEvent(new Event('input',{bubbles:true}));},
 // perfil y ajustes
 wcreate:function(){var n=$('wName').value.trim();if(!n){$('wMsg').textContent='Escribe un nombre.';return;}newProfile(n,$('wCurso').value);V.newProf=false;V.q=null;V.note=null;V.card=null;V.qcfg=null;render();if(!st.tour)tourGo(0);},
 wcancel:function(){V.newProf=false;rHoy();},
 pnew:function(){V.newProf=true;go('hoy');},
 pswitch:function(v){st.pid=v;V.q=null;V.note=null;V.card=null;V.qcfg=null;V.sf='';V.conSel=null;clearInterval(simIv);render();toast('Perfil de '+prof().name);},
 pdel:function(){if(!V.delConf){V.delConf=true;rHoy();return;}V.delConf=false;var d=D();d.notes.forEach(function(n){nDel(n.id);});delete st.data[st.pid];st.profiles=st.profiles.filter(function(p){return p.id!==st.pid;});st.pid=st.profiles[0]?st.profiles[0].id:'';V.q=null;V.note=null;V.card=null;V.qcfg=null;saveNow();go('hoy');},
 theme:function(v){st.theme=v;render();},fsize:function(v){st.fs=+v;render();},easy:function(){st.easy=!st.easy;render();},
 sadd:function(){var e=$('sNew'),n=e.value.trim();if(!n)return;var d=D();if(d.subj.some(function(s){return nz(s.name)===nz(n);})){$('sMsg').className='fb no';$('sMsg').textContent='Ya existe.';return;}d.subj.push({id:uid(),name:n,c:d.subj.length%7});save();rHoy();openDetails('Perfil');},
 scol:function(v){var s=subj(v);s.c=((s.c||0)+1)%7;save();rHoy();openDetails('Perfil');},
 sdel:function(v){var d=D(),n=d.notes.filter(function(x){return x.sid===v;}).length;if(n){var m=$('sMsg');m.className='fb no';m.textContent='Esta asignatura tiene '+n+' apuntes. Bórralos o cámbialos de asignatura antes.';return;}d.subj=d.subj.filter(function(s){return s.id!==v;});save();rHoy();openDetails('Perfil');},
 bkfile:function(){backupData().then(function(t){download('taller-estudio-copia-'+todayS()+'.txt',t,'bkMsg');});},
 bkcopy:function(){backupData().then(function(t){copyTxt(t,'bkBox','bkMsg');});},
 bkrest:function(){restoreData($('bkPaste').value).then(function(err){var m=$('bkRMsg');if(err){m.className='fb no';m.textContent=err;return;}V.q=null;V.note=null;V.card=null;V.qcfg=null;render();toast('Copia restaurada.');});},
 // apuntes
 addnote:function(){V.note=null;V.add=true;st.tab='apuntes';render();setTimeout(function(){var e=$('addCard');if(e)e.scrollIntoView({block:'start',behavior:'smooth'});},50);},
 acancel:function(){V.add=false;V.addF=null;rApuntes();},
 asave:aSave,
 akind:function(v){keepAdd();V.addF.kind=v;rApuntes();},
 sf:function(v){V.sf=v;rApuntes();},
 nopen:function(v){openNote(v,'texto');},
 nback:function(){V.note=null;V.delN=false;rApuntes();window.scrollTo(0,0);},
 nv:function(v){V.nv=v;V.edit=false;V.delN=false;document.querySelectorAll('#t-apuntes .tabs .seg').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===v));});nvRefresh();},
 nedit:function(){V.edit=true;nvRefresh();},neditx:function(){V.edit=false;nvRefresh();},
 nsave:function(){var n=note(V.note),b=NB[V.note];b.text=$('nEdit').value;n.len=b.text.length;nPut(n.id,b);V.edit=false;save();nvRefresh();toast('Cambios guardados.');},
 nclean:function(){gen('clean');},
 ndel:function(){if(!V.delN){V.delN=true;nvRefresh();return;}var d=D(),id=V.note;d.notes=d.notes.filter(function(n){return n.id!==id;});d.cards=d.cards.filter(function(c){return c.nid!==id;});d.rec=d.rec.filter(function(x){return x!==id;});delete d.tutor[id];d.exams.forEach(function(e){e.nids=e.nids.filter(function(x){return x!==id;});});nDel(id);V.note=null;V.delN=false;save();rApuntes();toast('Apunte borrado.');},
 ncopy:function(v){var b=NB[V.note];if(b&&b.gen[v])copyTxt(plain(b.gen[v]),'cpBox','cpFb');},
 npractice:function(){var n=note(V.note);if(!n)return;var c=qcfg();c.sid=n.sid;c.nids=[n.id];c.weak=false;V.q=null;go('practicar');},
 gen:function(v){gen(v);},
 sumlen:function(v){V.sumLen=v;nvRefresh();},diat:function(v){V.diaT=v;nvRefresh();},
 cardadd:function(){var n=note(V.note),q=$('cfQ').value.trim(),a=$('cfA').value.trim();if(!n||!q||!a){toast('Escribe la pregunta y la respuesta.');return;}D().cards.push({id:uid(),nid:n.id,sid:n.sid,q:q,a:a,c:'',due:todayS(),ef:2.5,rep:0,iv:0});save();nvRefresh();toast('Ficha añadida.');},
 carddel:function(v){var d=D();d.cards=d.cards.filter(function(c){return c.id!==v;});save();nvRefresh();},
 tsend:tSend,tmode:function(v){V.tMode=v;nvRefresh();},tclear:function(){delete D().tutor[V.note];save();nvRefresh();},
 cons:function(){var n=note(V.note);run('gSt','Buscando los conceptos clave',function(o){return needCons(n,o);}).then(function(){nvRefresh();});},
 feyc:function(v){var f=$('fIn');V.feyTxt=f&&V.feyC===v?f.value:'';if(V.feyC!==v)V.feyTxt='';V.feyC=v;nvRefresh();},
 feyev:feyEval,
 // practicar
 qweak:quickWeak,
 qgen:qGen,
 qnid:function(v){keepQ();var c=qcfg(),i=c.nids.indexOf(v);if(i>=0)c.nids.splice(i,1);else c.nids.push(v);rPracticar();},
 qweakt:function(){keepQ();var c=qcfg();c.weak=!c.weak;rPracticar();},
 qtype:function(v){keepQ();var c=qcfg(),i=c.types.indexOf(v);if(i>=0){if(c.types.length>1)c.types.splice(i,1);}else c.types.push(v);rPracticar();},
 qmode:function(v){keepQ();qcfg().mode=v;rPracticar();},
 qans:function(v){var p=v.split(':'),q=V.q.qs[+p[0]];if(q.done)return;q.ans=q.tipo==='vf'?p[1]==='true':+p[1];var box=document.querySelectorAll('[data-a="qans"][data-v^="'+p[0]+':"]');box.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===v));});},
 qord:function(v){var p=v.split(':').map(Number),q=V.q.qs[p[0]],a=p[1],b=a+p[2];if(b<0||b>=q.cur.length)return;var t=q.cur[a];q.cur[a]=q.cur[b];q.cur[b]=t;keepScroll(function(){rPracticar();mathIn($('t-practicar'));});},
 qhint:function(){var q=V.q.qs[V.q.i];readAns(V.q.i);if(q.hints<q.pistas.length)q.hints++;rPracticar();mathIn($('t-practicar'));},
 qskip:qNext,qcheck:qCheck,qnext:qNext,qexplain:qExplain,
 qagain:function(){var q=V.q.qs[V.q.i];if(!numRoll(q))return;delete q.ans;q.done=false;q.hints=0;q.score=0;q.err='';q.com='';q.falta='';rPracticar();mathIn($('t-practicar'));},
 qquit:function(){if(V.q&&V.q.mode==='sim'&&!V.q.res&&!V.qq){V.qq=1;toast('Pulsa otra vez «Abandonar» para salir sin nota.');setTimeout(function(){V.qq=0;},4000);return;}V.qq=0;V.q=null;clearInterval(simIv);rPracticar();window.scrollTo(0,0);},
 qnew:function(){V.q=null;rPracticar();window.scrollTo(0,0);},
 qfails:function(){var f=V.q.qs.filter(function(q){return!q.done||q.score<0.6;});V.q=null;retryQs(f);},
 simdone:function(){if(!V.qd){var miss=V.q.qs.filter(function(q,k){readAns(k);return!hasAns(q);}).length;if(miss){V.qd=1;toast('Tienes '+miss+(miss===1?' pregunta':' preguntas')+' sin responder. Pulsa «Entregar» otra vez para entregar igualmente.');setTimeout(function(){V.qd=0;},5000);return;}}V.qd=0;simDeliver();},
 calc:calc,
 plot:function(){V.plot={f1:$('gF1').value,f2:$('gF2').value,f3:$('gF3').value,x0:+$('gX0').value,x1:+$('gX1').value};drawPlot();},
 // repasar
 cardstart:function(v){cardStart(v||'');},
 cflip:function(){if(!V.card)return;V.card.flip=!V.card.flip;rRepasar();mathIn($('t-repasar'));},
 crate:function(v){cardRate(+v);},
 cardend:function(){V.card=null;rRepasar();window.scrollTo(0,0);},
 consel:function(v){V.conSel=V.conSel===v?null:v;keepScroll(function(){rRepasar();});},
 gocon:function(v){V.conSel=v;go('repasar');setTimeout(function(){var e=$('conAct');if(e)e.scrollIntoView({block:'center',behavior:'smooth'});},60);},
 conprac:function(){conPractice(V.conSel);},
 confey:function(){var o=D().con[V.conSel];if(!o||!o.nid)return;var n=note(o.nid);if(n&&(n.con||[]).indexOf(o.n)<0){n.con=(n.con||[]).concat([o.n]);}V.feyC=o.n;V.feyTxt='';V.feyR=null;openNote(o.nid,'feyn');},
 conopen:function(){var o=D().con[V.conSel];if(o&&o.nid)openNote(o.nid,'texto');},
 errretry:function(){errRetry();},errone:function(v){errRetry([v]);},
 errdel:function(v){var d=D();d.err=d.err.filter(function(e){return e.id!==v;});save();keepScroll(rRepasar);},
 // plan
 exnew:function(){V.exForm=true;V.exF=null;rPlan();},excancel:function(){V.exForm=false;V.exF=null;rPlan();},
 enid:function(v){keepEx();var f=V.exF,i=f.nids.indexOf(v);if(i>=0)f.nids.splice(i,1);else f.nids.push(v);rPlan();},
 exsave:exSave,
 exopen:function(v){V.exOpen=V.exOpen===v?null:v;keepScroll(rPlan);},
 exdel:function(v){if(V.exDel!==v){V.exDel=v;keepScroll(rPlan);return;}var d=D();d.exams=d.exams.filter(function(e){return e.id!==v;});V.exDel=null;save();rPlan();},
 exreplan:function(v){var ex=exById(v);if(!ex)return;var doneT={};ex.tasks.forEach(function(k){if(k.done)doneT[k.a]=1;});ex.tasks=mkPlan(ex).filter(function(k){return!doneT[k.a]||k.a==='cards';});save();keepScroll(rPlan);toast('Plan rehecho desde hoy con lo que te queda.');},
 tkdone:function(v){var p=v.split(':'),ex=exById(p[0]),k=ex&&ex.tasks[+p[1]];if(!k)return;k.done=!k.done;save();keepScroll(function(){if(st.tab==='hoy')rHoy();else rPlan();});},
 tkgo:tkGo,
 pomogo:pomoGo,
 pomoreset:function(){POMO.run=false;clearInterval(POMO.iv);POMO.mode='work';POMO.left=POMO.len*60;rPlan();},
 pomolen:function(v){if(POMO.run)return toast('Pausa el temporizador para cambiar la duración.');POMO.len=+v;POMO.mode='work';POMO.left=POMO.len*60;rPlan();},
 // progreso / familia
 shto:function(v){var id=$('shNote').value,p=st.profiles.filter(function(x){return x.id===v;})[0];notePack(id).then(function(P){return noteUnpack(P,v);}).then(function(){var m=$('shFb');m.className='fb ok';m.textContent='Apunte pasado a '+p.name+'.';});},
 shcode:function(){notePack($('shNote').value).then(function(P){copyTxt('TA1:'+b64e(JSON.stringify(P)),'shBox','shFb');});},
 shimp:function(){var t=$('shIn').value.trim(),m=$('shMsg');m.className='fb no';if(t.indexOf('TA1:')!==0){m.textContent='El código debe empezar por TA1:';return;}var P;try{P=JSON.parse(b64d(t.slice(4)));}catch(e){m.textContent='No he podido leer ese código.';return;}if(!P||!P.n||!P.b){m.textContent='El código no es un apunte de Taller de Estudio.';return;}noteUnpack(P,st.pid).then(function(n){m.className='fb ok';m.textContent='Apunte «'+n.title+'» recibido en '+subj(n.sid).name+'.';$('shIn').value='';});}
};
function openDetails(txt){document.querySelectorAll('#t-hoy details.lesson').forEach(function(d){if(d.querySelector('summary').textContent.indexOf(txt)>=0)d.open=true;});}
function keepScroll(fn){var y=window.scrollY;fn();window.scrollTo(0,y);}
function keepAdd(){var a=V.addF;if(!a)return;var e;if((e=$('aSid')))a.sid=e.value;if((e=$('aTema')))a.tema=e.value;if((e=$('aTitle')))a.title=e.value;if((e=$('aText')))a.text=e.value;}
function keepQ(){var c=qcfg(),e;if((e=$('qN')))c.n=+e.value;if((e=$('qMins')))c.mins=+e.value;if((e=$('qStyle')))c.style=e.value;}
function keepEx(){var f=V.exF,e;if(!f)return;if((e=$('eDate')))f.date=e.value;if((e=$('eName')))f.name=e.value;}

document.addEventListener('click',function(ev){
 var t=ev.target.closest('[data-a]');if(!t||t.disabled)return;
 var a=t.getAttribute('data-a'),f=ACT[a];if(!f)return;
 if(t.tagName==='A')ev.preventDefault();
 lastAct=Date.now();
 var keepY=['tab','nv','qnext','qnew','cardend','nback','addnote','pnew','gsgo','nopen'].indexOf(a)<0&&t.closest('section')&&!/^(tour|help)/.test(a);
 var y=window.scrollY;
 try{f(t.getAttribute('data-v')||'');}catch(e){console.error(e);toast('Algo ha fallado: '+e.message);}
 if(keepY&&['theme','fsize','easy','sadd','scol','sdel','qnid','qweakt','qtype','qmode','akind','sf','enid','pomolen','pomoreset','qhint','exnew'].indexOf(a)>=0)window.scrollTo(0,y);
});
document.addEventListener('change',function(ev){
 var t=ev.target,id=t.id;
 if(id==='pName'){var p=prof(),v=t.value.trim();if(p&&v){p.name=v;save();rNav();}}
 else if(id==='pCurso'){prof().curso=t.value;save();rNav();toast('Curso cambiado: la IA adaptará sus explicaciones a '+t.value+'.');}
 else if(t.classList.contains('sName')){var s=subj(t.getAttribute('data-sid')),v2=t.value.trim();if(s.id&&v2){s.name=v2;save();}}
 else if(id==='apiKey'){st.key=t.value.trim();save();aiRefresh();}
 else if(id==='apiModel'){st.model=t.value;save();}
 else if(id==='bkIn'){var fl=t.files&&t.files[0];if(!fl)return;fl.text().then(restoreData).then(function(err){var m=$('bkRMsg');if(err){m.className='fb no';m.textContent=err;return;}V.q=null;V.note=null;V.card=null;V.qcfg=null;render();toast('Copia restaurada.');});}
 else if(id==='aSid'){keepAdd();}
 else if(id==='nSid'||id==='nTema'||id==='nTitle'){var n=note(V.note);if(!n)return;if(id==='nSid'){n.sid=t.value;n.con&&n.con.forEach(function(c){conGet(n.sid,c,n.id);});D().cards.forEach(function(c){if(c.nid===n.id)c.sid=n.sid;});}if(id==='nTema')n.tema=t.value.trim();if(id==='nTitle'&&t.value.trim())n.title=t.value.trim();save();}
 else if(id==='qSid'){keepQ();var c=qcfg();c.sid=t.value;c.nids=[];c.style='';V.sf=t.value;rPracticar();}
 else if(id==='qN'||id==='qMins'||id==='qStyle'){keepQ();}
 else if(id==='eSid'){keepEx();V.exF.sid=t.value;V.exF.nids=[];rPlan();}
 else if(t.classList.contains('exGrade')){var ex=exById(t.getAttribute('data-v'));if(ex){var g=parseFloat(t.value.replace(',','.'));ex.grade=isFinite(g)?clamp(g,0,10):null;save();}}
});
document.addEventListener('input',function(ev){
 var t=ev.target;
 if(t.id==='gsIn')gsSearch(t.value);
 else if(t.id==='fIn')V.feyTxt=t.value;
 else if(t.id==='aText'&&V.addF)V.addF.text=t.value;
});
document.addEventListener('keydown',function(ev){
 if(ev.key==='Escape'){var g=$('gs'),h=$('hlp'),tr=$('tour');if(g&&!g.hidden){gsClose();return;}if(h&&!h.hidden){helpClose();return;}if(tr&&!tr.hidden){tourEnd();return;}}
 var t=ev.target;
 if(ev.key==='Enter'||ev.key===' '){if(t.getAttribute&&t.getAttribute('role')==='button'&&t.hasAttribute('data-a')){ev.preventDefault();t.click();return;}}
 if(ev.key!=='Enter')return;
 if(t.id==='cIn'){ev.preventDefault();calc();}
 else if(t.id==='sNew'){ev.preventDefault();ACT.sadd();}
 else if(t.id==='wName'){ev.preventDefault();ACT.wcreate();}
 else if(t.id==='tIn'&&!ev.shiftKey&&window.matchMedia('(pointer:fine)').matches){ev.preventDefault();tSend();}
 else if(/^gF|^gX/.test(t.id)){ev.preventDefault();ACT.plot();}
 else if(t.classList&&t.classList.contains('qhz')){ev.preventDefault();var nx=t.parentNode.querySelectorAll('.qhz'),i=[].indexOf.call(nx,t);if(nx[i+1])nx[i+1].focus();}
});
document.addEventListener('toggle',function(ev){if(ev.target.id==='toolPlot'){V.plotOpen=ev.target.open;if(ev.target.open)setTimeout(drawPlot,30);}},true);
window.addEventListener('beforeunload',saveNow);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')saveNow();});
