
// ================= APP INSTALADA (fuera de Claude) =================
// Voz del navegador cuando no hay Claude: dictado (SpeechRecognition) y lectura (speechSynthesis).
(function(){
 if(window.claude)return;
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(SR&&!CAP.dict){
  var fin=[],stt=[],rec=null;
  function emit(s){stt.forEach(function(f){try{f({state:s});}catch(e){}});}
  CAP.dict={
   onFinal:function(f){fin.push(f);},onState:function(f){stt.push(f);},
   start:function(){return new Promise(function(ok,ko){
    try{rec=new SR();}catch(e){ko({code:'unavailable'});return;}
    rec.lang='es-ES';rec.continuous=true;rec.interimResults=false;
    rec.onstart=function(){emit('listening');ok();};
    rec.onresult=function(e){for(var i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){var t=e.results[i][0].transcript.trim();if(t)fin.forEach(function(f){f({text:t});});}};
    rec.onerror=function(e){if(e.error==='not-allowed'||e.error==='service-not-allowed')ko({code:'not_granted'});};
    rec.onend=function(){rec=null;emit('idle');};
    try{rec.start();}catch(e){ko({code:'unavailable'});}
   });},
   stop:function(){if(rec)try{rec.stop();}catch(e){}return Promise.resolve();}
  };
  dictInit();
 }
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance&&!CAP.tts){
  var ts=[];function temit(s){ts.forEach(function(f){try{f({state:s});}catch(e){}});}
  function voice(){var v=speechSynthesis.getVoices().filter(function(x){return/^es(-|_|$)/i.test(x.lang);});return v.filter(function(x){return/ES/.test(x.lang);})[0]||v[0]||null;}
  CAP.tts={
   onState:function(f){ts.push(f);},
   speak:function(lines){return new Promise(function(ok){
    speechSynthesis.cancel();var L=lines.slice(),stop=false;
    function next(){var l=L.shift();if(!l||stop){temit('idle');ok();return;}var u=new SpeechSynthesisUtterance(l.text);u.lang='es-ES';var v=voice();if(v)u.voice=v;u.rate=1;u.onend=next;u.onerror=function(){stop=true;temit('idle');ok();};speechSynthesis.speak(u);}
    temit('speaking');next();
   });},
   stop:function(){speechSynthesis.cancel();temit('idle');return Promise.resolve();}
  };
  CAP.tts.onState(function(e){ttsOn=e.state==='speaking';refreshTts();});
 }
 setTimeout(function(){refreshMics();refreshTts();},0);
})();
// Instalar la app (Android, ordenador) o explicar cómo (iPhone).
var INST=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();INST=e;if(st.tab==='hoy'&&prof())rHoy();});
window.addEventListener('appinstalled',function(){INST=null;toast('App instalada. Ya la tienes en tu pantalla de inicio.');});
function standalone(){return(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}
function instHtml(){
 if(window.claude||standalone())return'';
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 var h='<p style="margin:8px 0 6px"><b>Instalar la app</b></p>';
 if(INST)return h+'<div class="row"><button class="main" data-a="install">📲 Instalar Taller de Estudio</button></div><p class="muted">Se abre como una app normal, desde el icono, a pantalla completa.</p>';
 if(ios)return h+'<p class="muted" style="margin:0">En iPhone o iPad, con Safari: pulsa el botón Compartir (el cuadrado con la flecha) y elige «Añadir a pantalla de inicio».</p>';
 return h+'<p class="muted" style="margin:0">En Chrome o Edge: menú ⋮ → «Instalar aplicación» o «Añadir a pantalla de inicio».</p>';
}
var _aj=ajustesHtml;ajustesHtml=function(){var h=_aj(),i=instHtml();if(!window.claude&&!st.key)h=h.replace('<details style="padding:8px 12px"><summary class="muted">Usar la app fuera de Claude','<details style="padding:8px 12px" open><summary class="muted">Usar la app fuera de Claude');return i?h.replace('<p style="margin:8px 0 6px"><b>Recorrido de bienvenida</b></p>',i+'<p style="margin:8px 0 6px"><b>Recorrido de bienvenida</b></p>'):h;};
ACT.install=function(){if(!INST)return;INST.prompt();INST.userChoice.then(function(){INST=null;if(st.tab==='hoy')rHoy();}).catch(function(){});};
