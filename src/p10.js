
// ================= 1.03.00: PREGUNTA UN TEMA (sin IA) =================
// El estudiante escribe un tema y la app trae la explicación de una enciclopedia libre:
// Vikidia (escrita para chavales, se usa por defecto en 1º y 2º ESO) o Wikipedia (resto de cursos).
// No usa Claude ni ninguna IA: solo la API pública de MediaWiki (CORS con origin=*). Funciona en móvil y ordenador.
var PT_SRC={
 vik:{n:'Vikidia',h:'es.vikidia.org',d:'enciclopedia para jóvenes, más fácil'},
 wiki:{n:'Wikipedia',h:'es.wikipedia.org',d:'más completa y a fondo'}
};
var PT_WEB='https://manuelmartigi-beep.github.io/Taller-de-Estudio-mmg/';
// Dentro del enlace de Claude la página no puede conectarse a otras webs: se avisa y se ofrece la web.
function ptInClaude(){return!!window.claude;}
var PT_SKIP=/^(referencias|notas|enlaces externos|v[eé]ase tambi[eé]n|bibliograf[ií]a|fuentes|galer[ií]a|notas y referencias|lecturas? recomendadas?|otros proyectos|art[ií]culos relacionados|enlaces)$/i;
function ptDefSrc(){var p=prof();return p&&/^[12]º ESO$/.test(p.curso)?'vik':'wiki';}
function pt(){if(!V.pt)V.pt={q:'',src:ptDefSrc(),res:null,alts:[],full:false,msg:'',busy:false};return V.pt;}
function ptHist(){var d=D();if(!Array.isArray(d.ptH))d.ptH=[];return d.ptH;}
function ptApi(src,params){
 var u='https://'+PT_SRC[src].h+'/w/api.php?format=json&formatversion=2&origin=*&'+Object.keys(params).map(function(k){return k+'='+encodeURIComponent(params[k]);}).join('&');
 var ctrl=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ctrl)ctrl.abort();},15000);
 return fetch(u,ctrl?{signal:ctrl.signal}:{}).then(function(r){clearTimeout(tm);if(!r.ok)throw new Error('error '+r.status);return r.json();},function(e){clearTimeout(tm);throw e;});
}
// Quita «¿qué es…?», «explícame…» y artículos para buscar mejor.
function ptClean(q){
 var s=String(q||'').replace(/[¿?¡!.]/g,' ').replace(/\s+/g,' ').trim();
 s=s.replace(/^(por favor\s+)?(expl[ií]ca(me)?|h[aá]blame( de| sobre)?|dime|cu[eé]ntame( algo)?( de| sobre)?|busca|quiero saber( qu[eé] es| sobre)?|necesito saber|info(rmaci[oó]n)? (de|sobre))\s+/i,'');
 s=s.replace(/^(qu[eé]|qui[eé]n(es)?|c[oó]mo|cu[aá]l(es)?|d[oó]nde|cu[aá]ndo|por qu[eé])\s+(es|son|fue|fueron|era|eran|funciona|funcionan|se hace|se calcula|sirve|ocurri[oó]|pas[oó]|est[aá]|hay)?\s*/i,'');
 s=s.replace(/^(el|la|los|las|un|una|unos|unas|lo|del|de la|de los|de las|de|sobre)\s+/i,'');
 return s.trim()||String(q||'').trim();
}

// ---------- HTML de la enciclopedia → texto con Markdown y fórmulas LaTeX ----------
// No se pega el HTML ajeno en la app: se convierte a texto y se dibuja con el mismo md() de los apuntes.
var PT_MO={'−':'-','×':'\\times ','·':'\\cdot ','÷':'\\div ','±':'\\pm ','≤':'\\le ','≥':'\\ge ','≠':'\\ne ','∞':'\\infty ','→':'\\to ','⋅':'\\cdot ','∑':'\\sum ','∫':'\\int ','π':'\\pi ','α':'\\alpha ','β':'\\beta ','γ':'\\gamma ','θ':'\\theta ','λ':'\\lambda ','μ':'\\mu ','Δ':'\\Delta ','ω':'\\omega ','Ω':'\\Omega ','σ':'\\sigma ','φ':'\\varphi ','ρ':'\\rho ','°':'^{\\circ}','√':'\\sqrt{}','…':'\\dots ','⁡':'','⁢':'','⁣':''};
function ptTex(el){
 if(el.nodeType===3)return el.nodeValue.replace(/\s+/g,' ');
 if(el.nodeType!==1)return'';
 var t=el.localName,k=[].slice.call(el.childNodes).filter(function(c){return c.nodeType===1||(c.nodeType===3&&c.nodeValue.trim());}),A=function(i){return k[i]?ptTex(k[i]):'';};
 if(t==='annotation'||t==='annotation-xml')return'';
 if(t==='semantics'){var an=el.querySelector('annotation[encoding="application/x-tex"]');if(an)return an.textContent;return A(0);}
 if(t==='mi'||t==='mn'||t==='mtext'||t==='ms'){var s=el.textContent.trim();if(t==='mtext')return s?'\\text{'+s.replace(/[{}\\]/g,'')+'}':' ';return s.split('').map(function(c){return PT_MO[c]!==undefined?PT_MO[c]:c;}).join('');}
 if(t==='mo'){var o=el.textContent.trim();return PT_MO[o]!==undefined?PT_MO[o]:o==='{'||o==='}'?'\\'+o:o;}
 if(t==='mspace')return'\\,';
 if(t==='msup')return'{'+A(0)+'}^{'+A(1)+'}';
 if(t==='msub')return'{'+A(0)+'}_{'+A(1)+'}';
 if(t==='msubsup')return'{'+A(0)+'}_{'+A(1)+'}^{'+A(2)+'}';
 if(t==='mfrac')return'\\frac{'+A(0)+'}{'+A(1)+'}';
 if(t==='msqrt')return'\\sqrt{'+k.map(ptTex).join('')+'}';
 if(t==='mroot')return'\\sqrt['+A(1)+']{'+A(0)+'}';
 if(t==='mover'){var ov=A(1).trim();if(ov==='¯'||ov==='‾'||ov==='-')return'\\overline{'+A(0)+'}';if(ov==='→')return'\\vec{'+A(0)+'}';if(ov==='^'||ov==='ˆ')return'\\hat{'+A(0)+'}';return'\\overset{'+ov+'}{'+A(0)+'}';}
 if(t==='munder')return'\\underset{'+A(1)+'}{'+A(0)+'}';
 if(t==='munderover')return'{'+A(0)+'}_{'+A(1)+'}^{'+A(2)+'}';
 if(t==='mtable')return'\\begin{matrix}'+k.map(function(r){return[].slice.call(r.children).map(ptTex).join(' & ');}).join(' \\\\ ')+'\\end{matrix}';
 return k.map(ptTex).join('');
}
var PT_SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','+':'⁺','-':'⁻','−':'⁻','n':'ⁿ'},PT_SUB={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','+':'₊','-':'₋'};
function ptScript(s,map){var o='';for(var i=0;i<s.length;i++){if(map[s[i]]===undefined)return null;o+=map[s[i]];}return o;}
function ptInl(el){
 if(el.nodeType===3)return el.nodeValue.replace(/[\s\u200b]+/g,' ').replace(/[*`$#|]/g,function(c){return c==='$'?'＄':c==='|'?'¦':c==='#'?'＃':c==='*'?'∗':'´';});
 if(el.nodeType!==1)return'';
 var t=el.localName;
 if(t==='math'){var x=ptTex(el).replace(/\s+/g,' ').trim();return x?'$'+x+'$':'';}
 if(t==='style'||t==='script'||t==='img'||t==='figure'||t==='table'||t==='link'||t==='meta')return'';
 if(t==='sup'&&(el.classList.contains('reference')||/^\[\d+\]$/.test(el.textContent.trim())))return'';
 if(t==='br')return' ';
 var inner=[].slice.call(el.childNodes).map(ptInl).join('');
 if(t==='sup'||t==='sub'){var u=ptScript(inner.trim(),t==='sup'?PT_SUP:PT_SUB);return u!==null?u:(t==='sup'?'^':'_')+inner;}
 if(t==='b'||t==='strong'){var b=inner.trim();return b&&b.indexOf('$')<0?'**'+b+'**'+(/\s$/.test(inner)?' ':''):inner;}
 return inner;
}
function ptMd(html,maxLen){
 var doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html'),out=[],skip=false,len=0,cut=false;
 function push(s){if(cut)return;s=s.replace(/[ \t]+/g,' ').replace(/ ([,.;:)])/g,'$1').trim();if(!s)return;len+=s.length;out.push(s);if(maxLen&&len>maxLen)cut=true;}
 function walk(node){
  [].slice.call(node.children).forEach(function(el){
   if(cut)return;var t=el.localName;
   if(/^h[1-6]$/.test(t)){var title=el.textContent.replace(/\[editar\]/gi,'').trim();if(t==='h2')skip=PT_SKIP.test(title);if(!skip&&title)push((t==='h2'?'## ':'### ')+title);return;}
   if(skip)return;
   if(t==='p'){push(ptInl(el));return;}
   if(t==='ul'||t==='ol'){[].slice.call(el.children).forEach(function(li,i){var s=ptInl(li).trim();if(s)push((t==='ol'?(i+1)+'. ':'- ')+s);});return;}
   if(t==='dl'){[].slice.call(el.children).forEach(function(x){var s=ptInl(x).trim();if(s)push(x.localName==='dt'?'**'+s+'**':s);});return;}
   if(t==='blockquote'){var m=el.querySelector('math');if(m&&el.textContent.replace(/\(\d+\)/,'').trim().length<120){push('$$'+ptTex(m).replace(/\s+/g,' ').trim()+'$$');return;}walk(el);return;}
   if(t==='div'||t==='section'||t==='center'){walk(el);return;}
   if(t==='math'){push('$$'+ptTex(el).replace(/\s+/g,' ').trim()+'$$');return;}
  });
 }
 walk(doc.body.firstChild);
 // quita títulos que se han quedado sin contenido
 var r=[];out.forEach(function(s,i){var hm=/^(#{2,3}) /.exec(s);if(hm){var nx=out[i+1],nm=nx&&/^(#{2,3}) /.exec(nx);if(!nx||(nm&&nm[1].length<=hm[1].length))return;}r.push(s);});
 return{md:r.join('\n\n'),cut:cut};
}

// ---------- buscar y cargar ----------
function ptLoad(src,title,full){
 var P=pt(),tk=(P.tk=(P.tk||0)+1);
 return ptApi(src,Object.assign({action:'query',prop:'extracts|pageimages|info',inprop:'url',piprop:'thumbnail',pithumbsize:'480',redirects:'1',titles:title},full?{}:{exintro:'1'})).then(function(j){
  if(tk!==P.tk)return null;
  var p=j.query&&j.query.pages&&j.query.pages[0];
  if(!p||p.missing||!p.extract)throw{msg:'No encuentro ese artículo.'};
  var m=ptMd(p.extract,full?45000:0);
  if(!m.md)throw{msg:'Ese artículo no tiene texto que pueda mostrar.'};
  return{src:src,title:p.title,url:p.fullurl||('https://'+PT_SRC[src].h+'/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))),img:p.thumbnail&&p.thumbnail.source||'',md:m.md,cut:m.cut,full:!!full};
 });
}
function ptSearch(q,src,opts){
 var P=pt();opts=opts||{};q=String(q||'').trim();if(!q){P.msg='Escribe el tema que quieres buscar.';ptRefresh();return;}
 if(navigator.onLine===false){P.msg='Necesitas conexión a internet para buscar temas.';ptRefresh();return;}
 src=src||P.src;P.q=q;P.src=src;P.busy=true;P.msg='';P.note='';ptRefresh();
 var term=ptClean(q);
 function find(s){return ptApi(s,{action:'query',list:'search',srsearch:term,srlimit:'8',srnamespace:'0',srwhat:'text'}).then(function(j){return(j.query&&j.query.search||[]).map(function(x){return x.title;});});}
 find(src).then(function(L){
  if(L.length)return{s:src,L:L};
  var other=src==='vik'?'wiki':'vik';
  return find(other).then(function(L2){if(L2.length)P.note='En '+PT_SRC[src].n+' no hay nada sobre esto, así que te enseño lo que hay en '+PT_SRC[other].n+'.';return{s:other,L:L2};});
 }).then(function(r){
  if(!r.L.length)throw{msg:'No encuentro nada sobre «'+term+'». Prueba con otras palabras, más cortas o más generales (por ejemplo, «fotosíntesis» en vez de «cómo hacen las plantas para comer»).'};
  var pick=opts.title&&r.L.indexOf(opts.title)>=0?opts.title:r.L[0];
  return ptLoad(r.s,opts.title||pick,false).catch(function(e){if(opts.title&&pick!==opts.title)return ptLoad(r.s,pick,false);throw e;}).then(function(res){if(!res)return;P.src=r.s;P.res=res;P.alts=r.L.filter(function(t){return t!==res.title;}).slice(0,6);ptSeen(res);});
 }).catch(function(e){P.res=null;P.alts=[];P.msg=e&&e.msg||(ptInClaude()?'Dentro de Claude esta sección no puede conectarse con '+PT_SRC[src].n+'. Ábrela desde la web de la app (enlace de arriba).':'No he podido conectar con '+PT_SRC[src].n+'. Comprueba la conexión y vuelve a probar.');})
 .then(function(){P.busy=false;ptRefresh(true);});
}
function ptOpen(title,src){
 var P=pt();P.busy=true;P.msg='';P.note='';ptRefresh();
 ptLoad(src||P.src,title,false).then(function(res){if(!res)return;P.src=res.src;P.res=res;P.alts=P.alts.filter(function(t){return t!==res.title;});ptSeen(res);})
 .catch(function(e){P.msg=e&&e.msg||'No he podido abrir ese artículo. Vuelve a probar.';})
 .then(function(){P.busy=false;ptRefresh(true);});
}
function ptSeen(res){
 var H=ptHist(),k=res.src+'|'+res.title;
 for(var i=H.length-1;i>=0;i--)if(H[i].s+'|'+H[i].t===k)H.splice(i,1);
 H.unshift({t:res.title,s:res.src,d:todayS()});if(H.length>10)H.length=10;
 var d=D();d.stats.pt=(d.stats.pt||0)+1;addMins(1);save();
}
function ptRelated(title){
 var w=nz(title).split(' ').filter(function(x){return x.length>3;});if(!w.length)return[];
 return D().notes.filter(function(n){var h=nz(n.title+' '+(n.tema||''))+' '+(NB[n.id]?nz(NB[n.id].text).slice(0,40000):'');return w.every(function(x){return h.indexOf(x)>=0;});}).slice(0,4);
}

// ---------- pantalla ----------
function ptHtml(){
 var P=pt(),p=prof(),d=D(),h='';
 h+='<div class="row" style="margin-bottom:8px"><button data-a="ptclose" style="flex:none">← Volver a Hoy</button></div>';
 h+='<div class="card hoy"><h2 style="margin-top:0">🔎 Pregunta un tema</h2><p class="muted" style="margin:0 0 10px">Escribe o dicta lo que quieres entender y te traigo la explicación de una enciclopedia libre. No usa IA y funciona en el móvil y en el ordenador (con internet).</p>';
 if(ptInClaude())h+='<p class="fbk mid" style="margin:0 0 10px;display:block">Ahora tienes la app abierta dentro de Claude, y desde aquí no se puede conectar con Vikidia ni con Wikipedia. Para usar esta sección, abre la app desde su web: <a href="'+PT_WEB+'" target="_blank" rel="noopener noreferrer">'+PT_WEB.replace(/^https:\/\//,'')+' ↗</a> (en el móvil puedes instalarla desde ahí).</p>';
 h+='<input type="search" id="ptIn" aria-label="Tema que quieres buscar" enterkeyhint="search" maxlength="200" placeholder="Por ejemplo: fotosíntesis, Revolución francesa, teorema de Pitágoras…" value="'+esc(P.q)+'" autocomplete="off" style="width:100%">';
 h+='<div class="row" style="margin-top:8px">'+micBtn('ptIn')+'<span class="sp"></span><button class="main" data-a="ptgo"'+(P.busy?' disabled':'')+'>Buscar</button></div>';
 h+='<p style="margin:12px 0 6px"><b>Nivel de la explicación</b></p><div class="row">'+segB('ptsrc','vik','🧒 Más fácil (Vikidia)',P.src==='vik')+segB('ptsrc','wiki','🎓 Más a fondo (Wikipedia)',P.src==='wiki')+'</div>';
 h+='<p class="muted" style="margin:6px 0 0">'+(p?'Para '+esc(p.curso)+' empieza en '+PT_SRC[ptDefSrc()].n+'. ':'')+'Vikidia está escrita para chavales; Wikipedia es más completa.</p>';
 h+='<div id="ptSt" style="margin-top:8px">'+(P.busy?'<div class="busy"><span class="spin"></span><span>Buscando en '+PT_SRC[P.src].n+'…</span></div>':P.msg?'<p class="fb no" style="margin:0">'+esc(P.msg)+'</p>':'')+'</div></div>';
 if(P.res&&!P.busy)h+=ptResHtml(P.res);
 var H=ptHist();
 if(!P.res&&H.length)h+='<div class="card"><h2>Buscado hace poco</h2><div class="row">'+H.map(function(x){return'<button data-a="ptopen" data-v="'+esc(x.s+'|'+x.t)+'" style="flex:none">'+esc(x.t)+' <span class="muted" style="margin-left:4px">'+PT_SRC[x.s].n+'</span></button>';}).join('')+'</div></div>';
 if(!P.res&&!H.length)h+='<div class="card"><p class="muted" style="margin:0">Consejo: busca palabras clave, como en el índice de un libro. «Mitosis» funciona mejor que «cómo se dividen las células». Si la explicación te parece difícil, pulsa «Más fácil».</p></div>';
 return h;
}
function ptResHtml(r){
 var P=pt(),other=r.src==='vik'?'wiki':'vik',d=D(),h='<div class="card" id="ptRes">';
 if(P.note)h+='<p class="muted" style="margin:0 0 6px">'+esc(P.note)+'</p>';
 h+='<p class="big" style="margin:0 0 2px;overflow-wrap:anywhere">'+esc(r.title)+'</p><p class="muted" style="margin:0 0 10px">'+PT_SRC[r.src].n+' · '+PT_SRC[r.src].d+'</p>';
 if(r.img)h+='<img src="'+esc(r.img)+'" alt="" loading="lazy" referrerpolicy="no-referrer" style="float:right;max-width:min(40%,220px);max-height:220px;object-fit:contain;border-radius:10px;margin:0 0 8px 12px;background:#fff" onerror="this.remove()">';
 h+='<div class="md" id="ptText">'+md(r.md)+'</div><div style="clear:both"></div>';
 if(r.cut)h+='<p class="muted">El artículo sigue; lo tienes entero en '+PT_SRC[r.src].n+' (enlace de abajo).</p>';
 h+='<div class="row" style="margin-top:10px">'+(r.full?'':'<button class="main" data-a="ptfull">📖 Leer el artículo completo</button>')+'<button data-a="ptswap">'+(other==='vik'?'🧒 Explícamelo más fácil':'🎓 Más a fondo')+'</button>'+(CAP.tts?'<button data-a="ptspeak">🔊 Escuchar</button>':'')+'</div>';
 if(P.alts.length)h+='<p style="margin:12px 0 6px"><b>¿No era esto? Otros artículos:</b></p><div class="row">'+P.alts.map(function(t){return'<button data-a="ptopen" data-v="'+esc(r.src+'|'+t)+'" style="flex:none">'+esc(t)+'</button>';}).join('')+'</div>';
 var rel=ptRelated(r.title);
 if(rel.length)h+='<p style="margin:12px 0 6px"><b>En tus apuntes</b></p>'+rel.map(noteRow).join('');
 h+='<details style="margin-top:12px;padding:8px 12px"'+(P.saveOpen?' open':'')+'><summary><b>💾 Guardar como apunte</b></summary><p class="muted" style="margin:6px 0">Se guarda '+(r.full?'el artículo completo':'esta explicación')+' en Apuntes. Desde ahí puedes hacer fichas, resumen o preguntas como con cualquier apunte.</p><div class="row"><label class="lbl" style="flex:1 1 200px"><span>Asignatura</span><select id="ptSid">'+d.subj.map(function(s){return'<option value="'+esc(s.id)+'"'+(s.id===(P.sid||ptGuessSid(r.title))?' selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select></label><label class="lbl" style="flex:1 1 200px"><span>Tema (opcional)</span><input type="text" id="ptTema" maxlength="60" autocomplete="off"></label></div><div class="row" style="margin-top:6px"><span class="sp"></span><button class="main" data-a="ptsave"'+(d.subj.length?'':' disabled')+'>Guardar en Apuntes</button></div></details>';
 h+='<p class="muted" style="margin:12px 0 0">Texto de <a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+PT_SRC[r.src].n+' ↗</a>, con licencia CC BY-SA. Lo escriben voluntarios y puede tener errores: si algo no te cuadra, compáralo con tu libro o pregunta en clase.</p>';
 return h+'</div>';
}
// asignatura probable según los apuntes relacionados (si no, la primera)
function ptGuessSid(title){var r=ptRelated(title),d=D();if(r.length)return r[0].sid;return V.sf||(d.subj[0]&&d.subj[0].id)||'';}
function ptRefresh(scroll){
 if(st.tab!=='hoy'||!V.ptOn)return;
 var keepQ=$('ptIn')?$('ptIn').value:null;if(keepQ!==null&&!pt().busy)pt().q=keepQ;
 $('t-hoy').innerHTML=ptHtml();mathIn($('t-hoy'));refreshMics();
 if(scroll){var r=$('ptRes');if(r)r.scrollIntoView({behavior:'smooth',block:'start'});}
}
function ptSave(){
 var P=pt(),r=P.res,d=D();if(!r)return;
 var sid=$('ptSid')?$('ptSid').value:'',tema=$('ptTema')?$('ptTema').value.trim():'';
 if(!sid){toast('Primero crea una asignatura en Ajustes.');return;}
 var text='# '+r.title+'\n\n'+r.md+'\n\n> Fuente: '+PT_SRC[r.src].n+' ('+r.url+'), licencia CC BY-SA.';
 var n={id:uid(),sid:sid,tema:tema,title:r.title.slice(0,80),date:todayS(),kind:'apuntes',len:text.length};
 d.notes.push(n);
 nPut(n.id,{text:text,gen:{}}).then(function(){save();V.ptOn=false;openNote(n.id,'texto');toast('Guardado en Apuntes: '+n.title+'.');});
}

// ---------- integración con Hoy y Apuntes ----------
var _rHoyPt=rHoy;rHoy=function(){
 if(V.ptOn&&prof()&&!V.newProf){$('t-hoy').innerHTML=ptHtml();return;}
 _rHoyPt();var el=$('t-hoy');if(!prof()||V.newProf)return;
 var g=el.querySelector('.grid2');
 if(g)g.insertAdjacentHTML('beforebegin','<div class="card" style="padding:12px 14px"><p style="margin:0 0 8px"><b>🔎 Pregunta un tema</b> <span class="muted">· explicaciones de Vikidia y Wikipedia</span></p><div class="row" style="flex-wrap:nowrap"><input type="search" id="ptQuick" enterkeyhint="search" maxlength="200" placeholder="¿Qué quieres entender?" autocomplete="off" style="flex:1;min-width:0"><button class="main" data-a="ptquick" style="flex:none">Buscar</button></div></div>');
};
var _rApPt=rApuntes;rApuntes=function(){
 _rApPt();if(V.note)return;
 var b=$('t-apuntes').querySelector('[data-a="addnote"]');
 if(b&&b.parentNode)b.parentNode.insertAdjacentHTML('beforeend','<button data-a="ptnew" style="flex:none;min-height:52px">🔎 Pregunta un tema</button>');
};
function ptGo(q){V.ptOn=true;var P=pt();if(q!=null){P.q=q;}st.tab='hoy';render();window.scrollTo(0,0);if(q)ptSearch(q);else setTimeout(function(){var i=$('ptIn');if(i)i.focus();},50);}
Object.assign(ACT,{
 ptquick:function(){var i=$('ptQuick');ptGo(i?i.value.trim():'');},
 ptnew:function(){ptGo(null);},
 ptclose:function(){V.ptOn=false;go('hoy');},
 ptgo:function(){var i=$('ptIn');ptSearch(i?i.value:'');},
 ptsrc:function(v){var P=pt();P.src=v;if(P.res&&P.res.src!==v)ptSearch(P.res.title,v,{title:P.res.title});else ptRefresh();},
 ptswap:function(){var P=pt();if(!P.res)return;var o=P.res.src==='vik'?'wiki':'vik';ptSearch(P.res.title,o,{title:P.res.title});},
 ptopen:function(v){var i=v.indexOf('|');ptOpen(v.slice(i+1),v.slice(0,i));},
 ptfull:function(){var P=pt();if(!P.res)return;var r=P.res;P.busy=true;ptRefresh();ptLoad(r.src,r.title,true).then(function(res){if(res)P.res=res;}).catch(function(){toast('No he podido cargar el artículo completo.');}).then(function(){P.busy=false;ptRefresh();var e=$('ptText');if(e)e.scrollIntoView({block:'start'});});},
 ptspeak:function(){var P=pt();if(P.res)speak(P.res.title+'. '+P.res.md);},
 ptsave:ptSave
});
document.addEventListener('keydown',function(ev){
 if(ev.key!=='Enter'||ev.isComposing)return;var t=ev.target;
 if(t&&t.id==='ptIn'){ev.preventDefault();ACT.ptgo();}
 else if(t&&t.id==='ptQuick'){ev.preventDefault();ACT.ptquick();}
});
// al cambiar de pestaña con la barra inferior se cierra la búsqueda
var _goPt=go;go=function(tab){if(tab!=='hoy')V.ptOn=false;_goPt(tab);};
var _tabPt=ACT.tab;if(_tabPt)ACT.tab=function(v){if(v!=='hoy'||st.tab==='hoy')V.ptOn=false;_tabPt(v);};
ACH.push(['pt5','Curiosidad','Buscar 5 temas en «Pregunta un tema»',function(d){return(d.stats.pt||0)>=5;}]);
HELP.hoy.s.splice(2,0,'«🔎 Pregunta un tema» busca cualquier tema en Vikidia (más fácil) o en Wikipedia (más a fondo) y te lo explica, sin IA. Puedes leer el artículo completo, escucharlo o guardarlo como apunte.');
