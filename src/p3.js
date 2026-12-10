
// ================= HOY =================
function welcomeHtml(){
 var others=st.profiles.length;
 return'<div class="card hoy"><p class="big" style="margin:0 0 4px">'+(others?'Nuevo perfil':'¡Bienvenido a Taller de Estudio!')+'</p><p style="margin:0 0 12px">Sube tus apuntes y la app los convierte en resúmenes, esquemas y preguntas, y te hace repasar lo que no dominas. Para adaptar las explicaciones, dime quién va a estudiar.</p>'+
 '<div class="row"><label class="lbl"><span>Nombre</span><input type="text" id="wName" maxlength="30" placeholder="Por ejemplo, Lucía" autocomplete="off"></label><label class="lbl"><span>Curso</span><select id="wCurso">'+CURSOS.map(function(c){return'<option'+(c==='3º ESO'?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label></div>'+
 '<div class="row" style="margin-top:12px"><button class="main" data-a="wcreate" style="flex:1">Empezar</button>'+(others?'<button data-a="wcancel">Cancelar</button>':'')+'</div><p class="fb no" id="wMsg" style="margin-top:6px"></p>'+
 '<p class="muted" style="margin-top:6px">Se crean las asignaturas habituales de ese curso; luego puedes añadir o quitar. Cada miembro de la familia puede tener su perfil en este dispositivo.</p></div>';
}
function todayTasks(){
 var t=todayS(),r=[];
 D().exams.forEach(function(ex){if(ex.date<t)return;(ex.tasks||[]).forEach(function(k,i){if(!k.done&&k.d<=t)r.push({ex:ex,k:k,i:i,late:k.d<t});});});
 return r;
}
function nextExam(){var t=todayS(),e=D().exams.filter(function(x){return x.date>=t;}).sort(function(a,b){return a.date<b.date?-1:1;});return e[0]||null;}
function rHoy(){
 var el=$('t-hoy');
 if(!prof()||V.newProf){el.innerHTML=welcomeHtml()+(st.profiles.length?'':tourCard());return;}
 var d=D(),h=tourCard(),t=todayS(),cd=cardsDue().length,cnd=conDue().length,tasks=todayTasks(),ex=nextExam(),nw=achCheck();
 h+='<div class="card hoy"><h2>Hoy toca · '+fdate(t)+'</h2>';
 if(ex){var dd=dayDiff(t,ex.date);h+='<p style="margin:0 0 8px;font:700 17px var(--head)">'+(dd===0?'¡Hoy es el examen de ':dd===1?'Mañana: examen de ':'Faltan '+dd+' días para el examen de ')+esc(ex.name||subj(ex.sid).name)+'</p>';}
 var any=false;
 tasks.slice(0,6).forEach(function(x){any=true;h+='<div class="row" style="margin:4px 0;flex-wrap:nowrap"><button data-a="tkdone" data-v="'+x.ex.id+':'+x.i+'" aria-label="Marcar como hecha" style="min-width:44px;flex:none">○</button><span style="flex:1;min-width:0">'+esc(x.k.t)+(x.late?' <span class="tag">pendiente</span>':'')+'</span><button data-a="tkgo" data-v="'+x.ex.id+':'+x.i+'" style="flex:none">Ir</button></div>';});
 if(tasks.length>6)h+='<p class="muted">Y '+(tasks.length-6)+' tareas más en Plan.</p>';
 if(cd){any=true;h+='<div class="row" style="margin:4px 0;flex-wrap:nowrap"><span style="min-width:44px;text-align:center;flex:none">🃏</span><span style="flex:1">'+cd+(cd===1?' ficha para repasar':' fichas para repasar')+'</span><button data-a="cardstart" style="flex:none">Ir</button></div>';}
 if(cnd){any=true;h+='<div class="row" style="margin:4px 0;flex-wrap:nowrap"><span style="min-width:44px;text-align:center;flex:none">🎯</span><span style="flex:1">'+cnd+(cnd===1?' concepto que conviene repasar':' conceptos que conviene repasar')+'</span><button data-a="qweak" style="flex:none">Ir</button></div>';}
 if(!any)h+=d.notes.length?'<p style="margin:0 0 8px">Nada pendiente para hoy. Buen momento para una práctica rápida o para adelantar.</p>':'<p style="margin:0 0 8px">Empieza subiendo tus primeros apuntes: una foto del cuaderno vale.</p>';
 if(nw.length)h+='<p style="margin:8px 0 0">🏆 <b>Logro conseguido:</b> '+nw.map(esc).join(', ')+'</p>';
 h+='</div>';
 h+='<div class="grid2"><button class="main" data-a="addnote" style="min-height:64px;flex-direction:column;gap:2px"><b>＋ Subir apuntes</b><small style="font-weight:400;opacity:.85">Foto, PDF, texto o dictado</small></button>';
 h+='<button data-a="qweak" style="min-height:64px;flex-direction:column;gap:2px"><b>Práctica rápida</b><small class="muted">5 preguntas de lo que peor llevas</small></button>';
 h+='<button data-a="cardstart" style="min-height:64px;flex-direction:column;gap:2px"><b>Repasar fichas</b><small class="muted">'+cd+' pendientes</small></button>';
 h+='<button data-a="tab" data-v="plan" style="min-height:64px;flex-direction:column;gap:2px"><b>Plan de exámenes</b><small class="muted">'+(ex?'Próximo: '+esc(fdate(ex.date)):'Añade una fecha')+'</small></button></div>';
 var sk=streak(),wm=weekMins();
 h+='<div class="card"><div class="row"><div style="flex:1;min-width:0"><p class="big" style="margin:0">'+(sk?'Racha: '+sk+(sk===1?' día':' días'):'Empieza tu racha hoy')+'</p><p class="muted">'+(d.days[t]||0)+' min hoy · '+wm+' min esta semana</p></div>'+weekDots()+'</div></div>';
 var rec=(d.rec||[]).map(note).filter(Boolean).slice(0,4);
 if(rec.length){h+='<div class="card"><h2>Seguir donde lo dejaste</h2>'+rec.map(noteRow).join('')+'</div>';}
 h+='<h2 style="margin:18px 0 0">Temas varios</h2>'+perfilHtml()+ajustesHtml()+logrosHtml();
 h+='<details class="card lesson"><summary><span class="n">i</span><span class="tt">Taller de Estudio mmg: Versión '+APP_VER+'</span></summary><div class="body"><p class="muted" style="margin:0 0 6px">Si no ves los últimos cambios, cierra la app del todo y vuelve a abrirla.</p><p class="muted" style="margin:0">Tus datos se guardan solo en este dispositivo. Haz una copia de seguridad de vez en cuando (en Ajustes) para no perderlos y para pasarlos a otro móvil u ordenador.</p></div></details>';
 el.innerHTML=h;
}
function weekDots(){var L=['D','L','M','X','J','V','S'],h='<div style="display:flex;gap:4px" aria-label="Últimos 7 días">',t=todayS(),d=D();
 for(var i=6;i>=0;i--){var x=dayAdd(t,-i),on=d.days[x]>0,wd=new Date(+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10)).getDay();h+='<span title="'+x+'" style="width:24px;height:24px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;border:1px solid var(--line);'+(on?'background:var(--acc);color:var(--on-c);border-color:var(--acc)':'color:var(--muted)')+'">'+L[wd]+'</span>';}
 return h+'</div>';}
function perfilHtml(){
 var p=prof(),d=D();
 var h='<details class="card lesson"><summary><span class="n">👤</span><span class="tt">Perfil y asignaturas</span></summary><div class="body">';
 h+='<div class="row"><label class="lbl"><span>Nombre</span><input type="text" id="pName" maxlength="30" value="'+esc(p.name)+'"></label><label class="lbl"><span>Curso</span><select id="pCurso">'+CURSOS.map(function(c){return'<option'+(c===p.curso?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label></div>';
 h+='<p class="muted">El curso cambia cómo explica la IA: vocabulario, ejemplos y nivel de rigor.</p>';
 h+='<p style="margin:8px 0 0"><b>Asignaturas</b></p><div>';
 d.subj.forEach(function(s){var n=d.notes.filter(function(x){return x.sid===s.id;}).length;h+='<div class="row" style="margin:6px 0;flex-wrap:nowrap"><span class="dot" style="--c:'+scol(s)+'"></span><input type="text" data-sid="'+s.id+'" class="sName" value="'+esc(s.name)+'" maxlength="40" aria-label="Nombre de la asignatura" style="flex:1"><button data-a="scol" data-v="'+s.id+'" aria-label="Cambiar color" style="flex:none;min-width:44px">🎨</button><button class="danger" data-a="sdel" data-v="'+s.id+'" aria-label="Borrar asignatura" style="flex:none;min-width:44px"'+(n?' title="Tiene '+n+' apuntes"':'')+'>✕</button></div>';});
 h+='</div><div class="row"><input type="text" id="sNew" maxlength="40" placeholder="Nueva asignatura" style="flex:1"><button data-a="sadd">Añadir</button></div><p class="fb" id="sMsg"></p>';
 h+='<p style="margin:8px 0 0"><b>Otros perfiles</b></p><div class="row">'+st.profiles.map(function(x){return segB('pswitch',x.id,esc(x.name),x.id===st.pid);}).join('')+'<button data-a="pnew">＋ Nuevo perfil</button></div>';
 h+='<p class="muted">Cada perfil tiene sus propios apuntes, fichas y progreso. El resumen de todos está en Progreso → Familia.</p>';
 return h+'</div></details>';
}
function ajustesHtml(){
 var h='<details class="card lesson" id="ajustes"><summary><span class="n">⚙</span><span class="tt">Ajustes y copia de seguridad</span></summary><div class="body">';
 h+='<p style="margin:0 0 6px"><b>Tema</b></p><div class="row">'+segB('theme','auto','Automático',st.theme==='auto')+segB('theme','light','Claro',st.theme==='light')+segB('theme','dark','Oscuro',st.theme==='dark')+'</div>';
 h+='<p style="margin:8px 0 6px"><b>Tamaño de letra</b></p><div class="row">'+[90,100,115,130].map(function(v,i){return segB('fsize',v,['A−','A','A+','A++'][i],st.fs===v);}).join('')+'</div>';
 h+='<p style="margin:8px 0 6px"><b>Lectura fácil</b></p><div class="row">'+segB('easy','1','Letra Lexend y más espacio '+(st.easy?'sí':'no'),st.easy)+'</div><p class="muted">Una letra diseñada para leer con menos esfuerzo; ayuda con la dislexia.</p>';
 h+='<p style="margin:8px 0 6px"><b>Inteligencia artificial</b></p><p id="aiState">'+aiStateHtml()+'</p>';
 h+='<details style="padding:8px 12px"><summary class="muted">Usar la app fuera de Claude (clave propia)</summary><p class="muted" style="margin:6px 0">Si usas la app instalada o alojada en tu propia web (por ejemplo GitHub Pages), la IA necesita una clave de la API de Anthropic (se crea en console.anthropic.com y se paga por uso). La clave se guarda en este dispositivo y se envía solo a Anthropic. No la compartas.</p><div class="row"><input type="password" id="apiKey" placeholder="sk-ant-…" value="'+esc(st.key)+'" autocomplete="off" style="flex:1 1 240px;min-width:0"><select id="apiModel" style="flex:1 1 200px">'+[['claude-sonnet-5-5','Sonnet 5.5 (recomendado)'],['claude-haiku-5-5','Haiku 5.5 (más barato)'],['claude-opus-5-5','Opus 5.5 (el más potente)']].map(function(m){return'<option value="'+m[0]+'"'+(st.model===m[0]?' selected':'')+'>'+m[1]+'</option>';}).join('')+'</select></div></details>';
 h+='<p style="margin:8px 0 6px"><b>Recorrido de bienvenida</b></p><div class="row"><button data-a="tourstart">Ver el recorrido</button></div>';
 h+='<p style="margin:8px 0 6px"><b>Copia de seguridad</b></p><p class="muted" style="margin:0 0 6px">Guarda todo (perfiles, apuntes, fichas, progreso y planes) en un archivo o en un código, y cárgalo en otro dispositivo.</p>';
 h+='<div class="row"><button data-a="bkfile">Descargar copia</button><button data-a="bkcopy">Copiar código</button><label style="display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0 14px;min-height:44px;border-radius:10px;background:var(--ctl)">Cargar copia<input type="file" id="bkIn" accept=".txt,text/plain" hidden></label></div>';
 h+='<textarea id="bkBox" hidden readonly rows="3" style="margin-top:8px" aria-label="Código de la copia"></textarea><p class="fb" id="bkMsg"></p>';
 h+='<textarea id="bkPaste" rows="2" placeholder="Pega aquí un código TE1:… para restaurarlo" aria-label="Pegar código de copia"></textarea><div class="row"><button class="main" data-a="bkrest">Restaurar desde código</button></div><p class="fb" id="bkRMsg"></p>';
 h+='<p style="margin:8px 0 6px"><b>Borrar</b></p><div class="row"><button class="danger" data-a="pdel">'+(V.delConf?'¿Seguro? Pulsa otra vez para borrar este perfil':'Borrar este perfil y sus datos')+'</button></div>';
 return h+'</div></details>';
}
var ACH=[
 ['n1','Primer apunte','Subir un apunte',function(d){return d.notes.length>=1;}],
 ['n10','Biblioteca','10 apuntes',function(d){return d.notes.length>=10;}],
 ['q1','Primer test','Terminar una práctica',function(d){return(d.stats.quiz||0)>=1;}],
 ['q20','Entrenando','20 prácticas',function(d){return(d.stats.quiz||0)>=20;}],
 ['ten','Matrícula','Sacar un 10 en una práctica',function(d){return(d.stats.tens||0)>=1;}],
 ['sim','Simulacro','Hacer un simulacro de examen',function(d){return(d.stats.sim||0)>=1;}],
 ['fe','Profe por un día','Explicar un concepto (Explícamelo)',function(d){return(d.stats.fey||0)>=1;}],
 ['c50','Memoria','Repasar 50 fichas',function(d){return(d.stats.rev||0)>=50;}],
 ['c300','Memoria de elefante','Repasar 300 fichas',function(d){return(d.stats.rev||0)>=300;}],
 ['g10','Dominio','10 conceptos en verde',function(d){var n=0;for(var k in d.con)if(mlev(d.con[k])===3)n++;return n>=10;}],
 ['k3','Racha de 3 días','3 días seguidos',function(d){return streak(d)>=3;}],
 ['k7','Racha de 7 días','Una semana seguida',function(d){return streak(d)>=7;}],
 ['k30','Racha de 30 días','Un mes seguido',function(d){return streak(d)>=30;}],
 ['m300','Cinco horas','300 minutos en total',function(d){return totMins(d)>=300;}],
 ['pl','Organizado','Crear un plan de examen',function(d){return d.exams.length>=1;}],
 ['pm','Concentración','Terminar un pomodoro',function(d){return(d.stats.pomo||0)>=1;}]
];
function achCheck(){var d=D(),nw=[];ACH.forEach(function(a){if(!d.ach[a[0]]){var ok=false;try{ok=a[3](d);}catch(e){}if(ok){d.ach[a[0]]=todayS();nw.push(a[1]);}}});if(nw.length)save();return nw;}
function logrosHtml(){var d=D(),n=0;ACH.forEach(function(a){if(d.ach[a[0]])n++;});
 return'<details class="card lesson"><summary><span class="n">🏆</span><span class="tt">Logros ('+n+' de '+ACH.length+')</span></summary><div class="body"><div class="ach">'+ACH.map(function(a){var on=!!d.ach[a[0]];return'<div class="'+(on?'':'off')+'"><b>'+(on?'🏆 ':'🔒 ')+a[1]+'</b><br><span class="muted">'+a[2]+'</span></div>';}).join('')+'</div></div></details>';}

// ================= APUNTES =================
function noteRow(n){var s=subj(n.sid),ms=conList(n.sid).filter(function(o){return o.nid===n.id;}),lv=0;
 if(ms.length){var a=0;ms.forEach(function(o){a+=o.t?o.sc:0;});a/=ms.length;lv=ms.some(function(o){return o.t;})?(a<0.5?1:a<0.8?2:3):0;}
 return'<div class="nrow" data-a="nopen" data-v="'+n.id+'" role="button" tabindex="0"><span class="dot" style="--c:'+['var(--m0)','var(--mr)','var(--my)','var(--mg)'][lv]+'" title="'+MLAB[lv]+'"></span><span class="tt"><b>'+esc(n.title)+'</b><span class="muted">'+esc(s.name)+(n.tema?' · '+esc(n.tema):'')+(n.kind==='examen'?' · examen anterior':'')+' · '+esc(fdate(n.date))+'</span></span><span class="muted" aria-hidden="true">›</span></div>';}
function rApuntes(){
 var el=$('t-apuntes');
 if(V.note){rNote();return;}
 var d=D(),h='';
 h+='<div class="row"><button class="main" data-a="addnote" style="flex:1;min-height:52px;font-size:16px">＋ Añadir apuntes</button></div>';
 if(V.add)h+=addHtml();
 h+='<div class="tabs" role="group" aria-label="Filtrar por asignatura">'+segB('sf','','Todas',!V.sf)+d.subj.map(function(s){return segB('sf',s.id,'<span class="dot" style="--c:'+scol(s)+'"></span>'+esc(s.name),V.sf===s.id);}).join('')+'</div>';
 var L=d.notes.filter(function(n){return!V.sf||n.sid===V.sf;});
 if(!L.length){h+='<div class="card"><p class="big" style="margin:0 0 6px">Aún no hay apuntes'+(V.sf?' de '+esc(subj(V.sf).name):'')+'</p><p class="muted">Pulsa «Añadir apuntes». Puedes hacer una foto al cuaderno, subir un PDF o pegar el texto. La IA lo pasa a limpio y desde ahí genera todo lo demás.</p></div>';el.innerHTML=h;return;}
 var by={};L.forEach(function(n){var k=n.sid+'§'+(n.tema||'');(by[k]=by[k]||[]).push(n);});
 Object.keys(by).sort(function(a,b){var sa=subj(a.split('§')[0]).name,sb=subj(b.split('§')[0]).name;return sa<sb?-1:sa>sb?1:a<b?-1:1;}).forEach(function(k){var p=k.split('§'),s=subj(p[0]);
  h+='<div class="card" style="border-left:5px solid '+scol(s)+'"><h2 style="color:'+scol(s)+'">'+esc(s.name)+(p[1]?' · '+esc(p[1]):'')+'</h2>'+by[k].sort(function(a,b){return a.date<b.date?1:-1;}).map(noteRow).join('')+'</div>';});
 el.innerHTML=h;
}
function addHtml(){
 var d=D(),a=V.addF||(V.addF={sid:V.sf||(d.subj[0]&&d.subj[0].id)||'',tema:'',title:'',kind:'apuntes'});
 var temas={};d.notes.forEach(function(n){if(n.tema)temas[n.tema]=1;});
 var h='<div class="card" id="addCard"><p class="big" style="margin:0 0 8px">Añadir apuntes</p>';
 h+='<div class="row"><label class="lbl"><span>Asignatura</span><select id="aSid">'+d.subj.map(function(s){return'<option value="'+s.id+'"'+(s.id===a.sid?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select></label><label class="lbl"><span>Tema (opcional)</span><input type="text" id="aTema" list="aTemas" maxlength="60" value="'+esc(a.tema)+'" placeholder="Ej.: Tema 3 · La célula"><datalist id="aTemas">'+Object.keys(temas).map(function(t){return'<option value="'+esc(t)+'">';}).join('')+'</datalist></label></div>';
 h+='<div class="row" style="margin-top:8px"><label class="lbl"><span>Título</span><input type="text" id="aTitle" maxlength="80" value="'+esc(a.title)+'" placeholder="Si lo dejas vacío, lo pone la IA"></label></div>';
 h+='<div class="row" style="margin-top:8px">'+segB('akind','apuntes','Apuntes',a.kind!=='examen')+segB('akind','examen','Examen anterior',a.kind==='examen')+'</div>';
 h+='<p style="margin:12px 0 4px"><b>1 · Sube archivos</b> <span class="muted">(fotos, PDF, Word o texto; puedes elegir varios)</span></p><input type="file" id="aFiles" multiple accept="image/*,.pdf,.docx,.txt,.md,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" aria-label="Archivos de apuntes"><p class="muted" id="aFilesTxt"></p>';
 h+='<p style="margin:12px 0 4px"><b>2 · O pega / escribe / dicta el texto</b></p><textarea id="aText" rows="7" placeholder="Pega aquí tus apuntes, o pulsa 🎤 Dictar para ir apuntando mientras escuchas la clase.">'+esc(a.text||'')+'</textarea><div class="row">'+micBtn('aText')+'</div>';
 h+='<p class="muted" style="margin-top:8px">Las fotos y los PDF escaneados los pasa a limpio la IA, incluidos los escritos a mano y las fórmulas. Revisa el resultado: si algo no se lee, aparecerá como [ilegible].</p>';
 h+='<div class="row" style="margin-top:10px"><button class="main" data-a="asave" style="flex:1">Guardar apuntes</button><button data-a="acancel">Cancelar</button></div><div id="aSt" class="fb" style="margin-top:8px"></div></div>';
 return h;
}
function imgPrep(file,max){
 max=max||1600;
 return new Promise(function(ok,ko){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):ko(new Error('imagen'));},'image/jpeg',0.85);};im.onerror=function(){URL.revokeObjectURL(u);ko(new Error('No pude abrir la imagen «'+file.name+'».'));};im.src=u;});
}
var OCR_P='Transcribe fielmente el contenido de estas imágenes de apuntes de un estudiante (pueden ser hojas escritas a mano, fotocopias o fotos de la pizarra). Conserva el orden, los títulos, las listas y la estructura usando Markdown sencillo (## títulos, - listas, **negrita**). Escribe todas las fórmulas en LaTeX entre $...$. Si hay dibujos, gráficas o esquemas, descríbelos brevemente entre corchetes, por ejemplo [Esquema: …]. Si una palabra no se lee, escribe [ilegible]. No añadas nada que no esté en las imágenes. Devuelve solo la transcripción.';
function ocr(blobs,o){
 var parts=[],i=0;
 function next(){if(i>=blobs.length)return Promise.resolve(parts.join('\n\n'));var b=blobs.slice(i,i+4);i+=4;if(JOB)JOB.extra='leyendo '+Math.min(i,blobs.length)+' de '+blobs.length+' imágenes';
  return ask(OCR_P,{signal:o.signal,images:b,tier:'default'}).then(function(t){parts.push(t.trim());return next();});}
 return next();
}
function pdfRead(file,o){
 return lib('pdf').then(function(){window.pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.js/3.11.174/pdf.worker.min.js';return file.arrayBuffer();}).then(function(buf){return window.pdfjsLib.getDocument({data:buf}).promise;}).then(function(pdf){
  var n=Math.min(pdf.numPages,60),txt=[],p=Promise.resolve();
  for(var k=1;k<=n;k++)(function(k){p=p.then(function(){return pdf.getPage(k);}).then(function(pg){return pg.getTextContent().then(function(tc){var s='',ly=null;tc.items.forEach(function(it){var y=it.transform?it.transform[5]:0;if(ly!==null&&Math.abs(y-ly)>4)s+='\n';else if(s&&!/\s$/.test(s))s+=' ';s+=it.str;ly=y;});txt.push(s.trim());});});})(k);
  return p.then(function(){
   var all=txt.join('\n\n'),avg=all.replace(/\s/g,'').length/n;
   if(avg>=80)return all;
   // escaneado: renderizar páginas y pasarlas por la IA
   var m=Math.min(pdf.numPages,12),imgs=[],q=Promise.resolve();
   for(var j=1;j<=m;j++)(function(j){q=q.then(function(){return pdf.getPage(j);}).then(function(pg){var vp=pg.getViewport({scale:1.6}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){return new Promise(function(ok){c.toBlob(function(b){imgs.push(b);ok();},'image/jpeg',0.82);});});});})(j);
   return q.then(function(){return ocr(imgs,o);}).then(function(t){return pdf.numPages>m?t+'\n\n[Solo se han leído las primeras '+m+' páginas del PDF escaneado.]':t;});
  });
 });
}
function docxRead(file){return lib('docx').then(function(){return file.arrayBuffer();}).then(function(b){return window.mammoth.extractRawText({arrayBuffer:b});}).then(function(r){return r.value||'';});}
function aSave(){
 var d=D(),a=V.addF,files=$('aFiles').files?[].slice.call($('aFiles').files):[];
 a.sid=$('aSid').value;a.tema=$('aTema').value.trim();a.title=$('aTitle').value.trim();a.text=$('aText').value;
 var typed=a.text.trim();
 if(!files.length&&!typed){var m=$('aSt');m.className='fb no';m.textContent='Sube algún archivo o escribe el texto.';return;}
 var needAI=files.some(function(f){return/^image\//.test(f.type)||/\.pdf$/i.test(f.name);})||!a.title;
 function work(o){
  var out=[],imgs=[],p=Promise.resolve();
  files.forEach(function(f){p=p.then(function(){
   if(/^image\//.test(f.type))return imgPrep(f).then(function(b){imgs.push(b);});
   if(/\.pdf$/i.test(f.name)||f.type==='application/pdf')return pdfRead(f,o).then(function(t){out.push(t);});
   if(/\.docx$/i.test(f.name))return docxRead(f).then(function(t){out.push(t);});
   return f.text().then(function(t){out.push(t);});
  });});
  return p.then(function(){return imgs.length?ocr(imgs,o).then(function(t){out.unshift(t);}):null;}).then(function(){
   if(typed)out.push(typed);
   var text=out.join('\n\n').trim();if(!text)throw{message:'no he encontrado texto en lo que has subido'};
   var tp=a.title?Promise.resolve(a.title):(aiOk()?ask('Propón un título breve (máximo 8 palabras) para estos apuntes de '+subj(a.sid).name+'. Devuelve solo el título, sin comillas.\n\n'+text.slice(0,4000),{signal:o.signal,tier:'quick'}).then(function(t){return t.replace(/["«»*#]/g,'').trim().slice(0,80);}).catch(function(){return'Apuntes '+fdate(todayS());}):Promise.resolve('Apuntes '+fdate(todayS())));
   return tp.then(function(title){
    var n={id:uid(),sid:a.sid,tema:a.tema,title:title||'Apuntes',date:todayS(),kind:a.kind,len:text.length};
    d.notes.push(n);return nPut(n.id,{text:text,gen:{}}).then(function(){V.add=false;V.addF=null;save();openNote(n.id,'texto');toast('Apuntes guardados. Ahora puedes generar el resumen, el esquema o las preguntas.');});
   });
  });
 }
 if(needAI&&!aiOk()&&files.some(function(f){return/^image\//.test(f.type);})){var m2=$('aSt');m2.className='fb no';m2.textContent='Para leer fotos hace falta la IA. '+aiErr({code:'no_ai'});return;}
 if(!aiOk()){work({}).catch(function(e){var m3=$('aSt');m3.className='fb no';m3.textContent=aiErr(e);});return;}
 run('aSt','Preparando tus apuntes',work);
}
function openNote(id,view){
 var n=note(id);if(!n)return;var d=D();d.rec=[id].concat(d.rec.filter(function(x){return x!==id;})).slice(0,8);
 V.note=id;V.nv=view||'texto';V.edit=false;st.tab='apuntes';nGet(id).then(function(){render();window.scrollTo(0,0);});
}
var NV=[['texto','Texto'],['resumen','Resumen'],['esquema','Esquema'],['mapa','Mapa mental'],['diagrama','Diagrama'],['fichas','Fichas'],['tutor','Tutor'],['feyn','Explícamelo']];
function rNote(){
 var n=note(V.note),el=$('t-apuntes');if(!n){V.note=null;rApuntes();return;}
 var b=NB[n.id];if(!b){nGet(n.id).then(rNote);el.innerHTML='<div class="card"><div class="busy"><span class="spin"></span>Abriendo…</div></div>';return;}
 var s=subj(n.sid),h='<div class="row"><button data-a="nback">← Apuntes</button><span class="sp"></span><button class="main" data-a="npractice">Practicar con este apunte</button></div>';
 h+='<div class="card" style="border-left:5px solid '+scol(s)+'"><p class="big" style="margin:0;overflow-wrap:anywhere">'+esc(n.title)+'</p><p class="muted">'+esc(s.name)+(n.tema?' · '+esc(n.tema):'')+(n.kind==='examen'?' · examen anterior':'')+' · '+esc(fdate(n.date))+' · '+Math.round(b.text.length/100)/10+' k caracteres</p></div>';
 h+='<div class="tabs" role="tablist">'+NV.map(function(v){return'<button class="seg" role="tab" data-a="nv" data-v="'+v[0]+'" aria-pressed="'+(V.nv===v[0])+'">'+v[1]+'</button>';}).join('')+'</div>';
 h+='<div id="nvBody">'+nvHtml(n,b)+'</div>';
 el.innerHTML=h;afterNv();
}
function afterNv(){var mm=$('mindFig');if(mm)drawMind();var ch=$('chatEnd');if(ch&&V.nv==='tutor')ch.scrollIntoView({block:'end'});}
function nvRefresh(){var n=note(V.note),b=NB[V.note];var e=$('nvBody');if(!e||!n||!b)return;e.innerHTML=nvHtml(n,b);mathIn(e);afterNv();}
function genBtns(key,label,extra){var has=!!NB[V.note].gen[key];return'<div class="row">'+(extra||'')+'<button class="'+(has?'':'main')+'" data-a="gen" data-v="'+key+'">'+(has?'↻ Volver a generar':label)+'</button></div><div id="gSt" style="margin-top:6px"></div>';}
function nvHtml(n,b){
 var g=b.gen,v=V.nv,h='';
 if(v==='texto'){
  if(V.edit)return'<div class="card"><textarea id="nEdit" rows="16">'+esc(b.text)+'</textarea><div class="row">'+micBtn('nEdit')+'<span class="sp"></span><button data-a="neditx">Cancelar</button><button class="main" data-a="nsave">Guardar cambios</button></div><p class="muted" style="margin-top:6px">Usa Markdown sencillo: ## para títulos, - para listas, **negrita**, y $...$ para fórmulas.</p></div>';
  h='<div class="card"><div class="row" style="margin-bottom:8px">'+ttsBtn('text')+'<button data-a="nedit">✎ Editar</button><button data-a="nclean">✨ Pasar a limpio</button><span class="sp"></span><button class="danger" data-a="ndel">'+(V.delN?'¿Seguro? Pulsa otra vez':'Borrar apunte')+'</button></div><div id="gSt"></div><div class="md">'+md(b.text)+'</div></div>';
  h+='<div class="card"><p class="muted">Cambiar asignatura o tema</p><div class="row" style="margin-top:6px"><select id="nSid" aria-label="Asignatura">'+D().subj.map(function(s){return'<option value="'+s.id+'"'+(s.id===n.sid?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select><input type="text" id="nTema" value="'+esc(n.tema)+'" placeholder="Tema" maxlength="60" style="flex:1"><input type="text" id="nTitle" value="'+esc(n.title)+'" placeholder="Título" maxlength="80" style="flex:1 1 100%"></div></div>';
  return h;
 }
 if(v==='resumen'){
  var len=V.sumLen||'normal';
  h='<div class="card">'+genBtns('sum','Generar resumen',segB('sumlen','breve','Breve',len==='breve')+segB('sumlen','normal','Completo',len==='normal')+segB('sumlen','facil','Más fácil',len==='facil'));
  if(g.sum)h+='<div class="row" style="margin-top:8px">'+ttsBtn('sum')+'<button data-a="ncopy" data-v="sum">Copiar</button></div><textarea id="cpBox" hidden readonly rows="3"></textarea><p class="fb" id="cpFb"></p><div class="md" style="margin-top:8px">'+md(g.sum)+'</div>';
  else h+='<p class="muted" style="margin-top:8px">«Breve»: lo esencial en pocas líneas. «Completo»: todas las ideas importantes ordenadas. «Más fácil»: explicado con palabras sencillas y ejemplos.</p>';
  return h+'</div>';
 }
 if(v==='esquema'){
  h='<div class="card">'+genBtns('sch','Generar esquema');
  if(g.sch)h+='<div class="outline" style="margin-top:10px"><p class="big" style="margin:0 0 6px">'+esc(g.sch.titulo||n.title)+'</p>'+outline(g.sch.ramas||[],1)+'</div>';
  else h+='<p class="muted" style="margin-top:8px">Un esquema por niveles con las ideas principales y secundarias. El mismo esquema se usa para el mapa mental.</p>';
  return h+'</div>';
 }
 if(v==='mapa'){
  h='<div class="card">'+genBtns('sch','Generar mapa mental');
  if(g.sch)h+='<div class="scroll" style="margin-top:10px"><div id="mindFig" style="width:100%;min-width:680px"></div></div><p class="muted">Desliza para verlo entero. Cada color es una rama del tema.</p>';
  else h+='<p class="muted" style="margin-top:8px">El tema en el centro y las ideas a su alrededor, cada rama de un color.</p>';
  return h+'</div>';
 }
 if(v==='diagrama'){
  var ty=V.diaT||'auto';
  h='<div class="card"><p class="muted" style="margin:0 0 6px">Tipo de diagrama</p><div class="row" style="margin-bottom:8px">'+[['auto','El más adecuado'],['flujo','Pasos o proceso'],['linea','Línea de tiempo'],['tabla','Tabla comparativa'],['causas','Causas y consecuencias'],['ciclo','Ciclo']].map(function(x){return segB('diat',x[0],x[1],ty===x[0]);}).join('')+'</div>'+genBtns('dia','Generar diagrama');
  if(g.dia)h+='<div style="margin-top:12px">'+diagram(g.dia)+'</div>';
  return h+'</div>';
 }
 if(v==='fichas'){
  var mine=D().cards.filter(function(c){return c.nid===n.id;});
  h='<div class="card">'+genBtns('cards',mine.length?'Crear más fichas':'Crear fichas');
  h+='<p class="muted" style="margin-top:8px">Las fichas entran en tu repaso espaciado (pestaña Repasar). '+mine.length+' fichas de este apunte.</p>';
  if(mine.length)h+='<div class="row" style="margin-top:8px"><button class="main" data-a="cardstart" data-v="'+n.id+'">Repasar estas fichas</button></div>';
  h+='</div>';
  if(mine.length)h+='<div class="card">'+mine.map(function(c){return'<div class="nrow" style="cursor:default;align-items:flex-start"><div class="tt"><b>'+esc(c.q)+'</b><span class="muted">'+esc(c.a)+'</span></div><button class="danger" data-a="carddel" data-v="'+c.id+'" aria-label="Borrar ficha" style="flex:none;min-width:44px">✕</button></div>';}).join('')+'</div>';
  h+='<details class="card"><summary>Escribir una ficha a mano</summary><input type="text" id="cfQ" placeholder="Pregunta" style="width:100%"><textarea id="cfA" rows="2" placeholder="Respuesta" style="margin-top:6px"></textarea><div class="row"><button data-a="cardadd">Añadir ficha</button></div></details>';
  return h;
 }
 if(v==='tutor')return tutorHtml(n);
 if(v==='feyn')return feynHtml(n,b);
 return'';
}
function outline(L,lv){
 if(!L||!L.length)return'';
 return'<ul>'+L.map(function(x,i){var c=lv===1?'var(--p'+(i%7+1)+')':'inherit';return'<li class="l'+lv+'" style="--c:'+c+'"><span class="k">'+esc(x.t||x.titulo||'')+'</span>'+(x.d?' <span class="d">— '+esc(x.d)+'</span>':'')+outline(x.h||x.hijos||[],lv+1)+'</li>';}).join('')+'</ul>';
}
function wrapT(s,n){var w=String(s).split(/\s+/),L=[],cur='';w.forEach(function(x){if((cur+' '+x).trim().length>n&&cur){L.push(cur);cur=x;}else cur=(cur+' '+x).trim();});if(cur)L.push(cur);if(L.length>3){L=L.slice(0,3);L[2]=L[2].replace(/.{0,2}$/,'…');}return L;}
function drawMind(){
 var box=$('mindFig'),g=NB[V.note]&&NB[V.note].gen.sch;if(!box||!g)return;
 var R=(g.ramas||[]).slice(0,8),n=R.length||1,W=980,H=820,cx=W/2,cy=H/2,s='';
 var tl=wrapT(g.titulo||note(V.note).title,18);
 R.forEach(function(r,i){
  var a=-Math.PI/2+i*2*Math.PI/n,col='var(--p'+(i%7+1)+')',x1=cx+Math.cos(a)*215,y1=cy+Math.sin(a)*170;
  var ch=(r.h||[]).slice(0,5),sec=2*Math.PI/n*0.78;
  ch.forEach(function(c,j){var b=a+(ch.length>1?(j/(ch.length-1)-0.5)*sec:0),x2=cx+Math.cos(b)*375,y2=cy+Math.sin(b)*320,right=Math.cos(b)>=-0.05,lines=wrapT(c.t||'',20);
   s+='<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+' Q'+((x1+x2)/2).toFixed(1)+' '+((y1+y2)/2+(y2>y1?-12:12)).toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="2" opacity=".7"/>';
   s+='<circle cx="'+x2.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="4" fill="'+col+'"/>';
   lines.forEach(function(l,k){s+='<text x="'+(x2+(right?8:-8)).toFixed(1)+'" y="'+(y2+4+(k-(lines.length-1)/2)*15).toFixed(1)+'" text-anchor="'+(right?'start':'end')+'" font-size="13" fill="var(--fg)">'+esc(l)+'</text>';});
  });
  s+='<path d="M'+cx+' '+cy+' L'+x1.toFixed(1)+' '+y1.toFixed(1)+'" stroke="'+col+'" stroke-width="5" stroke-linecap="round"/>';
 });
 R.forEach(function(r,i){var a=-Math.PI/2+i*2*Math.PI/n,col='var(--p'+(i%7+1)+')',x1=cx+Math.cos(a)*215,y1=cy+Math.sin(a)*170,lines=wrapT(r.t||'',16),w=Math.max.apply(null,lines.map(function(l){return l.length;}))*7.6+24,hh=lines.length*16+16;
  s+='<rect x="'+(x1-w/2).toFixed(1)+'" y="'+(y1-hh/2).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh+'" rx="12" fill="'+col+'"/>';
  lines.forEach(function(l,k){s+='<text x="'+x1.toFixed(1)+'" y="'+(y1+5+(k-(lines.length-1)/2)*16).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">'+esc(l)+'</text>';});});
 var cw=Math.max.apply(null,tl.map(function(l){return l.length;}))*9.5+34,chh=tl.length*20+24;
 s+='<rect x="'+(cx-cw/2)+'" y="'+(cy-chh/2)+'" width="'+cw+'" height="'+chh+'" rx="16" fill="var(--ctl-on)"/>';
 tl.forEach(function(l,k){s+='<text x="'+cx+'" y="'+(cy+6+(k-(tl.length-1)/2)*20)+'" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-size="17" font-weight="700" fill="var(--ctl-on-fg)">'+esc(l)+'</text>';});
 box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Mapa mental de '+esc(g.titulo||'')+'" style="display:block;font-family:Inter,sans-serif"><title>Mapa mental</title>'+s+'</svg>';
 var sc=box.parentNode;if(sc&&sc.scrollWidth>sc.clientWidth)sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2;
}
function diagram(g){
 var t=g.tipo,h='<p class="big" style="margin:0 0 10px">'+esc(g.titulo||'')+'</p>';
 if(t==='linea'){h+='<div class="tl">'+(g.eventos||[]).map(function(e){return'<div class="dt">'+esc(e.fecha||'')+'</div><div class="ev"><b>'+esc(e.t||'')+'</b>'+(e.d?'<br><span class="muted" style="font-size:14px">'+esc(e.d)+'</span>':'')+'</div>';}).join('')+'</div>';}
 else if(t==='tabla'){var C=g.columnas||[];h+='<div class="scroll"><table class="dtable stack"><thead><tr>'+C.map(function(c){return'<th>'+esc(c)+'</th>';}).join('')+'</tr></thead><tbody>'+(g.filas||[]).map(function(r){return'<tr>'+r.map(function(c,i){return'<td data-l="'+esc(C[i]||'')+'">'+(i===0?'<b>'+esc(c)+'</b>':esc(c))+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';}
 else if(t==='causas'){h+='<div class="cfx"><div><h2>Causas</h2><ul style="margin:0;padding-left:18px">'+(g.causas||[]).map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul></div><div style="background:var(--acc-soft);display:flex;align-items:center;justify-content:center;text-align:center"><b style="font:700 17px var(--head)">'+esc(g.hecho||'')+'</b></div><div><h2>Consecuencias</h2><ul style="margin:0;padding-left:18px">'+(g.consecuencias||[]).map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul></div></div>';}
 else if(t==='ciclo'){var P=(g.pasos||[]).slice(0,8),m=P.length||1,W=520,R2=175,s='<svg viewBox="0 0 '+W+' 480" width="100%" style="max-width:560px;display:block;margin:0 auto" role="img" aria-label="Ciclo"><defs><marker id="arw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>';
  P.forEach(function(p,i){var a=-Math.PI/2+i*2*Math.PI/m,a2=-Math.PI/2+(i+1)*2*Math.PI/m,mid=(a+a2)/2;s+='<path d="M'+(260+Math.cos(a+.28)*R2).toFixed(1)+' '+(240+Math.sin(a+.28)*R2).toFixed(1)+' A'+R2+' '+R2+' 0 0 1 '+(260+Math.cos(a2-.28)*R2).toFixed(1)+' '+(240+Math.sin(a2-.28)*R2).toFixed(1)+'" fill="none" stroke="var(--muted)" stroke-width="2" marker-end="url(#arw)"/>';});
  P.forEach(function(p,i){var a=-Math.PI/2+i*2*Math.PI/m,x=260+Math.cos(a)*R2,y=240+Math.sin(a)*R2,L=wrapT(p.t||'',14);s+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="52" fill="var(--p'+(i%7+1)+')"/>';L.forEach(function(l,k){s+='<text x="'+x.toFixed(1)+'" y="'+(y+5+(k-(L.length-1)/2)*15).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Inter,sans-serif">'+esc(l)+'</text>';});});
  h+=s+'</svg>'+'<ol style="margin:8px 0 0;padding-left:20px">'+P.map(function(p){return'<li><b>'+esc(p.t||'')+'</b>'+(p.d?': '+esc(p.d):'')+'</li>';}).join('')+'</ol>';}
 else{h+='<div class="flow">'+(g.pasos||[]).map(function(p,i,A){return'<div class="st" style="--c:var(--p'+(i%7+1)+')"><b>'+(i+1)+'. '+esc(p.t||'')+'</b>'+(p.d?'<br><span class="muted" style="font-size:14px">'+esc(p.d)+'</span>':'')+'</div>'+(i<A.length-1?'<div class="ar" aria-hidden="true">↓</div>':'');}).join('')+'</div>';}
 return h;
}
function noteText(n,max){var t=(NB[n.id]&&NB[n.id].text)||'';max=max||60000;return t.length>max?t.slice(0,max)+'\n[…apuntes recortados por longitud…]':t;}
function gen(key){
 var n=note(V.note),b=NB[V.note];if(!n||!b)return;
 var ap='\n\nASIGNATURA: '+subj(n.sid).name+'\nTÍTULO: '+n.title+'\nAPUNTES:\n<<<\n'+noteText(n)+'\n>>>';
 run('gSt','La IA está trabajando',function(o){
  if(key==='sum'){var len=V.sumLen||'normal';
   var how=len==='breve'?'Haz un resumen breve (unas 8-12 líneas) con solo lo esencial.':len==='facil'?'Explica el contenido con palabras muy sencillas, frases cortas y ejemplos cotidianos, como si se lo contaras a un compañero al que le cuesta la asignatura. Mantén los conceptos correctos.':'Haz un resumen completo y bien ordenado con todas las ideas importantes, usando títulos (##), listas y **negrita** para los términos clave. Termina con una sección «## Para recordar» de 3-5 puntos.';
   return ask(ctx()+'\n\n'+how+' Usa Markdown sencillo.'+ap,o).then(function(t){b.gen.sum=t.trim();b.gen.sumLen=len;});}
  if(key==='sch')return askJSON(ctx()+'\n\nHaz un esquema jerárquico de los apuntes, con 3 a 7 ramas principales; cada rama con 2 a 5 hijos y, si hace falta, un tercer nivel. Textos cortos (máximo 8 palabras); el detalle opcional "d" en menos de 15 palabras. Formato: {"titulo":"…","ramas":[{"t":"…","d":"…","h":[{"t":"…","d":"…","h":[]}]}]}'+ap,o).then(function(j){b.gen.sch=j;});
  if(key==='dia'){var ty=V.diaT||'auto';
   return askJSON(ctx()+'\n\nCrea un diagrama que ayude a estudiar estos apuntes. '+(ty==='auto'?'Elige el tipo que mejor encaje con el contenido entre: "flujo" (pasos o proceso), "linea" (línea de tiempo), "tabla" (comparación), "causas" (causas y consecuencias), "ciclo".':'Tipo: "'+ty+'".')+' Formatos:\n{"tipo":"flujo","titulo":"…","pasos":[{"t":"…","d":"…"}]}\n{"tipo":"ciclo","titulo":"…","pasos":[{"t":"…","d":"…"}]}\n{"tipo":"linea","titulo":"…","eventos":[{"fecha":"…","t":"…","d":"…"}]}\n{"tipo":"tabla","titulo":"…","columnas":["…"],"filas":[["…"]]}\n{"tipo":"causas","titulo":"…","causas":["…"],"hecho":"…","consecuencias":["…"]}\nTextos breves.'+ap,o).then(function(j){b.gen.dia=j;});}
  if(key==='cards'){var have=D().cards.filter(function(c){return c.nid===n.id;}).map(function(c){return c.q;});
   return askJSON(ctx()+'\n\nCrea 12 fichas de estudio (pregunta breve por delante, respuesta concisa por detrás) que cubran lo más importante de los apuntes. Indica el concepto que trabaja cada una en "c" (2-5 palabras).'+(have.length?' No repitas estas, que ya existen: '+have.slice(0,40).join(' | '):'')+' Formato: {"fichas":[{"q":"…","a":"…","c":"…"}]}'+ap,o).then(function(j){var L=(j.fichas||j||[]);if(!Array.isArray(L))L=[];L.forEach(function(f){if(!f||!f.q)return;D().cards.push({id:uid(),nid:n.id,sid:n.sid,q:String(f.q).slice(0,300),a:String(f.a||'').slice(0,600),c:String(f.c||'').slice(0,60),due:todayS(),ef:2.5,rep:0,iv:0});if(f.c)conGet(n.sid,f.c,n.id);});save();});}
  if(key==='clean')return ask(ctx()+'\n\nPasa a limpio estos apuntes: corrige faltas y errores de transcripción evidentes, ordena el contenido con títulos (##) y listas, y escribe las fórmulas en LaTeX entre $...$. No quites información ni añadas contenido nuevo. Devuelve solo los apuntes en Markdown.'+ap,o).then(function(t){b.text=t.trim();n.len=b.text.length;});
 }).then(function(){if(!JOB){nPut(n.id,b);save();nvRefresh();}});
}
// ---------- tutor ----------
function tutorHtml(n){
 var T=D().tutor[n.id]||[],mode=V.tMode||'resp';
 var h='<div class="card"><div class="row" style="margin-bottom:8px">'+segB('tmode','resp','Respóndeme',mode==='resp')+segB('tmode','guia','Guíame (sin darme la solución)',mode==='guia')+'<span class="sp"></span>'+(T.length?'<button data-a="tclear">Borrar conversación</button>':'')+'</div>';
 h+='<div class="chat" id="chat">';
 if(!T.length)h+='<p class="muted">Pregunta cualquier duda sobre estos apuntes. Por ejemplo: «No entiendo la diferencia entre mitosis y meiosis», «Ponme un ejemplo» o «¿Cómo se resuelve el ejercicio 3?». Las respuestas citan tus apuntes.</p>';
 T.forEach(function(m){h+='<div class="msg '+(m.r==='u'?'u':'a')+'">'+(m.r==='u'?esc(m.t):'<div class="md">'+md(m.t)+'</div>')+'</div>';});
 h+='<div id="chatLive"></div><span id="chatEnd"></span></div>';
 h+='<textarea id="tIn" rows="2" placeholder="Escribe tu duda…" style="margin-top:10px"></textarea><div class="row">'+micBtn('tIn')+'<span class="sp"></span><button class="main" data-a="tsend">Enviar</button></div><div id="tSt" style="margin-top:6px"></div></div>';
 return h;
}
function tSend(){
 var n=note(V.note),q=$('tIn').value.trim();if(!q||!n)return;
 var D0=D(),T=D0.tutor[n.id]||(D0.tutor[n.id]=[]);T.push({r:'u',t:q});if(T.length>40)T.splice(0,T.length-40);save();nvRefresh();
 var mode=V.tMode||'resp';
 var sys=ctx()+'\n\nActúas como tutor sobre estos apuntes. '+(mode==='guia'?'MODO GUÍA: no des la solución completa; ayuda con preguntas, pistas y el siguiente paso, para que el estudiante llegue solo a la respuesta.':'Responde con claridad y brevedad, con ejemplos si ayudan.')+' Cuando uses los apuntes, cita la frase entre comillas angulares, así: según tus apuntes, «…». Usa Markdown sencillo.\n\nASIGNATURA: '+subj(n.sid).name+'\nAPUNTES:\n<<<\n'+noteText(n,40000)+'\n>>>';
 var msgs=[];T.forEach(function(m,i){msgs.push({role:m.r==='u'?'user':'assistant',content:i===0?sys+'\n\nPRIMERA PREGUNTA DEL ESTUDIANTE:\n'+m.t:m.t});});
 run('tSt','El tutor está pensando',function(o){
  o.chat=true;var live=$('chatLive');o.onText=function(r){var e=$('chatLive');if(e)e.innerHTML='<div class="msg a"><div class="md">'+md(r.text)+'</div></div>';};
  return ask(msgs,o).then(function(t){T.push({r:'a',t:t.trim()});save();});
 }).then(function(){nvRefresh();});
}
// ---------- Explícamelo (técnica Feynman) ----------
function needCons(n,o){
 if(n.con&&n.con.length)return Promise.resolve(n.con);
 return askJSON(ctx()+'\n\nEnumera los conceptos clave que un estudiante debe dominar de estos apuntes (entre 5 y 12), cada uno en 2-6 palabras. Formato: {"conceptos":["…"]}\n\nAPUNTES:\n<<<\n'+noteText(n,30000)+'\n>>>',o).then(function(j){var L=(j.conceptos||j||[]);if(!Array.isArray(L))L=[];n.con=L.map(String).slice(0,14);n.con.forEach(function(c){conGet(n.sid,c,n.id);});save();return n.con;});
}
function feynHtml(n,b){
 var h='<div class="card"><p class="big" style="margin:0 0 4px">Explícamelo tú</p><p class="muted" style="margin:0 0 10px">La mejor prueba de que entiendes algo es saber explicarlo. Elige un concepto, explícalo con tus palabras (escribiendo o dictando) y la IA te dice qué está bien, qué falta y qué es incorrecto.</p>';
 if(!n.con||!n.con.length)return h+'<div class="row"><button class="main" data-a="cons">Sacar los conceptos clave</button></div><div id="gSt" style="margin-top:6px"></div></div>';
 var sel=V.feyC&&n.con.indexOf(V.feyC)>=0?V.feyC:n.con[0];V.feyC=sel;
 h+='<div class="row" style="flex-wrap:wrap">'+n.con.map(function(c){var o=D().con[ckey(n.sid,c)];return'<button class="chip m'+mlev(o)+'" data-a="feyc" data-v="'+esc(c)+'" aria-pressed="'+(c===sel)+'"'+(c===sel?' style="outline:2px solid var(--acc)"':'')+'>'+esc(c)+'</button>';}).join('')+'</div>';
 h+='<p style="margin:12px 0 6px"><b>Explica: '+esc(sel)+'</b></p><textarea id="fIn" rows="6" placeholder="Explícalo como si se lo contaras a un compañero que no ha venido a clase…">'+esc(V.feyTxt||'')+'</textarea><div class="row">'+micBtn('fIn')+'<span class="sp"></span><button class="main" data-a="feyev">Evaluar mi explicación</button></div><div id="gSt" style="margin-top:6px"></div>';
 if(V.feyR&&V.feyR.c===sel){var r=V.feyR,cl=r.nota>=8?'ok':r.nota>=5?'mid':'no';
  h+='<div class="fbk '+cl+'" style="margin-top:10px"><p class="big" style="margin:0">'+(Math.round(r.nota*10)/10)+' / 10</p>'+(r.bien&&r.bien.length?'<p><b>Bien explicado:</b></p><ul style="margin:0;padding-left:18px">'+r.bien.map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+(r.falta&&r.falta.length?'<p><b>Te ha faltado:</b></p><ul style="margin:0;padding-left:18px">'+r.falta.map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+(r.errores&&r.errores.length?'<p><b>No es correcto:</b></p><ul style="margin:0;padding-left:18px">'+r.errores.map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+(r.consejo?'<p><b>Consejo:</b> '+esc(r.consejo)+'</p>':'')+'</div>';}
 return h+'</div>';
}
function feyEval(){
 var n=note(V.note),txt=$('fIn').value.trim(),c=V.feyC;V.feyTxt=txt;
 if(txt.length<20){toast('Escribe o dicta una explicación un poco más larga.');return;}
 run('gSt','Leyendo tu explicación',function(o){
  return askJSON(ctx()+'\n\nEl estudiante ha explicado con sus palabras el concepto «'+c+'». Evalúa su explicación comparándola con los apuntes. Sé justo y motivador; valora que lo diga con sus palabras. Formato: {"nota":0-10,"bien":["…"],"falta":["…"],"errores":["…"],"consejo":"…"}\n\nEXPLICACIÓN DEL ESTUDIANTE:\n<<<\n'+txt+'\n>>>\n\nAPUNTES:\n<<<\n'+noteText(n,30000)+'\n>>>',o).then(function(r){r.nota=clamp(+r.nota||0,0,10);r.c=c;V.feyR=r;conHit(n.sid,c,n.id,r.nota/10);var d=D();d.stats.fey=(d.stats.fey||0)+1;addMins(3);save();});
 }).then(function(){nvRefresh();});
}
