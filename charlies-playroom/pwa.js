/* iPhone / web install layer for Charlie's Playroom */
(function(){
  // 1. Unlock the shared voice element on the first tap so later clips can play without a new tap.
  var SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  var unlocked=false;
  function unlock(){
    if(unlocked)return;unlocked=true;
    try{
      var a=window.__getVoiceEl&&window.__getVoiceEl();
      if(a&&!a.src){a.src=SILENT;var p=a.play();if(p&&p.then)p.then(function(){if(a.src===SILENT)a.pause();}).catch(function(){});}
    }catch(e){}
    ['touchend','click','keydown'].forEach(function(t){document.removeEventListener(t,unlock,true);});
  }
  ['touchend','click','keydown'].forEach(function(t){document.addEventListener(t,unlock,true);});

  // 2. Offline: register the service worker (needs https or localhost).
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }

  // 3. On iPhone/iPad in Safari (not yet installed), show a one-line "add to home screen" hint.
  var ua=navigator.userAgent||'';
  var isIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=window.navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  var seen=false;try{seen=localStorage.getItem('playroom-ios-hint')==='1';}catch(e){}
  if(isIOS&&!standalone&&!seen){
    var d=document.createElement('div');d.className='ios-hint';
    d.innerHTML='Install: <b>Share</b> \u2191 then <b>Add to Home Screen</b><button aria-label="Close">×</button>';
    d.querySelector('button').onclick=function(e){e.stopPropagation();d.remove();try{localStorage.setItem('playroom-ios-hint','1');}catch(x){}};
    document.body.appendChild(d);
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-a="start"]'))d.remove();},true);
  }
})();
