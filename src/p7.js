render();
if(!st.tour&&prof())setTimeout(function(){if(st.tab==='hoy')rHoy();},0);
}
</script>
<script>if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!window.claude){var swHad=!!navigator.serviceWorker.controller,swRl=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(swHad&&!swRl){swRl=true;location.reload();}});window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(rg){document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')rg.update().catch(function(){});});}).catch(function(){});});}</script>
</body>
</html>
