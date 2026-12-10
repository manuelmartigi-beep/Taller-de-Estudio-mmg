
// ================= PRACTICAR =================
var TQ=[['test','Test'],['vf','Verdadero o falso'],['huecos','Completar huecos'],['ordenar','Ordenar'],['relacionar','Relacionar'],['corta','Respuesta corta'],['desarrollo','Desarrollo'],['num','Problemas numéricos']];
var TQN={};TQ.forEach(function(t){TQN[t[0]]=t[1];});
var ERRT={concepto:'Error de concepto',calculo:'Error de cálculo',lectura:'Error al leer el enunciado',incompleta:'Respuesta incompleta',expresion:'Falta precisión al expresarlo',ninguno:''};
function qcfg(){
 var d=D(),c=V.qcfg;
 if(!c){var sid=V.sf||(d.notes[0]&&d.notes[d.notes.length-1].sid)||(d.subj[0]&&d.subj[0].id)||'';c=V.qcfg={sid:sid,nids:[],weak:false,types:['test','vf','huecos','corta'],n:8,mode:'prac',mins:30,style:''};}
 if(!d.subj.some(function(s){return s.id===c.sid;}))c.sid=d.subj[0]?d.subj[0].id:'';
 return c;
}
function rPracticar(){
 var el=$('t-practicar');
 if(V.q&&V.q.res){el.innerHTML=resultHtml();return;}
 if(V.q){el.innerHTML=V.q.mode==='sim'?simHtml():pracHtml();afterQ();return;}
 var d=D(),c=qcfg(),h='';
 h+='<div class="card"><p class="big" style="margin:0 0 8px">Nueva práctica</p>';
 h+='<label class="lbl"><span>Asignatura</span><select id="qSid">'+d.subj.map(function(s){return'<option value="'+s.id+'"'+(s.id===c.sid?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select></label>';
 var L=d.notes.filter(function(n){return n.sid===c.sid&&n.kind!=='examen';});
 h+='<p style="margin:12px 0 6px"><b>¿De qué?</b></p><div class="row">'+segB('qweakt','1','🎯 Mis puntos débiles',c.weak)+'</div>';
 if(!c.weak){
  if(!L.length)h+='<p class="muted" style="margin-top:6px">No hay apuntes de esta asignatura. <a href="#" data-a="addnote" style="color:var(--acc)">Sube alguno</a> para practicar.</p>';
  else h+='<div style="margin-top:6px">'+L.map(function(n){var on=c.nids.indexOf(n.id)>=0;return'<button class="seg" data-a="qnid" data-v="'+n.id+'" aria-pressed="'+on+'" style="width:100%;justify-content:flex-start;margin-bottom:4px;text-align:left;min-height:44px;line-height:1.3;padding:8px 12px">'+(on?'✓ ':'○ ')+esc(n.title)+(n.tema?' <span class="muted" style="margin-left:4px">· '+esc(n.tema)+'</span>':'')+'</button>';}).join('')+'</div><p class="muted">Si no marcas ninguno, se usan todos los apuntes de la asignatura.</p>';
 }else{var w=weakCons(c.sid);h+='<p class="muted" style="margin-top:6px">'+(w.length?'Se centrará en: '+w.map(function(o){return esc(o.n);}).join(', ')+'.':'Aún no hay datos de esta asignatura: se elegirán los conceptos que menos has practicado.')+'</p>';}
 h+='<p style="margin:12px 0 6px"><b>Tipos de pregunta</b></p><div class="row">'+TQ.map(function(t){return segB('qtype',t[0],TQN[t[0]],c.types.indexOf(t[0])>=0);}).join('')+'</div>';
 if(c.types.indexOf('num')>=0&&!isMath(c.sid))h+='<p class="muted">Los problemas numéricos solo salen si los apuntes tienen cálculos.</p>';
 h+='<p style="margin:12px 0 6px"><b>Modo</b></p><div class="row">'+segB('qmode','prac','Práctica (te corrijo cada pregunta)',c.mode==='prac')+segB('qmode','sim','Simulacro de examen',c.mode==='sim')+'</div>';
 h+='<div class="row" style="margin-top:8px"><label class="lbl"><span>Número de preguntas</span><select id="qN">'+[5,8,10,15,20].map(function(x){return'<option'+(x===c.n?' selected':'')+'>'+x+'</option>';}).join('')+'</select></label>';
 if(c.mode==='sim'){h+='<label class="lbl"><span>Tiempo</span><select id="qMins">'+[10,20,30,45,60,90].map(function(x){return'<option value="'+x+'"'+(x===c.mins?' selected':'')+'>'+x+' minutos</option>';}).join('')+'</select></label>';
  var EX=d.notes.filter(function(n){return n.sid===c.sid&&n.kind==='examen';});
  h+='<label class="lbl"><span>Imitar el estilo de</span><select id="qStyle"><option value="">Ningún examen anterior</option>'+EX.map(function(n){return'<option value="'+n.id+'"'+(c.style===n.id?' selected':'')+'>'+esc(n.title)+'</option>';}).join('')+'</select></label>';}
 h+='</div>';
 if(c.mode==='sim')h+='<p class="muted" style="margin-top:6px">En el simulacro no hay pistas ni corrección hasta que entregas. Al final tienes la nota sobre 10 y la corrección de cada pregunta. Para imitar un examen, súbelo en Apuntes marcándolo como «Examen anterior».</p>';
 h+='<div class="row" style="margin-top:12px"><button class="main" data-a="qgen" style="flex:1;min-height:52px;font-size:16px">Generar preguntas</button></div><div id="qSt" style="margin-top:8px"></div></div>';
 h+=toolsHtml();
 el.innerHTML=h;if($('gFig'))plotInit();
}
function weakCons(sid){
 var L=conList(sid),t=todayS();
 var pr=L.filter(function(o){return o.t;}).sort(function(a,b){var da=a.due&&a.due<=t?0:1,db=b.due&&b.due<=t?0:1;return(da-db)||(a.sc-b.sc);}).filter(function(o){return o.sc<0.8||(o.due&&o.due<=t);});
 if(pr.length<3)pr=pr.concat(L.filter(function(o){return!o.t;}));
 return pr.slice(0,6);
}
function srcNotes(c){
 var d=D(),L;
 if(c.weak){var w=weakCons(c.sid),ids={};w.forEach(function(o){if(o.nid)ids[o.nid]=1;});L=d.notes.filter(function(n){return ids[n.id];});if(!L.length)L=d.notes.filter(function(n){return n.sid===c.sid&&n.kind!=='examen';}).slice(-3);}
 else{L=c.nids.length?d.notes.filter(function(n){return c.nids.indexOf(n.id)>=0;}):d.notes.filter(function(n){return n.sid===c.sid&&n.kind!=='examen';});}
 return L;
}
function qGen(){
 var c=qcfg();
 var nsel=$('qN');if(nsel)c.n=+nsel.value;var ms=$('qMins');if(ms)c.mins=+ms.value;var sy=$('qStyle');if(sy)c.style=sy.value;
 var focus=c.focus;c.focus=null;
 var L=srcNotes(c);
 if(!L.length){var e=$('qSt');e.className='fb no';e.textContent='No hay apuntes de esta asignatura para preguntar. Súbelos en Apuntes.';return;}
 if(!c.types.length){var e2=$('qSt');e2.className='fb no';e2.textContent='Elige al menos un tipo de pregunta.';return;}
 run('qSt','Preparando '+c.n+' preguntas',function(o){
  return Promise.all(L.map(function(n){return nGet(n.id);})).then(function(){
   var cons=[];L.forEach(function(n){(n.con||[]).forEach(function(x){cons.push(x);});});
   var pre=cons.length?Promise.resolve():Promise.all(L.slice(0,3).map(function(n){return needCons(n,o).catch(function(){return[];});}));
   return pre.then(function(){
    cons=[];L.forEach(function(n){(n.con||[]).forEach(function(x){if(cons.indexOf(x)<0)cons.push(x);});});
    var weak=focus&&focus.length?focus:c.weak?weakCons(c.sid).map(function(o){return o.n;}):conList(c.sid).filter(function(o){return o.t&&o.sc<0.6;}).map(function(o){return o.n;}).slice(0,5);
    var budget=Math.floor(50000/L.length),ap=L.map(function(n){return'### '+n.title+' (id '+n.id+')\n'+noteText(n,budget);}).join('\n\n');
    var types=c.types.filter(function(t){return t!=='num'||isMath(c.sid);});if(!types.length)types=['test','corta'];
    var sty='';if(c.mode==='sim'&&c.style){var sn=note(c.style);if(sn)return nGet(sn.id).then(function(){sty='\nImita el estilo, el tipo de preguntas y la dificultad de este examen anterior:\n<<<\n'+noteText(sn,12000)+'\n>>>';return go2();});}
    return go2();
    function go2(){
     var p=ctx()+'\n\nCrea '+c.n+' preguntas para evaluar al estudiante sobre sus apuntes de '+subj(c.sid).name+'. Tipos permitidos: '+types.join(', ')+'. Reparte los tipos y la dificultad (de más fácil a más difícil).'+(weak.length?' Da más peso a estos conceptos, que el estudiante domina poco: '+weak.join('; ')+'.':'')+(c.mode==='sim'?' Es un simulacro de examen: preguntas como las de un examen real de su curso.':'')+sty+
     '\nReglas:\n- "concepto": el concepto que evalúa (usa uno de estos si encaja: '+cons.slice(0,30).join('; ')+').\n- "nota_id": el id del apunte del que sale.\n- "cita": frase breve copiada literalmente de los apuntes que justifica la respuesta.\n- "pistas": 2 pistas progresivas que ayuden sin dar la solución.\n- "explicacion": por qué esa es la respuesta, en 1-3 frases.\n- Fórmulas en LaTeX entre $...$.\n- En "test" pon 4 opciones plausibles, una sola correcta.\n- En "huecos" marca cada hueco con ___ (tres guiones bajos) y da las respuestas en orden; respuestas de 1-3 palabras.\n- En "ordenar" da los elementos en el ORDEN CORRECTO (la app los desordena).\n- En "relacionar" da 4-6 pares correctos.\n- En "num": problema numérico con variables {a}, {b}… en el enunciado; "vars" da para cada variable [mínimo, máximo, paso]; "solucion" es una expresión evaluable con math.js usando solo esas variables (por ejemplo "a*b/2" o "sqrt(a^2+b^2)", sin unidades ni LaTeX); "unidad" (o ""), "decimales" (cifras decimales del resultado), "resolucion": pasos de la resolución usando {a}, {b}… y {res} para el resultado.\n'+
     'Formato: {"preguntas":[\n{"tipo":"test","concepto":"","nota_id":"","enunciado":"","opciones":["","","",""],"correcta":0,"explicacion":"","pistas":["",""],"cita":""},\n{"tipo":"vf","enunciado":"","correcta":true,…},\n{"tipo":"huecos","enunciado":"… ___ …","huecos":[""],…},\n{"tipo":"ordenar","enunciado":"","elementos":[""],…},\n{"tipo":"relacionar","enunciado":"","pares":[["",""]],…},\n{"tipo":"corta","enunciado":"","respuesta":"respuesta modelo","criterios":[""],…},\n{"tipo":"desarrollo","enunciado":"","respuesta":"respuesta modelo","criterios":[""],…},\n{"tipo":"num","enunciado":"… {a} … {b} …","vars":{"a":[1,10,1]},"solucion":"","unidad":"","decimales":2,"resolucion":"",…}]}\n\nAPUNTES:\n<<<\n'+ap+'\n>>>';
     var needMath=types.indexOf('num')>=0?lib('math').catch(function(){}):Promise.resolve();
     return needMath.then(function(){return askJSON(p,o);}).then(function(j){
      var Q=(j.preguntas||j||[]);if(!Array.isArray(Q)||!Q.length)throw{message:'no se generaron preguntas'};
      return Q.some(function(q){return q&&q.tipo==='num';})&&!window.math?lib('math').catch(function(){}).then(function(){return Q;}):Q;}).then(function(Q){
      Q=Q.map(function(q){return qNorm(q,c.sid,L);}).filter(Boolean);
      if(!Q.length)throw{message:'las preguntas no tenían el formato esperado'};
      startQuiz(Q,c.mode,c.mins,c.sid);
     });
    }
   });
  });
 });
}
function qNorm(q,sid,L){
 if(!q||!q.tipo||!q.enunciado)return null;
 var t=String(q.tipo).toLowerCase();if(!TQN[t])return null;
 var nid=q.nota_id&&L.some(function(n){return n.id===q.nota_id;})?q.nota_id:(L[0]?L[0].id:'');
 var o={tipo:t,concepto:String(q.concepto||'General').slice(0,80),enunciado:String(q.enunciado),explicacion:String(q.explicacion||''),pistas:(q.pistas||[]).map(String).slice(0,3),cita:String(q.cita||''),sid:sid,nid:nid,hints:0};
 if(t==='test'){o.opciones=(q.opciones||[]).map(String);o.correcta=+q.correcta||0;if(o.opciones.length<2)return null;var idx=shuffle(o.opciones.map(function(_,i){return i;}));o.opciones=idx.map(function(i){return o.opciones[i];});o.correcta=idx.indexOf(o.correcta);}
 if(t==='vf')o.correcta=q.correcta===true||q.correcta==='true'||q.correcta==='verdadero';
 if(t==='huecos'){o.huecos=(q.huecos||[]).map(String);if(!o.huecos.length)return null;}
 if(t==='ordenar'){o.elementos=(q.elementos||[]).map(String);if(o.elementos.length<2)return null;o.cur=shuffle(o.elementos.map(function(_,i){return i;}));if(o.cur.every(function(x,i){return x===i;}))o.cur.reverse();}
 if(t==='relacionar'){o.pares=(q.pares||[]).filter(function(p){return Array.isArray(p)&&p.length>=2;}).map(function(p){return[String(p[0]),String(p[1])];});if(o.pares.length<2)return null;o.right=shuffle(o.pares.map(function(_,i){return i;}));o.rel=o.pares.map(function(){return-1;});}
 if(t==='corta'||t==='desarrollo'){o.respuesta=String(q.respuesta||'');o.criterios=(q.criterios||[]).map(String);}
 if(t==='num'){o.vars=q.vars&&typeof q.vars==='object'?q.vars:{};o.solucion=String(q.solucion||'');o.unidad=String(q.unidad||'');o.decimales=clamp(parseInt(q.decimales,10)||2,0,6);o.resolucion=String(q.resolucion||'');if(!numRoll(o)){o.tipo='corta';o.respuesta=o.resolucion||o.explicacion;o.enunciado=o.enunciado.replace(/\{(\w+)\}/g,'$1');}}
 return o;
}
function numRoll(q){
 if(!window.math)return false;
 for(var tries=0;tries<20;tries++){
  var vals={};
  for(var k in q.vars){var r=q.vars[k];if(!Array.isArray(r)){vals[k]=+r||1;continue;}var a=+r[0],b=+r[1],s=+r[2]||1;if(!(b>=a))b=a;var n=Math.floor((b-a)/s+1e-9);vals[k]=+(a+s*Math.floor(Math.random()*(n+1))).toFixed(6);}
  try{var v=window.math.evaluate(q.solucion,Object.assign({},vals));v=typeof v==='number'?v:Number(v&&v.toNumber?v.toNumber():v);if(isFinite(v)){q.vals=vals;q.res=v;return true;}}catch(e){return false;}
 }
 return false;
}
function fnum(x,dec){if(!isFinite(x))return String(x);var s=(+x.toFixed(dec==null?4:dec)).toString();return s.replace('.',',');}
function subst(s,q,showRes){return String(s).replace(/\{(\w+)\}/g,function(m,k){if(k==='res')return showRes?fnum(q.res,q.decimales):m;return q.vals&&k in q.vals?fnum(q.vals[k],6):m;});}
function startQuiz(Q,mode,mins,sid){
 V.q={qs:Q,i:0,mode:mode,sid:sid,t0:Date.now(),end:mode==='sim'?Date.now()+mins*60000:0,res:null};
 st.tab='practicar';render();window.scrollTo(0,0);
 if(mode==='sim')simTimer();
}
function mtb(id){return'<div class="mtb" aria-label="Símbolos">'+['√','²','³','^','π','·','÷','±','≤','≥','≠','≈','∞','°','α','β','Δ','→','½','∫'].map(function(s){return'<button data-a="ins" data-v="'+id+'|'+s+'" aria-label="Insertar '+s+'">'+s+'</button>';}).join('')+'</div>';}
function qBody(q,k,lock){
 var h='<p class="qtxt">'+(q.tipo==='huecos'?'':esc(q.tipo==='num'?subst(q.enunciado,q):q.enunciado))+'</p>';
 if(q.tipo==='test'){h+='<div class="opts">'+q.opciones.map(function(op,i){var cl='';if(lock){if(i===q.correcta)cl='okk';else if(q.ans===i)cl='nok';}return'<button data-a="qans" data-v="'+k+':'+i+'" aria-pressed="'+(q.ans===i)+'" class="'+cl+'"'+(lock?' disabled':'')+'><b style="min-width:22px">'+'ABCDEFG'[i]+'</b> <span>'+esc(op)+'</span></button>';}).join('')+'</div>';}
 else if(q.tipo==='vf'){h+='<div class="opts">'+[[true,'Verdadero'],[false,'Falso']].map(function(x){var cl='';if(lock){if(x[0]===q.correcta)cl='okk';else if(q.ans===x[0])cl='nok';}return'<button data-a="qans" data-v="'+k+':'+x[0]+'" aria-pressed="'+(q.ans===x[0])+'" class="'+cl+'"'+(lock?' disabled':'')+'>'+x[1]+'</button>';}).join('')+'</div>';}
 else if(q.tipo==='huecos'){var parts=q.enunciado.split(/_{3,}/),hh='',a=q.ans||[];parts.forEach(function(p,i){hh+=esc(p);if(i<parts.length-1)hh+=hz(k,i,a[i],lock,q);});for(var j=parts.length-1;j<q.huecos.length;j++)hh+=' '+hz(k,j,a[j],lock,q);h='<p class="qtxt">'+hh+'</p>';}
 else if(q.tipo==='ordenar'){h+='<div class="opts">'+q.cur.map(function(ix,pos){var cl=lock?(ix===pos?'okk':'nok'):'';return'<div class="row" style="flex-wrap:nowrap"><button class="'+cl+'" style="flex:1;justify-content:flex-start;text-align:left;cursor:default" tabindex="-1"><b>'+(pos+1)+'.</b> '+esc(q.elementos[ix])+'</button>'+(lock?'':'<button data-a="qord" data-v="'+k+':'+pos+':-1" aria-label="Subir"'+(pos?'':' disabled')+' style="flex:none;min-width:44px">↑</button><button data-a="qord" data-v="'+k+':'+pos+':1" aria-label="Bajar"'+(pos<q.cur.length-1?'':' disabled')+' style="flex:none;min-width:44px">↓</button>')+'</div>';}).join('')+'</div>';if(lock&&!q.okAll)h+='<p class="muted">Orden correcto: '+q.elementos.map(function(e,i){return(i+1)+'. '+esc(e);}).join(' · ')+'</p>';}
 else if(q.tipo==='relacionar'){h+='<div class="opts">'+q.pares.map(function(p,i){var ok=lock&&q.rel[i]===i;return'<div class="row" style="flex-wrap:nowrap;align-items:stretch"><span style="flex:1;min-width:0;padding:10px 12px;border-radius:10px;background:var(--ctl)">'+esc(p[0])+'</span><select data-k="'+k+'" data-i="'+i+'" class="qrel" style="flex:1;min-width:0;min-height:44px;'+(lock?'border:1.5px solid '+(ok?'var(--mg)':'var(--mr)'):'')+'"'+(lock?' disabled':'')+'><option value="-1">Elige…</option>'+q.right.map(function(r){return'<option value="'+r+'"'+(q.rel[i]===r?' selected':'')+'>'+esc(q.pares[r][1])+'</option>';}).join('')+'</select></div>'+(lock&&!ok?'<p class="muted" style="margin:0 0 4px">→ '+esc(p[1])+'</p>':'');}).join('')+'</div>';}
 else if(q.tipo==='corta'||q.tipo==='desarrollo'){var id='qa'+k;h+='<textarea id="'+id+'" class="qtext" data-k="'+k+'" rows="'+(q.tipo==='corta'?3:8)+'"'+(lock?' readonly':'')+' placeholder="Escribe tu respuesta…">'+esc(q.ans||'')+'</textarea>'+(lock?'':'<div class="row">'+micBtn(id)+'</div>'+(isMath(q.sid)?mtb(id):''));}
 else if(q.tipo==='num'){h+='<div class="row"><input type="text" inputmode="decimal" id="qa'+k+'" class="qtext" data-k="'+k+'" value="'+esc(q.ans||'')+'" placeholder="Resultado" style="flex:0 1 200px"'+(lock?' readonly':'')+'>'+(q.unidad?'<span>'+esc(q.unidad)+'</span>':'')+'</div><p class="muted">Usa coma o punto para los decimales. Redondea a '+q.decimales+' decimales.</p>';}
 return h;
}
function hz(k,i,v,lock,q){var ok=lock&&q.hok&&q.hok[i];return'<input type="text" class="qhz" data-k="'+k+'" data-i="'+i+'" value="'+esc(v||'')+'" aria-label="Hueco '+(i+1)+'" autocomplete="off"'+(lock?' readonly style="border:1.5px solid '+(ok?'var(--mg)':'var(--mr)')+'"':'')+'>'+(lock&&!ok?' <span class="muted">('+esc(q.huecos[i])+')</span>':'');}
function readAns(k){
 var q=V.q.qs[k];
 if(q.tipo==='huecos'){q.ans=[];document.querySelectorAll('.qhz[data-k="'+k+'"]').forEach(function(e){q.ans[+e.getAttribute('data-i')]=e.value;});}
 else if(q.tipo==='corta'||q.tipo==='desarrollo'||q.tipo==='num'){var e=$('qa'+k);if(e)q.ans=e.value;}
}
function hasAns(q){
 if(q.tipo==='test')return q.ans!=null;if(q.tipo==='vf')return q.ans===true||q.ans===false;
 if(q.tipo==='huecos')return(q.ans||[]).some(function(x){return x&&x.trim();});
 if(q.tipo==='relacionar')return q.rel.some(function(x){return x>=0;});
 if(q.tipo==='ordenar')return true;return!!(q.ans&&String(q.ans).trim());
}
function eqTxt(a,b){a=nz(a);b=nz(b);if(!a)return false;if(a===b)return true;var x=parseFloat(a.replace(',','.')),y=parseFloat(b.replace(',','.'));if(isFinite(x)&&isFinite(y)&&/^[\d.,\s-]+$/.test(a)&&Math.abs(x-y)<1e-9)return true;return b.length>4&&(a.indexOf(b)>=0&&a.length<=b.length+12);}
function autoGrade(q){
 var t=q.tipo;
 if(t==='test'){var ok=q.ans===q.correcta;return{s:ok?1:0,v:ok?'correcta':'incorrecta'};}
 if(t==='vf'){var ok2=q.ans===q.correcta;return{s:ok2?1:0,v:ok2?'correcta':'incorrecta'};}
 if(t==='huecos'){var a=q.ans||[],n=0;q.hok=q.huecos.map(function(h,i){var o=eqTxt(a[i],h);if(o)n++;return o;});var s=n/q.huecos.length;return{s:s,v:s===1?'correcta':s>0?'parcial':'incorrecta'};}
 if(t==='ordenar'){var c=0;q.cur.forEach(function(ix,pos){if(ix===pos)c++;});q.okAll=c===q.cur.length;var s2=c/q.cur.length;return{s:s2,v:q.okAll?'correcta':s2>=0.5?'parcial':'incorrecta'};}
 if(t==='relacionar'){var c2=0;q.rel.forEach(function(r,i){if(r===i)c2++;});var s3=c2/q.pares.length;return{s:s3,v:s3===1?'correcta':s3>=0.5?'parcial':'incorrecta'};}
 if(t==='num'){var u=parseFloat(String(q.ans||'').replace(/\s/g,'').replace(',','.'));if(!isFinite(u))return{s:0,v:'incorrecta',e:'lectura',c:'No he reconocido un número en tu respuesta.'};
  var tol=Math.max(Math.abs(q.res)*0.01,0.5*Math.pow(10,-q.decimales),1e-9),ok3=Math.abs(u-q.res)<=tol,close=!ok3&&Math.abs(u-q.res)<=Math.abs(q.res)*0.1;
  return{s:ok3?1:0,v:ok3?'correcta':'incorrecta',e:ok3?'ninguno':close?'calculo':'',c:ok3?'':close?'Te has acercado: revisa los cálculos o el redondeo.':''};}
 return null;
}
function evalOpen(items,o){
 return askJSON(ctx()+'\n\nCorrige estas respuestas del estudiante. Compara con la respuesta modelo y los criterios, pero acepta respuestas correctas expresadas con otras palabras. Sé justo y concreto; explica qué falta o qué está mal. "tipo_error": uno de "concepto", "calculo", "lectura", "incompleta", "expresion" o "ninguno". Formato: {"evaluaciones":[{"id":0,"nota":0-10,"veredicto":"correcta|parcial|incorrecta","comentario":"…","tipo_error":"…","falta":"…"}]}\n\nRESPUESTAS:\n'+JSON.stringify(items),o).then(function(j){var r={};(j.evaluaciones||j||[]).forEach(function(e){if(e&&e.id!=null)r[e.id]=e;});return r;});
}
function applyGrade(q,g){
 var pen=Math.max(0.5,1-0.15*(q.hints||0));q.raw=g.s;q.score=g.s*(g.s>0?pen:1);q.v=g.v;q.err=g.e||'';q.com=g.c||'';q.falta=g.f||'';q.done=true;
 conHit(q.sid,q.concepto,q.nid,q.score);
 if(q.score<0.6){var d=D(),snap={};['tipo','concepto','enunciado','opciones','correcta','huecos','elementos','pares','respuesta','criterios','explicacion','pistas','cita','vars','solucion','unidad','decimales','resolucion','sid','nid'].forEach(function(k){if(q[k]!==undefined)snap[k]=q[k];});
  d.err.unshift({id:uid(),d:todayS(),q:snap,a:ansText(q),et:q.err||''});if(d.err.length>150)d.err.length=150;}
 save();
}
function ansText(q){
 if(q.tipo==='test')return q.ans!=null?q.opciones[q.ans]:'';if(q.tipo==='vf')return q.ans===true?'Verdadero':q.ans===false?'Falso':'';
 if(q.tipo==='huecos')return(q.ans||[]).join(' / ');if(q.tipo==='ordenar')return q.cur.map(function(i){return q.elementos[i];}).join(' → ');
 if(q.tipo==='relacionar')return q.pares.map(function(p,i){return p[0]+' → '+(q.rel[i]>=0?q.pares[q.rel[i]][1]:'?');}).join('; ');
 return String(q.ans||'');
}
function fbHtml(q){
 var cl=q.score>=0.8?'ok':q.score>=0.4?'mid':'no',t=q.score>=0.8?'✔ ¡Bien!':q.score>=0.4?'≈ Casi':'✕ No es correcto',h='<div class="fbk '+cl+'"><b>'+t+(q.tipo==='corta'||q.tipo==='desarrollo'?' · '+(Math.round(q.score*100)/10)+'/10':'')+(q.hints?' <span class="muted">(con '+q.hints+(q.hints===1?' pista':' pistas')+')</span>':'')+'</b>';
 if(q.err&&ERRT[q.err])h+='<span class="tag" style="align-self:flex-start">'+ERRT[q.err]+'</span>';
 if(q.com)h+='<p>'+esc(q.com)+'</p>';if(q.falta)h+='<p><b>Te falta:</b> '+esc(q.falta)+'</p>';
 if(q.tipo==='num')h+='<p><b>Resultado:</b> '+fnum(q.res,q.decimales)+(q.unidad?' '+esc(q.unidad):'')+'</p>'+(q.resolucion?'<div class="md">'+md(subst(q.resolucion,q,true))+'</div>':'');
 if((q.tipo==='corta'||q.tipo==='desarrollo')&&q.respuesta&&q.score<0.95)h+='<details style="padding:8px 10px"><summary>Respuesta modelo</summary><div class="md">'+md(q.respuesta)+'</div></details>';
 if(q.explicacion)h+='<p>'+esc(q.explicacion)+'</p>';
 if(q.cita)h+='<p class="cita">Según tus apuntes: «'+esc(q.cita)+'»</p>';
 return h+'</div>';
}
function pracHtml(){
 var Q=V.q,k=Q.i,q=Q.qs[k],n=Q.qs.length,h='';
 h+='<div class="row"><b style="flex:1">Pregunta '+(k+1)+' de '+n+'</b><button data-a="qquit">Salir</button></div><div class="prog"><i style="width:'+Math.round(100*k/n)+'%"></i></div>';
 h+='<div class="card qa"><div class="row"><span class="tag">'+TQN[q.tipo]+'</span><span class="tag">'+esc(q.concepto)+'</span></div>'+qBody(q,k,q.done);
 if(q.hints&&!q.done)h+=q.pistas.slice(0,q.hints).map(function(p,i){return'<p class="fbk mid" style="padding:8px 12px">💡 Pista '+(i+1)+': '+esc(p)+'</p>';}).join('');
 if(q.done)h+=fbHtml(q);
 h+='<div id="qaSt"></div><div class="row">';
 if(!q.done){if(q.pistas.length&&q.hints<q.pistas.length)h+='<button data-a="qhint">💡 Pista ('+(q.hints+1)+' de '+q.pistas.length+')</button>';h+='<button data-a="qskip">Saltar</button><span class="sp"></span><button class="main" data-a="qcheck">Comprobar</button>';}
 else{if(q.tipo==='num')h+='<button data-a="qagain">🎲 El mismo con otros números</button>';h+='<button data-a="qexplain">No lo entiendo: explícamelo</button><span class="sp"></span><button class="main" data-a="qnext">'+(k<n-1?'Siguiente →':'Ver resultado')+'</button>';}
 h+='</div><div id="qxBox"></div></div>';
 return h;
}
function afterQ(){
 document.querySelectorAll('select.qrel').forEach(function(s){s.onchange=function(){var q=V.q.qs[+s.getAttribute('data-k')];q.rel[+s.getAttribute('data-i')]=+s.value;};});
 document.querySelectorAll('.qtext,.qhz').forEach(function(e){e.oninput=function(){readAns(+e.getAttribute('data-k'));};});
}
function qCheck(){
 var Q=V.q,k=Q.i,q=Q.qs[k];readAns(k);
 if(!hasAns(q)){toast('Responde antes de comprobar (o pulsa Saltar).');return;}
 var g=autoGrade(q);
 if(g){applyGrade(q,g);rPracticar();mathIn($('t-practicar'));return;}
 run('qaSt','Corrigiendo tu respuesta',function(o){
  return evalOpen([{id:0,tipo:q.tipo,enunciado:q.enunciado,modelo:q.respuesta,criterios:q.criterios,respuesta:q.ans}],o).then(function(r){var e=r[0]||{nota:0,veredicto:'incorrecta',comentario:'No he podido corregirla.'};applyGrade(q,{s:clamp(+e.nota||0,0,10)/10,v:e.veredicto,e:e.tipo_error,c:e.comentario,f:e.falta});});
 }).then(function(){if(st.tab==='practicar'){rPracticar();mathIn($('t-practicar'));}});
}
function qExplain(){
 var q=V.q.qs[V.q.i],n=note(q.nid);
 run('qaSt','Preparando una explicación',function(o){
  var p=(n?nGet(n.id):Promise.resolve()).then(function(){
   return ask(ctx()+'\n\nEl estudiante no ha entendido esta pregunta ni su solución. Explícasela paso a paso, con un ejemplo sencillo, en menos de 200 palabras. Markdown sencillo.\n\nPREGUNTA: '+(q.tipo==='num'?subst(q.enunciado,q):q.enunciado)+'\nRESPUESTA CORRECTA: '+(q.tipo==='test'?q.opciones[q.correcta]:q.tipo==='vf'?(q.correcta?'Verdadero':'Falso'):q.tipo==='num'?fnum(q.res,q.decimales)+' '+q.unidad+'\n'+subst(q.resolucion,q,true):q.tipo==='huecos'?q.huecos.join(', '):q.tipo==='ordenar'?q.elementos.join(' → '):q.tipo==='relacionar'?q.pares.map(function(p){return p.join(' → ');}).join('; '):q.respuesta)+'\nRESPUESTA DEL ESTUDIANTE: '+ansText(q)+(n?'\n\nAPUNTES:\n<<<\n'+noteText(n,20000)+'\n>>>':''),o);
  });
  return p.then(function(t){var b=$('qxBox');if(b){b.innerHTML='<div class="card" style="background:var(--ctl)"><div class="md">'+md(t)+'</div><div class="row">'+ttsBtn('qx')+'</div></div>';b.setAttribute('data-t',t);mathIn(b);}});
 });
}
function qNext(){var Q=V.q;if(Q.i<Q.qs.length-1){Q.i++;rPracticar();mathIn($('t-practicar'));window.scrollTo(0,0);}else finishQuiz();}
function finishQuiz(){
 var Q=V.q,d=D(),sum=0,n=0;Q.qs.forEach(function(q){if(q.done){sum+=q.score;}n++;});
 var nota=n?Math.round(sum/n*100)/10:0;
 Q.res={nota:nota,t:Math.round((Date.now()-Q.t0)/60000)};
 d.hist.push({d:todayS(),sid:Q.sid,n:n,nota:nota,mode:Q.mode});if(d.hist.length>300)d.hist.shift();
 d.stats.quiz=(d.stats.quiz||0)+1;if(nota>=10)d.stats.tens=(d.stats.tens||0)+1;if(Q.mode==='sim')d.stats.sim=(d.stats.sim||0)+1;
 save();clearInterval(simIv);rPracticar();mathIn($('t-practicar'));window.scrollTo(0,0);
}
function resultHtml(){
 var Q=V.q,r=Q.res,h='',fails=Q.qs.filter(function(q){return!q.done||q.score<0.6;});
 var cl=r.nota>=8?'var(--mg)':r.nota>=5?'var(--my)':'var(--mr)';
 h+='<div class="card hoy" style="text-align:center"><h2>'+(Q.mode==='sim'?'Nota del simulacro':'Resultado')+'</h2><p class="big2" style="color:'+cl+'">'+fnum(r.nota,1)+'<span style="font-size:22px;color:var(--muted)"> / 10</span></p><p class="muted" style="margin-top:6px">'+Q.qs.filter(function(q){return q.done&&q.score>=0.8;}).length+' de '+Q.qs.length+' bien · '+r.t+' min</p><p style="margin-top:8px">'+(r.nota>=9?'¡Excelente! Lo dominas.':r.nota>=7?'Muy bien. Repasa los fallos y estará perfecto.':r.nota>=5?'Aprobado. Insiste en los conceptos en rojo y ámbar.':'Toca repasar. Empieza por los conceptos en rojo; la app te los volverá a preguntar.')+'</p></div>';
 var by={};Q.qs.forEach(function(q){var k=q.concepto;(by[k]=by[k]||[]).push(q.done?q.score:0);});
 h+='<div class="card"><h2>Por concepto</h2><div class="row" style="flex-wrap:wrap">'+Object.keys(by).map(function(k){var a=by[k].reduce(function(x,y){return x+y;},0)/by[k].length,lv=a<0.5?1:a<0.8?2:3;return'<span class="chip m'+lv+'">'+esc(k)+'</span>';}).join('')+'</div><div class="legend" style="margin-top:8px"><span><i style="background:var(--mr)"></i>Flojo</span><span><i style="background:var(--my)"></i>A medias</span><span><i style="background:var(--mg)"></i>Dominado</span></div></div>';
 h+='<div class="row">'+(fails.length?'<button class="main" data-a="qfails">Repetir los '+fails.length+' fallos</button>':'')+'<button data-a="qnew">Nueva práctica</button><button data-a="tab" data-v="repasar">Ver mi mapa de dominio</button></div>';
 h+='<div class="card"><h2>Corrección</h2>'+Q.qs.map(function(q,k){var ic=!q.done?'—':q.score>=0.8?'✔':q.score>=0.4?'≈':'✕';return'<details style="margin:6px 0;padding:10px 12px;background:var(--ctl);border:0"><summary><b>'+ic+'</b> '+(k+1)+'. '+esc((q.tipo==='num'?subst(q.enunciado,q):q.enunciado).replace(/_{3,}/g,'___').slice(0,110))+'</summary>'+qBody(q,'r'+k,true)+(q.done?fbHtml(q):'<p class="muted">Sin responder.</p>')+'</details>';}).join('')+'</div>';
 return h;
}
// ---------- simulacro ----------
var simIv=0;
function simTimer(){clearInterval(simIv);simIv=setInterval(function(){if(!V.q||V.q.mode!=='sim'||V.q.res){clearInterval(simIv);return;}var left=V.q.end-Date.now(),e=$('simT');if(e){var m=Math.max(0,Math.floor(left/60000)),s=Math.max(0,Math.floor(left/1000)%60);e.textContent=m+':'+('0'+s).slice(-2);e.style.color=left<60000?'var(--bad)':'';}if(left<=0){clearInterval(simIv);toast('Se acabó el tiempo. Entregando…');simDeliver();}},1000);}
function simHtml(){
 var Q=V.q,h='<div class="simbar"><span>⏱</span><b id="simT" style="font:700 20px var(--head);font-variant-numeric:tabular-nums">--:--</b><span class="muted" style="flex:1">'+Q.qs.length+' preguntas</span><button data-a="qquit">Abandonar</button><button class="main" data-a="simdone">Entregar</button></div>';
 Q.qs.forEach(function(q,k){h+='<div class="card qa"><div class="row"><b>'+(k+1)+'.</b><span class="tag">'+TQN[q.tipo]+'</span></div>'+qBody(q,k,false)+'</div>';});
 return h+'<div id="simSt"></div><div class="row"><button class="main" data-a="simdone" style="flex:1;min-height:52px">Entregar el examen</button></div>';
}
function simDeliver(){
 var Q=V.q;if(!Q||Q.res||Q.grading)return;Q.grading=true;clearInterval(simIv);
 Q.qs.forEach(function(q,k){readAns(k);});
 var open=[];
 Q.qs.forEach(function(q,k){if(!hasAns(q)){applyGrade(q,{s:0,v:'incorrecta',c:'Sin responder.'});return;}var g=autoGrade(q);if(g)applyGrade(q,g);else open.push({id:k,tipo:q.tipo,enunciado:q.enunciado,modelo:q.respuesta,criterios:q.criterios,respuesta:q.ans});});
 if(!open.length){Q.grading=false;finishQuiz();return;}
 window.scrollTo(0,document.body.scrollHeight);
 run('simSt','Corrigiendo '+open.length+' respuestas abiertas',function(o){return evalOpen(open,o).then(function(r){open.forEach(function(it){var e=r[it.id]||{nota:0,veredicto:'incorrecta',comentario:'No he podido corregirla.'};applyGrade(Q.qs[it.id],{s:clamp(+e.nota||0,0,10)/10,v:e.veredicto,e:e.tipo_error,c:e.comentario,f:e.falta});});});})
 .then(function(){Q.grading=false;if(Q.qs.every(function(q){return q.done;}))finishQuiz();else toast('No se pudieron corregir todas. Pulsa Entregar otra vez.');});
}
function retryQs(snaps){
 var Q=snaps.map(function(s){var q=JSON.parse(JSON.stringify(s));delete q.ans;delete q.done;delete q.score;q.hints=0;
  if(q.tipo==='test'||q.tipo==='vf'){}if(q.tipo==='ordenar')q.cur=shuffle(q.elementos.map(function(_,i){return i;}));if(q.tipo==='relacionar'){q.right=shuffle(q.pares.map(function(_,i){return i;}));q.rel=q.pares.map(function(){return-1;});}
  return q;});
 var hasNum=Q.some(function(q){return q.tipo==='num';});
 (hasNum?lib('math'):Promise.resolve()).then(function(){Q.forEach(function(q){if(q.tipo==='num'&&!numRoll(q)){q.tipo='corta';q.respuesta=q.resolucion;}});startQuiz(Q,'prac',0,Q[0].sid);}).catch(function(e){toast(e.message);});
}
// ---------- herramientas: calculadora y graficadora ----------
function toolsHtml(){
 var h='<details class="card lesson" id="toolCalc"><summary><span class="n">=</span><span class="tt">Calculadora científica</span></summary><div class="body"><div class="row"><input type="text" id="cIn" placeholder="Ej.: sqrt(2)*sin(30 deg) · derivative(&quot;x^3&quot;,&quot;x&quot;) · 5 km/h to m/s" style="flex:1" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="main" data-a="calc">=</button></div><div id="cOut"></div><p class="muted">Admite funciones (sqrt, sin, cos, log, exp…), grados con «deg», unidades («to» para convertir), fracciones con fraction(1,3), derivadas con derivative y simplificación con simplify.</p></div></details>';
 h+='<details class="card lesson" id="toolPlot"'+(V.plotOpen?' open':'')+'><summary><span class="n">ƒ</span><span class="tt">Graficadora de funciones</span></summary><div class="body"><div class="row"><input type="text" id="gF1" value="'+esc((V.plot||{}).f1||'x^2-2')+'" placeholder="f(x)" style="flex:1 1 140px" aria-label="Función 1"><input type="text" id="gF2" value="'+esc((V.plot||{}).f2||'')+'" placeholder="g(x) (opcional)" style="flex:1 1 140px" aria-label="Función 2"><input type="text" id="gF3" value="'+esc((V.plot||{}).f3||'')+'" placeholder="h(x) (opcional)" style="flex:1 1 140px" aria-label="Función 3"></div><div class="row"><label class="lbl" style="flex:0 1 110px"><span>x desde</span><input type="number" id="gX0" value="'+((V.plot||{}).x0!=null?V.plot.x0:-5)+'"></label><label class="lbl" style="flex:0 1 110px"><span>hasta</span><input type="number" id="gX1" value="'+((V.plot||{}).x1!=null?V.plot.x1:5)+'"></label><button class="main" data-a="plot" style="align-self:flex-end">Dibujar</button></div><div class="fig" id="gFig" style="min-height:300px"></div><p class="muted" id="gMsg">Escribe con x: x^2, sqrt(x), sin(x), exp(x), log(x), abs(x)…</p></div></details>';
 return h;
}
function calc(){
 var e=$('cIn'),out=$('cOut');if(!e.value.trim())return;
 lib('math').then(function(){var r;try{r=window.math.evaluate(e.value.replace(/,/g,'.').replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/·/g,'*').replace(/÷/g,'/'));r=window.math.format(r,{precision:12});}catch(err){r='Error: '+err.message;}
  (V.calc=V.calc||[]).unshift([e.value,String(r)]);V.calc=V.calc.slice(0,8);
  out.innerHTML=V.calc.map(function(x,i){return'<div style="padding:6px 0;border-top:'+(i?'1px solid var(--line)':'0')+'"><span class="muted">'+esc(x[0])+'</span><br><b style="font:700 '+(i?16:22)+'px var(--head);overflow-wrap:anywhere">= '+esc(x[1].replace(/(\d)\.(\d)/g,'$1,$2'))+'</b></div>';}).join('');
 }).catch(function(err){out.textContent=err.message;});
}
var plotRO=null;
function plotInit(){var f=$('gFig');if(!f)return;if(plotRO)plotRO.disconnect();plotRO=new ResizeObserver(function(){drawPlot();});plotRO.observe(f);}
function drawPlot(){
 var f=$('gFig');if(!f||!f.clientWidth)return;
 var P=V.plot||{f1:'x^2-2',f2:'',f3:'',x0:-5,x1:5};
 lib('math').then(function(){
  var W=f.clientWidth,H=f.clientHeight,fs=[P.f1,P.f2,P.f3].filter(function(x){return x&&x.trim();}),C=['var(--p5)','var(--p3)','var(--p2)'],pts=[],ys=[],msg='';
  var x0=+P.x0,x1=+P.x1;if(!(x1>x0)){x0=-5;x1=5;}
  fs.forEach(function(s,i){var c;try{c=window.math.compile(s.replace(/,/g,'.'));}catch(e){msg='No entiendo «'+s+'».';pts.push([]);return;}var L=[];for(var k=0;k<=400;k++){var x=x0+(x1-x0)*k/400,y;try{y=c.evaluate({x:x});y=typeof y==='number'?y:NaN;}catch(e){y=NaN;}L.push([x,y]);if(isFinite(y))ys.push(y);}pts.push(L);});
  ys.sort(function(a,b){return a-b;});var y0=ys.length?ys[Math.floor(ys.length*0.02)]:-5,y1=ys.length?ys[Math.ceil(ys.length*0.98)-1]:5;if(y1-y0<1e-6){y0-=1;y1+=1;}var pad=(y1-y0)*0.08;y0-=pad;y1+=pad;
  function X(x){return 36+(x-x0)/(x1-x0)*(W-46);}function Y(y){return 10+(y1-y)/(y1-y0)*(H-34);}
  function step(r){var e=Math.pow(10,Math.floor(Math.log10(r/6))),m=r/6/e;return(m>5?10:m>2?5:m>1?2:1)*e;}
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gráfica de funciones">',sx=step(x1-x0),sy=step(y1-y0),v;
  for(v=Math.ceil(x0/sx)*sx;v<=x1;v+=sx){s+='<line x1="'+X(v)+'" y1="10" x2="'+X(v)+'" y2="'+(H-24)+'" stroke="var(--line)" stroke-width=".6"/>';if(W>420||Math.round(v/sx)%2===0)s+='<text x="'+X(v)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="var(--muted)">'+fnum(+v.toFixed(6),4)+'</text>';}
  for(v=Math.ceil(y0/sy)*sy;v<=y1;v+=sy){s+='<line x1="36" y1="'+Y(v)+'" x2="'+(W-10)+'" y2="'+Y(v)+'" stroke="var(--line)" stroke-width=".6"/><text x="32" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="var(--muted)">'+fnum(+v.toFixed(6),4)+'</text>';}
  if(x0<0&&x1>0)s+='<line x1="'+X(0)+'" y1="10" x2="'+X(0)+'" y2="'+(H-24)+'" stroke="var(--fg)" stroke-width="1.2"/>';
  if(y0<0&&y1>0)s+='<line x1="36" y1="'+Y(0)+'" x2="'+(W-10)+'" y2="'+Y(0)+'" stroke="var(--fg)" stroke-width="1.2"/>';
  pts.forEach(function(L,i){var d='',pen=false;L.forEach(function(p){if(!isFinite(p[1])||p[1]<y0-(y1-y0)||p[1]>y1+(y1-y0)){pen=false;return;}d+=(pen?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);pen=true;});s+='<path d="'+d+'" fill="none" stroke="'+C[i]+'" stroke-width="2.6" stroke-linejoin="round"/>';});
  fs.forEach(function(fn,i){s+='<text x="'+(W-14)+'" y="'+(24+i*18)+'" text-anchor="end" font-size="13" font-weight="700" fill="'+C[i]+'">'+['f','g','h'][i]+'(x) = '+esc(fn)+'</text>';});
  f.innerHTML=s+'</svg>';var m=$('gMsg');if(m&&msg){m.textContent=msg;m.className='fb no';}
 }).catch(function(e){f.innerHTML='<p class="fb no">'+esc(e.message)+'</p>';});
}
