
// ================= MEJORAS 1.1 =================
ACH.push(['ses','Constancia','Completar una sesión de estudio guiada',function(d){return(d.stats.ses||0)>=1;}]);
ACH.push(['ej','Ojo de profe','Corregir un ejercicio de tu cuaderno',function(d){return(d.stats.ej||0)>=1;}]);
HELP.hoy.s.unshift('«Sesión de hoy» junta en orden lo que más te conviene (fichas, puntos débiles y tareas del plan). Pulsa «Empezar» y sigue la barra amarilla de arriba.');
HELP.practicar.s.push('«Ejercicio de tu cuaderno»: haz una foto a un ejercicio (y a tu solución). La IA te dice en qué paso te has equivocado, te guía sin darte la solución o te lo resuelve, y luego te pone otros parecidos.');
HELP.practicar.s.push('Con 🖨 puedes imprimir un simulacro para hacerlo en papel, con las soluciones en otra hoja.');
HELP.apuntes.s.push('El resumen, el esquema y las fichas se pueden imprimir (🖨). Las fichas salen listas para recortar.');
TOUR[3][2]+=' Y en «Ejercicio de tu cuaderno» haces una foto a un problema y te dice dónde te has equivocado.';

// ---------- sesión guiada ----------
function sesBuild(){
 var d=D(),S=[],cd=cardsDue().length;
 if(cd)S.push({k:'cards',t:'Repasar '+Math.min(cd,40)+(cd===1?' ficha':' fichas'),m:Math.max(2,Math.ceil(Math.min(cd,40)*0.4))});
 if(d.notes.length&&(conDue().length||conList().some(function(o){return o.t&&o.sc<0.8;})))S.push({k:'weak',t:'5 preguntas de tus puntos débiles',m:6});
 todayTasks().filter(function(x){var a=x.k.a.split(':')[0];return a!=='cards'&&a!=='weak';}).slice(0,2).forEach(function(x){S.push({k:'task',v:x.ex.id+':'+x.i,t:x.k.t,m:x.k.a.indexOf('sim')===0?30:10});});
 var last=d.notes.filter(function(n){return n.kind!=='examen';}).slice(-1)[0];
 if(S.length<2&&last)S.push({k:'recent',v:last.id,t:'Práctica rápida de «'+last.title+'»',m:6});
 return S;
}
function sesCard(){
 if(V.ses)return'';
 var S=sesBuild();if(!S.length)return'';
 var m=S.reduce(function(a,s){return a+s.m;},0);
 return'<div class="card tourbox"><p class="big" style="margin:0 0 4px;color:inherit">Sesión de hoy · unos '+m+' min</p><ol style="margin:4px 0 10px;padding-left:22px">'+S.map(function(s){return'<li>'+esc(s.t)+'</li>';}).join('')+'</ol><div class="row"><button class="main" data-a="sesgo" style="flex:1;min-height:52px">▶ Empezar la sesión</button></div></div>';
}
function sesRun(){
 var s=V.ses.steps[V.ses.i];if(!s){sesDone();return;}
 V.note=null;V.card=null;V.q=null;
 if(s.k==='cards')cardStart();
 else if(s.k==='weak')quickWeak();
 else if(s.k==='task')tkGo(s.v);
 else if(s.k==='recent'){var n=note(s.v);if(!n){sesNext();return;}var c=qcfg();c.sid=n.sid;c.nids=[n.id];c.weak=false;c.mode='prac';c.n=5;go('practicar');qGen();}
 sesBar();
}
function sesNext(){if(!V.ses)return;if(s0())return;V.ses.i++;if(V.ses.i>=V.ses.steps.length)sesDone();else sesRun();function s0(){return JOB&&(toast('Espera a que termine la IA.'),true);}}
function sesDone(){var d=D();d.stats.ses=(d.stats.ses||0)+1;V.ses=null;V.card=null;V.q=null;save();sesBar();go('hoy');toast('🎉 ¡Sesión completada! Buen trabajo.');}
function sesBar(){
 var b=$('sesBar');if(!b){b=document.createElement('div');b.id='sesBar';var s=$('t-hoy');s.parentNode.insertBefore(b,s);}
 if(!V.ses||(V.q&&V.q.mode==='sim'&&!V.q.res)){b.hidden=true;return;}
 var S=V.ses,s=S.steps[S.i];b.hidden=false;
 b.innerHTML='<div class="simbar" style="background:var(--yl-bg);color:var(--yl-fg);border:1.5px solid var(--yl-line);margin-bottom:10px"><span style="flex:1;min-width:0"><b>Sesión · paso '+(S.i+1)+' de '+S.steps.length+'</b><br><span style="font-size:13px">'+esc(s?s.t:'')+'</span></span><button data-a="sesend" style="flex:none">Terminar</button><button class="main" data-a="sesnext" style="flex:none">'+(S.i<S.steps.length-1?'Siguiente →':'Acabar ✓')+'</button></div>';
}
var _render=render;render=function(){_render();sesBar();};

// ---------- apunte de ejemplo ----------
var DEMO={title:'La célula (ejemplo)',tema:'Tema 1 · La célula',
 text:'## La célula\nLa **célula** es la unidad básica de los seres vivos: es la estructura más pequeña capaz de realizar las tres funciones vitales (nutrición, relación y reproducción).\n\n## Teoría celular\n- Todos los seres vivos están formados por una o más células.\n- La célula es la unidad funcional: en ella ocurren las reacciones necesarias para la vida.\n- Toda célula procede de otra célula ya existente.\n\n## Partes comunes\n- **Membrana plasmática**: envuelve la célula y controla qué entra y qué sale.\n- **Citoplasma**: medio acuoso donde están los orgánulos.\n- **Material genético (ADN)**: contiene la información para que la célula funcione y se reproduzca.\n\n## Tipos de células\n- **Procariota**: sin núcleo; el ADN está libre en el citoplasma. Ejemplo: las bacterias.\n- **Eucariota**: con núcleo, que guarda el ADN, y con orgánulos membranosos. Ejemplo: células animales y vegetales.\n\n## Célula animal y vegetal\nLa célula vegetal tiene **pared celular** (de celulosa), **cloroplastos** (donde se hace la fotosíntesis) y una **vacuola** grande. La célula animal no tiene pared celular ni cloroplastos y sus vacuolas son pequeñas.\n\n## Orgánulos importantes\n- **Mitocondrias**: obtienen energía de los nutrientes (respiración celular).\n- **Ribosomas**: fabrican proteínas.\n- **Núcleo**: guarda el ADN y dirige la actividad de la célula.',
 sum:'## Lo esencial\n- La **célula** es la unidad básica de la vida: hace las tres funciones vitales.\n- **Teoría celular**: todo ser vivo está hecho de células, en ellas ocurre la vida y toda célula viene de otra.\n- Partes comunes: **membrana plasmática**, **citoplasma** y **ADN**.\n- **Procariota** (sin núcleo, bacterias) frente a **eucariota** (con núcleo, animales y plantas).\n- La célula **vegetal** tiene pared celular, cloroplastos y una vacuola grande; la **animal**, no.\n- **Mitocondrias** = energía · **Ribosomas** = proteínas · **Núcleo** = guarda el ADN.',
 sch:{titulo:'La célula',ramas:[{t:'Teoría celular',h:[{t:'Seres vivos hechos de células'},{t:'Unidad funcional'},{t:'Toda célula viene de otra'}]},{t:'Partes comunes',h:[{t:'Membrana plasmática',d:'controla lo que entra y sale'},{t:'Citoplasma'},{t:'ADN'}]},{t:'Tipos',h:[{t:'Procariota',d:'sin núcleo · bacterias'},{t:'Eucariota',d:'con núcleo · animales y plantas'}]},{t:'Animal y vegetal',h:[{t:'Pared celular (vegetal)'},{t:'Cloroplastos (vegetal)'},{t:'Vacuola grande (vegetal)'}]},{t:'Orgánulos',h:[{t:'Mitocondrias',d:'energía'},{t:'Ribosomas',d:'proteínas'},{t:'Núcleo',d:'guarda el ADN'}]}]},
 dia:{tipo:'tabla',titulo:'Célula animal y célula vegetal',columnas:['Característica','Animal','Vegetal'],filas:[['Pared celular','No','Sí, de celulosa'],['Cloroplastos','No','Sí'],['Vacuolas','Pequeñas','Una grande'],['Forma','Variable','Más regular'],['Núcleo','Sí','Sí']]},
 cards:[['¿Cuáles son las tres funciones vitales?','Nutrición, relación y reproducción.','Funciones vitales'],['¿Qué dice la teoría celular?','Todos los seres vivos están formados por células, la célula es la unidad funcional y toda célula procede de otra.','Teoría celular'],['¿Qué diferencia una célula procariota de una eucariota?','La procariota no tiene núcleo (ADN libre en el citoplasma); la eucariota sí.','Procariota y eucariota'],['¿Qué tres estructuras tiene la célula vegetal y no la animal?','Pared celular, cloroplastos y una vacuola grande.','Célula animal y vegetal'],['¿Para qué sirven las mitocondrias?','Para obtener energía de los nutrientes (respiración celular).','Orgánulos'],['¿Qué fabrican los ribosomas?','Proteínas.','Orgánulos']],
 con:['Teoría celular','Funciones vitales','Procariota y eucariota','Célula animal y vegetal','Orgánulos','Membrana plasmática']};
function demoAdd(){
 var d=D(),s=d.subj.filter(function(x){return/biolog/i.test(x.name);})[0];
 if(!s){s={id:uid(),name:'Biología y Geología',c:d.subj.length%7};d.subj.push(s);}
 var n={id:uid(),sid:s.id,tema:DEMO.tema,title:DEMO.title,date:todayS(),kind:'apuntes',len:DEMO.text.length,con:DEMO.con.slice(),demo:true};
 d.notes.push(n);DEMO.con.forEach(function(c){conGet(s.id,c,n.id);});
 DEMO.cards.forEach(function(c){d.cards.push({id:uid(),nid:n.id,sid:s.id,q:c[0],a:c[1],c:c[2],due:todayS(),ef:2.5,rep:0,iv:0});});
 save();
 nPut(n.id,{text:DEMO.text,gen:{sum:DEMO.sum,sumLen:'breve',sch:JSON.parse(JSON.stringify(DEMO.sch)),dia:JSON.parse(JSON.stringify(DEMO.dia))}}).then(function(){openNote(n.id,'resumen');toast('Apunte de ejemplo listo. Mira las pestañas: Resumen, Esquema, Mapa, Diagrama, Fichas… Puedes borrarlo cuando quieras.');});
}

// ---------- imprimir ----------
var PRT_CSS='body{font:15px/1.5 Inter,Arial,sans-serif;color:#111;margin:0}h1{font:700 22px Arial,sans-serif;margin:0 0 4px}.pmeta{color:#555;margin:0 0 16px;font-size:13px}.pq{break-inside:avoid;margin:0 0 16px}.pq b.n{margin-right:6px}.ln{border-bottom:1px solid #999;height:26px}.pb{break-before:page;page-break-before:always}.pcards{width:100%;border-collapse:collapse}.pcards td{border:1px dashed #888;padding:14px;width:50%;vertical-align:middle;height:90px}.pcards td.q{font-weight:700}.outline ul{margin:2px 0 2px 18px;padding:0}.outline li{margin:2px 0}h2,h3{margin:14px 0 6px}table{border-collapse:collapse}th,td{border:1px solid #bbb;padding:4px 8px}.pans{color:#0a5;font-weight:600}';
function prtOutline(L){return'<ul>'+(L||[]).map(function(r){return'<li><b>'+esc(r.t||'')+'</b>'+(r.d?' — '+esc(r.d):'')+(r.h&&r.h.length?prtOutline(r.h):'')+'</li>';}).join('')+'</ul>';}
function lines(n){var h='';for(var i=0;i<n;i++)h+='<div class="ln"></div>';return h;}
function qPaper(q,k){
 var e=esc(q.tipo==='num'?subst(q.enunciado,q):q.enunciado),h='<div class="pq"><b class="n">'+(k+1)+'.</b>';
 if(q.tipo==='test')h+=e+'<div style="margin:6px 0 0 18px">'+q.opciones.map(function(o,i){return'<div>☐ '+'ABCDEFG'[i]+') '+esc(o)+'</div>';}).join('')+'</div>';
 else if(q.tipo==='vf')h+=e+'<div style="margin:6px 0 0 18px">☐ Verdadero &nbsp;&nbsp; ☐ Falso</div>';
 else if(q.tipo==='huecos')h+=e.replace(/_{3,}/g,'______________');
 else if(q.tipo==='ordenar')h+=e+' <i>(numera del 1 al '+q.cur.length+')</i><div style="margin:6px 0 0 18px">'+q.cur.map(function(ix){return'<div>___ '+esc(q.elementos[ix])+'</div>';}).join('')+'</div>';
 else if(q.tipo==='relacionar')h+=e+' <i>(escribe la letra)</i><table style="margin:6px 0 0 18px;border:0"><tr><td style="border:0;vertical-align:top">'+q.pares.map(function(p,i){return'<div>'+(i+1)+'. '+esc(p[0])+' → ___</div>';}).join('')+'</td><td style="border:0;vertical-align:top;padding-left:24px">'+q.right.map(function(r,j){return'<div>'+'abcdefgh'[j]+') '+esc(q.pares[r][1])+'</div>';}).join('')+'</td></tr></table>';
 else if(q.tipo==='num')h+=e+lines(5)+'<div style="margin-top:6px">Resultado: ________________ '+esc(q.unidad||'')+'</div>';
 else h+=e+lines(q.tipo==='corta'?3:10);
 return h+'</div>';
}
function qSol(q,k){
 var s='';
 if(q.tipo==='test')s='ABCDEFG'[q.correcta]+') '+esc(q.opciones[q.correcta]);
 else if(q.tipo==='vf')s=q.correcta?'Verdadero':'Falso';
 else if(q.tipo==='huecos')s=q.huecos.map(esc).join(' · ');
 else if(q.tipo==='ordenar')s=q.elementos.map(function(x,i){return(i+1)+'. '+esc(x);}).join(' · ');
 else if(q.tipo==='relacionar')s=q.pares.map(function(p,i){return(i+1)+'-'+'abcdefgh'[q.right.indexOf(i)];}).join(', ');
 else if(q.tipo==='num')s=fnum(q.res,q.decimales)+' '+esc(q.unidad||'')+(q.resolucion?'<div>'+md(subst(q.resolucion,q,true))+'</div>':'');
 else s=md(q.respuesta||'');
 return'<div class="pq"><b class="n">'+(k+1)+'.</b> <span class="pans">'+s+'</span>'+(q.explicacion?'<div style="color:#444;font-size:13px">'+esc(q.explicacion)+'</div>':'')+'</div>';
}
function prtBuild(v){
 var p=prof(),meta=(p?esc(p.name)+' · '+esc(p.curso)+' · ':'')+esc(fdate(todayS()));
 if(v==='quiz'||v==='quizsol'){var Q=V.q;if(!Q)return null;var s=subj(Q.sid);
  var h='<h1>'+(Q.mode==='sim'?'Simulacro de examen':'Práctica')+' · '+esc(s.name)+'</h1><p class="pmeta">'+meta+' · Nombre: ______________________</p>'+Q.qs.map(qPaper).join('');
  h+='<div class="pb"></div><h1>Soluciones</h1><p class="pmeta">'+esc(s.name)+'</p>'+Q.qs.map(qSol).join('');
  return{t:'Examen '+s.name,h:h};}
 var n=note(V.note),b=NB[V.note];if(!n||!b)return null;var hd='<h1>'+esc(n.title)+'</h1><p class="pmeta">'+esc(subj(n.sid).name)+(n.tema?' · '+esc(n.tema):'')+' · '+meta+'</p>';
 if(v==='sum')return{t:n.title+' · resumen',h:hd+'<div class="md">'+md(b.gen.sum||'')+'</div>'};
 if(v==='text')return{t:n.title,h:hd+'<div class="md">'+md(b.text||'')+'</div>'};
 if(v==='sch'){var g=b.gen.sch||{};return{t:n.title+' · esquema',h:hd+'<div class="outline"><h2>'+esc(g.titulo||n.title)+'</h2>'+prtOutline(g.ramas)+'</div>'};}
 if(v==='cards'){var C=D().cards.filter(function(c){return c.nid===n.id;});return{t:n.title+' · fichas',h:hd+'<p class="pmeta">Recorta cada fila y dóblala por la línea del medio: pregunta delante, respuesta detrás.</p><table class="pcards">'+C.map(function(c){return'<tr><td class="q">'+esc(c.q)+'</td><td>'+esc(c.a)+'</td></tr>';}).join('')+'</table>'};}
 return null;
}
function prtGo(v){
 var r=prtBuild(v);if(!r)return;
 var box=$('printBox');if(!box){box=document.createElement('div');box.id='printBox';document.body.appendChild(box);}
 box.innerHTML='<style>@media print{'+PRT_CSS.replace(/(^|\})([^{}]+)\{/g,function(m,a,sel){return a+sel.split(',').map(function(x){return'#printBox '+x.trim().replace(/^body$/,'');}).join(',')+'{';})+'}</style>'+r.h;
 lib('katex').then(function(){mathIn(box);}).catch(function(){}).then(function(){
  setTimeout(function(){document.body.classList.add('printing');var done=false;function off(){if(done)return;done=true;document.body.classList.remove('printing');}window.addEventListener('afterprint',off,{once:true});try{window.print();}catch(e){off();toast('Este navegador no deja imprimir desde aquí. Usa «Descargar».');}setTimeout(off,1500);},120);
 });
}
function prtDl(v,msgId){
 var r=prtBuild(v);if(!r)return;var K=CDN+'KaTeX/0.16.9/';
 var html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(r.t)+'</title><link rel="stylesheet" href="'+K+'katex.min.css"><style>'+PRT_CSS+'body{max-width:760px;margin:24px auto;padding:0 16px}@media print{body{margin:0 auto}}</style></head><body>'+r.h+
  '<script defer src="'+K+'katex.min.js"><\/script><script defer src="'+K+'contrib/auto-render.min.js" onload="renderMathInElement(document.body,{delimiters:[{left:\'$$\',right:\'$$\',display:true},{left:\'$\',right:\'$\',display:false}]})"><\/script></body></html>';
 download(r.t.replace(/[^\wáéíóúñü ·.-]+/gi,'').replace(/\s+/g,'-').toLowerCase().slice(0,60)+'.html',html,msgId);
}
function prtBtns(v,id){return'<button data-a="prt" data-v="'+v+'">🖨 Imprimir</button><button data-a="prtdl" data-v="'+v+':'+id+'">Descargar para imprimir</button>';}

// ---------- ejercicio de tu cuaderno ----------
var XREAD='Transcribe fielmente lo que aparece en estas imágenes: el enunciado del ejercicio y, si lo hay, todo lo que ha escrito el estudiante para resolverlo, paso a paso y en el mismo orden. Usa Markdown sencillo y escribe las fórmulas en LaTeX entre $...$. Separa con los títulos "## Enunciado" y "## Solución del estudiante" (este último solo si hay solución escrita). No corrijas nada: copia también los errores. Si algo no se lee, escribe [ilegible]. Devuelve solo la transcripción.';
function xs(){if(!V.x)V.x={sid:qcfg().sid,mode:'corrige',txt:'',read:'',res:null,chat:[]};return V.x;}
function xHtml(){
 var x=xs(),d=D(),open=!!(V.xOpen||x.read);
 var h='<details class="card lesson" id="xCard"'+(open?' open':'')+'><summary><span class="n">📷</span><span class="tt">Ejercicio de tu cuaderno o del libro</span></summary><div class="body">';
 h+='<p class="muted" style="margin:0 0 8px">Haz una foto al ejercicio (y a tu solución, si la tienes) o escríbelo. La IA te dice en qué paso te has equivocado, te guía sin darte la solución o te lo resuelve. Después te pone otros parecidos para practicar.</p>';
 h+='<div class="row"><label class="lbl"><span>Asignatura</span><select id="xSid">'+d.subj.map(function(s){return'<option value="'+s.id+'"'+(s.id===x.sid?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select></label></div>';
 h+='<p style="margin:10px 0 6px"><b>¿Qué quieres?</b></p><div class="row">'+segB('xmode','corrige','✔ Corrige mi solución',x.mode==='corrige')+segB('xmode','guia','🧭 Guíame paso a paso',x.mode==='guia')+segB('xmode','resuelve','💡 Resuélvemelo',x.mode==='resuelve')+'</div>';
 h+='<p style="margin:10px 0 4px"><b>Fotos</b> <span class="muted">(puedes elegir varias)</span></p><div class="row"><label style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0 16px;min-height:48px;border-radius:10px;background:var(--ctl);font-weight:600">📷 Hacer una foto o elegir imágenes<input type="file" id="xFiles" multiple accept="image/*" hidden></label><span id="xFn" class="muted"></span></div>';
 h+='<p style="margin:10px 0 4px"><b>O escríbelo</b></p><textarea id="xText" rows="4" placeholder="Enunciado y, si quieres que lo corrija, tu solución…">'+esc(x.txt)+'</textarea><div class="row">'+micBtn('xText')+'</div>'+(isMath(x.sid)?mtb('xText'):'');
 h+='<div class="row" style="margin-top:10px"><button class="main" data-a="xgo" style="flex:1;min-height:52px">'+(x.mode==='corrige'?'Corregir':x.mode==='guia'?'Empezar a resolverlo juntos':'Resolver paso a paso')+'</button>'+(x.read?'<button data-a="xclear">Otro ejercicio</button>':'')+'</div><div id="xSt" style="margin-top:8px"></div>';
 h+='<div id="xOut">'+xOutHtml()+'</div>';
 return h+'</div></details>';
}
function xOutHtml(){
 var x=V.x;if(!x||!x.read)return'';
 var h='<details style="margin-top:10px;padding:8px 12px"><summary class="muted">Lo que he leído del ejercicio</summary><div class="md">'+md(x.read)+'</div><p class="muted">Si algo está mal leído, corrígelo arriba en «O escríbelo» y vuelve a pulsar.</p></details>';
 var r=x.res;
 if(x.mode==='corrige'&&r){
  if(r.hay_solucion===false)h+='<div class="fbk mid"><b>No he encontrado tu solución en lo que has subido.</b><p>Aquí tienes la resolución. Si quieres que corrija la tuya, súbela o escríbela.</p></div>';
  else{var nt=clamp(+r.nota||0,0,10),cl=nt>=8?'ok':nt>=5?'mid':'no';
   h+='<div class="fbk '+cl+'"><p class="big" style="margin:0">'+fnum(nt,1)+' / 10 · '+(nt>=8?'¡Bien resuelto!':nt>=5?'Casi':'Hay que revisarlo')+'</p>'+(r.tipo_error&&ERRT[r.tipo_error]?'<span class="tag" style="align-self:flex-start">'+ERRT[r.tipo_error]+'</span>':'')+'</div>';
   if(r.pasos&&r.pasos.length)h+='<div style="margin:10px 0">'+r.pasos.map(function(p,i){return'<div class="row" style="flex-wrap:nowrap;align-items:flex-start;margin:6px 0"><span style="flex:none;width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:700;color:#fff;background:'+(p.ok?'var(--mg)':'var(--mr)')+'">'+(p.ok?'✓':'✕')+'</span><div style="flex:1;min-width:0"><b>Paso '+(i+1)+':</b> '+esc(p.t||'')+(p.comentario?'<br><span class="muted">'+esc(p.comentario)+'</span>':'')+'</div></div>';}).join('')+'</div>';
   if(r.primer_error)h+='<p><b>Dónde está el fallo:</b> '+esc(r.primer_error)+'</p>';
   if(r.consejo)h+='<p class="cita">'+esc(r.consejo)+'</p>';
  }
  if(r.solucion)h+='<details style="margin-top:8px;padding:8px 12px"'+(r.hay_solucion===false?' open':'')+'><summary><b>Resolución correcta</b></summary><div class="md">'+md(r.solucion)+'</div></details>';
 }
 if(x.mode==='resuelve'&&r&&r.sol)h+='<div class="card" style="background:var(--ctl);margin-top:10px"><div class="md">'+md(r.sol)+'</div><div class="row">'+ttsBtn('xsol')+'</div></div>';
 if(x.mode==='guia'){
  h+='<div class="chat" style="margin-top:10px">'+x.chat.map(function(m){return'<div class="msg '+(m.r==='u'?'u':'a')+'">'+(m.r==='u'?esc(m.t):'<div class="md">'+md(m.t)+'</div>')+'</div>';}).join('')+'<div id="xLive"></div></div>';
  if(x.chat.length)h+='<textarea id="xIn" rows="2" placeholder="Escribe tu siguiente paso o tu duda…" style="margin-top:8px"></textarea><div class="row">'+micBtn('xIn')+(isMath(x.sid)?'':'')+'<span class="sp"></span><button data-a="xsay" data-v="Dame otra pista, por favor.">Otra pista</button><button data-a="xsay" data-v="Enséñame ya la solución completa, paso a paso.">Ver la solución</button><button class="main" data-a="xsend">Enviar</button></div>'+(isMath(x.sid)?mtb('xIn'):'')+'<div id="xSt2"></div>';
 }
 if(r||x.chat.length>1)h+='<div class="row" style="margin-top:10px"><button class="main" data-a="xsim">🎲 Ponme 2 ejercicios parecidos</button>'+(x.mode!=='guia'?'<button data-a="xtoguia">Guíame para hacerlo yo</button>':'')+'</div>';
 return h;
}
function xRefresh(){var e=$('xOut');if(e){e.innerHTML=xOutHtml();mathIn(e);}var b=document.querySelector('[data-a="xgo"]');if(b)b.textContent=V.x.mode==='corrige'?'Corregir':V.x.mode==='guia'?'Empezar a resolverlo juntos':'Resolver paso a paso';}
function xGo(){
 var x=xs();x.sid=$('xSid').value;x.txt=$('xText').value.trim();
 var files=[].slice.call($('xFiles').files||[]).filter(function(f){return/^image\//.test(f.type);});
 if(!files.length&&!x.txt){var m=$('xSt');m.className='fb no';m.textContent='Haz una foto al ejercicio o escríbelo.';return;}
 x.res=null;x.chat=[];
 run('xSt',files.length?'Leyendo el ejercicio':'Trabajando en el ejercicio',function(o){
  var rp=files.length?Promise.all(files.slice(0,6).map(function(f){return imgPrep(f);})).then(function(bl){return ask(XREAD,{signal:o.signal,images:bl});}).then(function(t){return t.trim()+(x.txt?'\n\n## Notas del estudiante\n'+x.txt:'');}):Promise.resolve(x.txt);
  return rp.then(function(read){x.read=read;if(JOB)JOB.extra='pensando';xRefresh();return xWork(o);});
 }).then(function(){xRefresh();});
}
function xWork(o){
 var x=V.x,E='\n\nEJERCICIO (transcrito):\n<<<\n'+x.read+'\n>>>',sn=subj(x.sid).name;
 if(x.mode==='corrige')return askJSON(ctx()+'\n\nAsignatura: '+sn+'. Corrige la resolución que ha hecho el estudiante de este ejercicio. Revisa cada paso en orden; localiza el PRIMER error y explica por qué es un error de forma que lo entienda. Si los pasos siguientes son coherentes con ese error, no los cuentes como errores nuevos. Valora también el planteamiento, no solo el resultado. Si no hay solución del estudiante, pon "hay_solucion": false y da solo la resolución. Formato: {"hay_solucion":true,"enunciado":"enunciado del ejercicio","concepto":"concepto que trabaja (2-5 palabras)","nota":0-10,"pasos":[{"t":"lo que hace el estudiante en este paso, resumido","ok":true,"comentario":"…"}],"primer_error":"…","tipo_error":"concepto|calculo|lectura|incompleta|expresion|ninguno","consejo":"un consejo breve para no repetirlo","solucion":"resolución correcta completa, paso a paso, en Markdown"}'+E,o).then(function(r){
  x.res=r;var d=D();d.stats.ej=(d.stats.ej||0)+1;
  if(r.hay_solucion!==false){var sc=clamp(+r.nota||0,0,10)/10;conHit(x.sid,r.concepto||'Ejercicios',null,sc);
   if(sc<0.6){d.err.unshift({id:uid(),d:todayS(),q:{tipo:'desarrollo',concepto:String(r.concepto||'Ejercicios'),enunciado:String(r.enunciado||x.read).slice(0,1500),respuesta:String(r.solucion||''),criterios:[],explicacion:String(r.primer_error||''),pistas:[],cita:'',sid:x.sid,nid:''},a:'(tu solución del cuaderno)',et:r.tipo_error||''});}}
  save();
 });
 if(x.mode==='resuelve')return ask(ctx()+'\n\nAsignatura: '+sn+'. Resuelve este ejercicio paso a paso. En cada paso explica brevemente por qué se hace así. Destaca el resultado final en negrita. Termina con una sección "## Para que no se te olvide" con 2 o 3 ideas clave o trucos. Si el estudiante ha escrito una solución, ignórala: aquí solo se pide la resolución. Markdown sencillo.'+E,o).then(function(t){x.res={sol:t.trim()};});
 x.chat=[];return xChat(null,o);
}
function xMsgs(){
 var x=V.x,sys=ctx()+'\n\nAsignatura: '+subj(x.sid).name+'. Vas a guiar al estudiante para que resuelva él mismo este ejercicio, SIN darle la solución. Plantea un solo paso cada vez, con una pregunta o una pista breve, y espera su respuesta. Si se equivoca, dile con amabilidad qué falla y dale una pista; si acierta, díselo en pocas palabras y pasa al siguiente paso. Si ya hay una solución del estudiante, empieza por el primer paso que esté mal. Solo da la solución completa si el estudiante la pide expresamente. Máximo 80 palabras por mensaje (salvo al dar la solución).'+'\n\nEJERCICIO (transcrito):\n<<<\n'+x.read+'\n>>>\n\nEmpieza.';
 var M=[{role:'user',content:sys}];x.chat.forEach(function(m){M.push({role:m.r==='u'?'user':'assistant',content:m.t});});return M;
}
function xChat(msg,o){
 var x=V.x;if(msg)x.chat.push({r:'u',t:msg});
 o.chat=true;o.onText=function(r){var e=$('xLive');if(e){e.innerHTML='<div class="msg a"><div class="md">'+md(r.text)+'</div></div>';}};
 return ask(xMsgs(),o).then(function(t){x.chat.push({r:'a',t:t.trim()});});
}
function xSend(msg){
 var x=V.x;if(!x||!x.read)return;if(!msg){var e=$('xIn');msg=e?e.value.trim():'';}if(!msg)return;
 x.chat.push({r:'u',t:msg});xRefresh();x.chat.pop();
 run('xSt2','Pensando',function(o){return xChat(msg,o);}).then(function(){xRefresh();var e=$('xIn');if(e)e.focus();});
}
function xSim(){
 var x=V.x;if(!x||!x.read)return;
 run('xSt','Preparando ejercicios parecidos',function(o){
  return askJSON(ctx()+'\n\nAsignatura: '+subj(x.sid).name+'. Crea 2 ejercicios parecidos a este (mismo tipo y dificultad, con otros datos o situaciones) para que el estudiante practique. Si el resultado es un número, usa "tipo":"num": variables {a}, {b}… en el enunciado; "vars" con [mínimo, máximo, paso] para cada variable; "solucion": expresión evaluable con math.js usando solo esas variables (sin unidades ni LaTeX); "unidad" (o ""); "decimales"; "resolucion": pasos con {a}, {b}… y {res} para el resultado. Si no es numérico, usa "tipo":"corta" (o "desarrollo" si es largo) con "respuesta" modelo y "criterios". Incluye siempre "concepto", "explicacion" y 2 "pistas". Fórmulas en LaTeX entre $...$. Formato: {"preguntas":[…]}\n\nEJERCICIO ORIGINAL:\n<<<\n'+x.read+'\n>>>',o)
  .then(function(j){var Q=j.preguntas||j||[];if(!Array.isArray(Q)||!Q.length)throw{message:'no se generaron ejercicios'};return lib('math').catch(function(){}).then(function(){return Q;});})
  .then(function(Q){Q=Q.map(function(q){return qNorm(q,x.sid,[]);}).filter(Boolean);if(!Q.length)throw{message:'los ejercicios no tenían el formato esperado'};startQuiz(Q,'prac',0,x.sid);});
 });
}

// ---------- informe semanal para la familia ----------
function weekReport(pid){
 var p=st.profiles.filter(function(x){return x.id===pid;})[0];if(!p)return'';
 var keep=st.pid;st.pid=pid;var d=D(),t=todayS(),from=dayAdd(t,-6);
 var mins=weekMins(d),days=0;for(var i=0;i<7;i++)if(d.days[dayAdd(t,-i)]>0)days++;
 var H=d.hist.filter(function(h){return h.d>=from;}),avg=H.length?H.reduce(function(a,h){return a+h.nota;},0)/H.length:0;
 var by={};H.forEach(function(h){var n=subj(h.sid).name;(by[n]=by[n]||[]).push(h.nota);});
 var C=conList(),g=C.filter(function(o){return mlev(o)===3;}).length,W=C.filter(function(o){return o.t&&o.sc<0.5;}).sort(function(a,b){return a.sc-b.sc;}).slice(0,4);
 var X=d.exams.filter(function(e){return e.date>=t&&e.date<=dayAdd(t,21);}).sort(function(a,b){return a.date<b.date?-1:1;});
 var L=['📚 Taller de Estudio · Semana de '+p.name+' ('+p.curso+')',fdate(from)+' – '+fdate(t),'',
  '⏱ Tiempo de estudio: '+mins+' min en '+days+(days===1?' día':' días')+' · racha actual: '+streak(d)+(streak(d)===1?' día':' días'),
  '✍️ Prácticas: '+H.length+(H.length?' · nota media '+fnum(avg,1)+'/10':'')];
 Object.keys(by).forEach(function(n){var a=by[n];L.push('   · '+n+': '+a.length+' · media '+fnum(a.reduce(function(x,y){return x+y;},0)/a.length,1));});
 L.push('🧠 Conceptos dominados: '+g+' de '+C.length);
 if(W.length)L.push('🎯 Para reforzar: '+W.map(function(o){return o.n+' ('+subj(o.s).name+')';}).join(', '));
 if(X.length){L.push('📅 Próximos exámenes:');X.forEach(function(e){var dn=e.tasks.filter(function(k){return k.done;}).length;L.push('   · '+e.name+' · '+fdate(e.date)+' · plan '+dn+'/'+e.tasks.length+' tareas');});}
 st.pid=keep;
 return L.join('\n');
}
var _fam=familiaHtml;familiaHtml=function(){
 var h=_fam(),r='<p style="margin:14px 0 6px"><b>Informe de la semana</b></p><p class="muted" style="margin:0 0 6px">Un resumen para copiar y enviar (por ejemplo por WhatsApp): tiempo, notas, puntos débiles y próximos exámenes.</p><div class="row">'+st.profiles.map(function(p){return'<button data-a="rep" data-v="'+p.id+'">Informe de '+esc(p.name)+'</button>';}).join('')+'</div><textarea id="rpBox" hidden readonly rows="10" style="margin-top:6px"></textarea><p class="fb" id="rpFb"></p>';
 return h.replace(/<\/div><\/details>$/,r+'</div></details>');
};

// ---------- conexión con las pantallas existentes ----------
var _rHoy=rHoy;rHoy=function(){
 _rHoy();var el=$('t-hoy');if(!prof()||V.newProf)return;
 var c=el.querySelector('.card.hoy');if(c)c.insertAdjacentHTML('afterend',sesCard());
 if(!D().notes.length&&c)c.insertAdjacentHTML('beforeend','<div class="row" style="margin-top:8px"><button data-a="demo">👀 Probar con un apunte de ejemplo</button></div>');
};
var _rApuntes=rApuntes;rApuntes=function(){_rApuntes();if(!V.note&&!D().notes.length&&!V.sf){var c=$('t-apuntes').querySelector('.card:last-child');if(c)c.insertAdjacentHTML('beforeend','<div class="row" style="margin-top:8px"><button data-a="demo">👀 Ver un apunte de ejemplo</button></div>');}};
var _nvHtml=nvHtml;nvHtml=function(n,b){
 var h=_nvHtml(n,b),g=b.gen,v=V.nv,pr='';
 if(v==='resumen'&&g.sum)pr=prtBtns('sum','nvPm');
 else if(v==='esquema'&&g.sch)pr=prtBtns('sch','nvPm');
 else if(v==='fichas'&&D().cards.some(function(c){return c.nid===n.id;}))pr=prtBtns('cards','nvPm');
 else if(v==='texto'&&!V.edit)pr=prtBtns('text','nvPm');
 return pr?h+'<div class="row" style="margin-top:-4px;margin-bottom:12px">'+pr+'</div><p class="fb" id="nvPm"></p>':h;
};
var _rPr=rPracticar;rPracticar=function(){
 _rPr();var el=$('t-practicar');
 if(!V.q){var t=$('toolCalc');if(t)t.insertAdjacentHTML('beforebegin',xHtml());mathIn($('xCard'));return;}
 if(V.q.res||V.q.mode==='sim'){var row=V.q.res?el.querySelector('.card.hoy + .card + .row'):(function(){var L=el.querySelectorAll('[data-a="simdone"]');return L.length?L[L.length-1].parentNode:null;})();
  var bt='<button data-a="prt" data-v="quiz" title="Imprimir el examen y las soluciones">'+(V.q.res?'🖨 Imprimir':'🖨 Hacerlo en papel')+'</button>';
  if(row){if(V.q.res)row.insertAdjacentHTML('beforeend',bt+'<button data-a="prtdl" data-v="quiz:qPm">Descargar para imprimir</button>');else row.insertAdjacentHTML('beforeend',bt);}
  if(V.q.res)el.insertAdjacentHTML('beforeend','<p class="fb" id="qPm"></p>');}
};
Object.assign(ACT,{
 sesgo:function(){var S=sesBuild();if(!S.length){toast('No hay nada pendiente para hoy.');return;}V.ses={steps:S,i:0};sesRun();},
 sesnext:sesNext,
 sesend:function(){V.ses=null;sesBar();toast('Sesión terminada.');},
 demo:demoAdd,
 prt:function(v){prtGo(v);},
 prtdl:function(v){var p=v.split(':');prtDl(p[0],p[1]);},
 xmode:function(v){var x=xs();x.mode=v;var t=$('xText');if(t)x.txt=t.value;document.querySelectorAll('[data-a="xmode"]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')===v));});if(x.read&&!((v==='guia'&&x.chat.length)||(x.res&&((v==='corrige'&&x.res.pasos!==undefined)||(v==='resuelve'&&x.res.sol)))))x.res=null;xRefresh();},
 xgo:xGo,
 xclear:function(){var s=V.x?V.x.sid:'';V.x=null;xs().sid=s||xs().sid;V.xOpen=true;keepQ();keepScroll(rPracticar);},
 xsend:function(){xSend();},xsay:function(v){xSend(v);},
 xsim:xSim,
 xtoguia:function(){var x=V.x;x.mode='guia';x.chat=[];x.res=null;document.querySelectorAll('[data-a="xmode"]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-v')==='guia'));});run('xSt','Preparando la primera pista',function(o){return xChat(null,o);}).then(xRefresh);},
 rep:function(v){copyTxt(weekReport(v),'rpBox','rpFb');}
});
var _tts=ACT.tts;ACT.tts=function(v){if(v==='xsol'&&V.x&&V.x.res&&V.x.res.sol){speak(V.x.res.sol);return;}_tts(v);};
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='xFiles'){var n=t.files?t.files.length:0;$('xFn').textContent=n?n+(n===1?' imagen elegida':' imágenes elegidas'):'';return;}if(t.id==='xSid'){var x=xs();x.sid=t.value;x.txt=$('xText').value;keepQ();V.xOpen=true;keepScroll(rPracticar);}});
document.addEventListener('input',function(ev){if(ev.target.id==='xText'&&V.x)V.x.txt=ev.target.value;});
document.addEventListener('toggle',function(ev){if(ev.target.id==='xCard')V.xOpen=ev.target.open;},true);
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.id==='xIn'&&!ev.shiftKey&&window.matchMedia('(pointer:fine)').matches){ev.preventDefault();xSend();}});
