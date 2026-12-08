/* iPhone / iPad web app layer (added by tools/build_pwa.py; not used in the Android app).
   The app itself unlocks audio on the first tap (see unlockAudio in app.js), so this file only adds offline support
   and the "Add to Home Screen" hint. */
(function(){
  // 1. Offline: register the service worker (needs https or localhost).
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }

  // 2. On iPhone/iPad in Safari (not yet installed), show a one-line "add to home screen" hint.
  var ua=navigator.userAgent||'';
  var isIOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=window.navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  var seen=false;try{seen=localStorage.getItem('playroom-ios-hint')==='1';}catch(e){}
  if(isIOS&&!standalone&&!seen){
    var d=document.createElement('div');d.className='ios-hint';
    d.innerHTML='Install: <b>Share</b> ↑ then <b>Add to Home Screen</b><button aria-label="Close">×</button>';
    d.querySelector('button').onclick=function(e){e.stopPropagation();d.remove();try{localStorage.setItem('playroom-ios-hint','1');}catch(x){}};
    document.body.appendChild(d);
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-a="start"]'))d.remove();},true);
  }
})();
