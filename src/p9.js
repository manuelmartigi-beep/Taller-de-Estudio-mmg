
// ================= 1.01.00: HACER FOTO DIRECTAMENTE =================
// Selector de fotos con cámara: varias páginas, miniaturas, ordenar y borrar. 'a' = Añadir apuntes, 'x' = Ejercicio.
var PICS={a:[],x:[]},PDOCS=[];
var DOC_ACCEPT='.pdf,.docx,.txt,.md,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
function pkClear(k){(PICS[k]||[]).forEach(function(p){try{URL.revokeObjectURL(p.u);}catch(e){}});PICS[k]=[];if(k==='a')PDOCS=[];}
var PK_BTN='display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;padding:0 16px;min-height:52px;border-radius:12px;font-weight:600;';
function picker(k){
 var many=PICS[k].length,h='<div class="row" style="margin-top:4px">';
 h+='<label style="'+PK_BTN+'background:var(--acc);color:var(--on-c);flex:1 1 180px">📷 '+(many?'Otra página':'Hacer foto')+'<input type="file" accept="image/*" capture="environment" hidden class="pkIn" data-pk="'+k+'" aria-label="Hacer una foto con la cámara"></label>';
 h+='<label style="'+PK_BTN+'background:var(--ctl);flex:1 1 180px">🖼 '+(k==='a'?'Galería o archivos':'Elegir de la galería')+'<input type="file" multiple accept="image/*'+(k==='a'?','+DOC_ACCEPT:'')+'" hidden class="pkIn" data-pk="'+k+'" aria-label="Elegir fotos'+(k==='a'?' o archivos':'')+'"></label>';
 return h+'</div><div id="pk_'+k+'">'+pkList(k)+'</div>';
}
function pkList(k){
 var L=PICS[k],h='';
 if(L.length){
  h+='<div style="display:flex;gap:10px;overflow-x:auto;padding:8px 2px 4px">'+L.map(function(p,i){return'<div style="flex:none;width:104px;text-align:center"><div style="position:relative"><img src="'+p.u+'" alt="Página '+(i+1)+'" style="width:104px;height:136px;object-fit:cover;border-radius:10px;border:1px solid var(--line);display:block;background:var(--ctl)"><span style="position:absolute;top:4px;left:4px;background:var(--ctl-on);color:var(--ctl-on-fg);border-radius:99px;min-width:24px;height:24px;font:700 13px/24px var(--head)">'+(i+1)+'</span></div><div style="display:flex;gap:2px;justify-content:center;margin-top:4px"><button data-a="pkmv" data-v="'+k+':'+i+':-1" aria-label="Mover la página '+(i+1)+' antes"'+(i?'':' disabled')+' style="min-width:34px;min-height:34px;padding:0">←</button><button class="danger" data-a="pkdel" data-v="'+k+':'+i+'" aria-label="Quitar la página '+(i+1)+'" style="min-width:34px;min-height:34px;padding:0">✕</button><button data-a="pkmv" data-v="'+k+':'+i+':1" aria-label="Mover la página '+(i+1)+' después"'+(i<L.length-1?'':' disabled')+' style="min-width:34px;min-height:34px;padding:0">→</button></div></div>';}).join('')+'</div>';
  h+='<p class="muted" style="margin:2px 0 0">'+L.length+(L.length===1?' foto':' fotos')+(L.length>1?' · la IA las leerá en este orden. Usa ← → para cambiarlo.':'. Si hay más páginas, pulsa «Otra página».')+'</p>';
 }
 if(k==='a'&&PDOCS.length)h+='<div style="margin-top:6px">'+PDOCS.map(function(f,i){return'<div class="row" style="flex-wrap:nowrap;margin:3px 0"><span style="flex:1;min-width:0;overflow-wrap:anywhere">📄 '+esc(f.name)+'</span><button class="danger" data-a="pkddel" data-v="'+i+'" aria-label="Quitar '+esc(f.name)+'" style="flex:none;min-width:40px;min-height:36px;padding:0">✕</button></div>';}).join('')+'</div>';
 return h;
}
function pkRefresh(k){
 var e=$('pk_'+k);if(e)e.innerHTML=pkList(k);
 var cam=document.querySelector('input.pkIn[data-pk="'+k+'"][capture]');if(cam&&cam.parentNode)cam.parentNode.firstChild.textContent='📷 '+(PICS[k].length?'Otra página':'Hacer foto');
}
function pkAdd(k,files){
 var n=0;files.forEach(function(f){
  if(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(f.name||'')){PICS[k].push({f:f,u:URL.createObjectURL(f)});n++;}
  else if(k==='a')PDOCS.push(f);
 });
 if(PICS[k].length>20){PICS[k].splice(20).forEach(function(p){URL.revokeObjectURL(p.u);});toast('Como mucho 20 fotos por apunte. Para más, crea otro apunte.');}
 pkRefresh(k);
 if(n){var e=$('pk_'+k);if(e){var sc=e.querySelector('div');if(sc)sc.scrollLeft=sc.scrollWidth;}}
}
document.addEventListener('change',function(ev){var t=ev.target;if(!t.classList||!t.classList.contains('pkIn'))return;var k=t.getAttribute('data-pk');pkAdd(k,[].slice.call(t.files||[]));t.value='';});
Object.assign(ACT,{
 pkdel:function(v){var p=v.split(':'),L=PICS[p[0]],it=L.splice(+p[1],1)[0];if(it)URL.revokeObjectURL(it.u);pkRefresh(p[0]);},
 pkmv:function(v){var p=v.split(':'),L=PICS[p[0]],a=+p[1],b=a+(+p[2]);if(b<0||b>=L.length)return;var t=L[a];L[a]=L[b];L[b]=t;pkRefresh(p[0]);},
 pkddel:function(v){PDOCS.splice(+v,1);pkRefresh('a');}
});
// limpiar al cancelar, guardar u «Otro ejercicio»
var _acan=ACT.acancel;ACT.acancel=function(){pkClear('a');_acan();};
var _xcl=ACT.xclear;ACT.xclear=function(){pkClear('x');_xcl();};
var _addnote=ACT.addnote;ACT.addnote=function(){if(!V.add)pkClear('a');_addnote();};
HELP.apuntes.s[0]='Pulsa «Añadir apuntes» y luego «📷 Hacer foto»: se abre la cámara. Haz una foto por página («Otra página» para seguir) y ordénalas o quita las que salgan mal. También puedes subir PDF, Word o texto, pegar el texto o dictarlo.';
