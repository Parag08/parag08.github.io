(() => {
  const loader=document.querySelector('[data-journey-loader]');
  if(!loader) return;
  const root=document.documentElement;
  const scene=document.querySelector('.descent');
  const percent=loader.querySelector('.loader-pct');
  const greeting=loader.querySelector('[data-loader-greeting]');
  const greetings=[['नमस्ते','hi'],['你好','zh-SG'],['Hello','en']];
  const label=loader.querySelector('[data-loader-status]');
  const skip=loader.querySelector('[data-loader-continue]');
  const module=document.querySelector('script[data-journey-module]');
  const main=document.querySelector('main');
  const regions=[...document.querySelectorAll('body > .skip-link, body > header, body > .mobile-menu, main, footer')];
  const previousInert=regions.map(region=>region.inert);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // First visit of the session: the loader plays a short dawn, so it is held just
  // long enough for all three greetings. Repeat visits release as soon as possible.
  const dawn='dawn' in loader.dataset;
  const started=Date.now(),minHold=dawn?1100:0,greetingStep=dawn?350:900;
  let finished=false,value=0,greetingIndex=0,greetingTimer=null,holdTimer=null,wantRelease=false,shownAt=started;
  regions.forEach(region=> { region.inert=true; });
  main?.setAttribute('aria-busy','true');

  function cycleGreeting() {
    if(finished||!greeting) return;
    if(dawn&&greetingIndex===greetings.length-1) return;
    greetingIndex=(greetingIndex+1)%greetings.length;
    const [text,language]=greetings[greetingIndex];
    greeting.textContent=text;
    greeting.lang=language;
    if(!reduced) greeting.animate?.([{opacity:0,transform:'translateY(.16em)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
    shownAt=Date.now();
    if(dawn&&wantRelease&&greetingIndex===greetings.length-1) release();
    else greetingTimer=window.setTimeout(cycleGreeting,greetingStep);
  }
  function progress() {
    if(finished) return;
    value=Math.max(value,Math.min(99,Number(scene?.dataset.loadProgress)||0));
    if(percent) percent.textContent=`${Math.round(value)}%`;
    if(label&&scene?.dataset.loadLabel) label.textContent=scene.dataset.loadLabel;
  }
  function preventScroll(event) { event.preventDefault(); }
  // The greeting travels to the hero's own greeting line instead of fading in place.
  function flyGreeting() {
    const destination=document.querySelector('.about-greeting');
    if(reduced||!greeting?.getBoundingClientRect||!destination?.getBoundingClientRect||window.scrollY>8) return;
    const from=greeting.getBoundingClientRect(),to=destination.getBoundingClientRect();
    if(!from.width||!to.width) return;
    const flight=greeting.cloneNode(true);
    const scale=parseFloat(getComputedStyle(destination).fontSize)/parseFloat(getComputedStyle(greeting).fontSize);
    flight.className='loader-flight';
    flight.style.cssText=`left:${from.left}px;top:${from.top}px;font-size:${getComputedStyle(greeting).fontSize};line-height:${from.height}px`;
    document.body.append(flight);
    greeting.style.visibility='hidden';
    const dy=to.top+to.height/2-(from.top+from.height/2);
    flight.animate([
      {transform:'none',opacity:1,color:'#fff'},
      {opacity:1,offset:.8},
      {transform:`translate(${to.left-from.left}px,${dy}px) scale(${scale})`,opacity:0,color:'#1d1d1f'}
    ],{duration:640,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished.then(()=>flight.remove(),()=>flight.remove());
  }
  function release() {
    if(!dawn||finished) return finish();
    // A busy main thread can delay the greetings; the last one is always shown before the reveal.
    wantRelease=true;
    if(greetingIndex<greetings.length-1) return;
    const now=Date.now(),wait=Math.max(minHold-(now-started),greetingStep-(now-shownAt));
    window.clearTimeout(holdTimer);
    if(wait>0) holdTimer=window.setTimeout(finish,wait);
    else finish();
  }
  function finish() {
    if(finished) return;
    finished=true;
    window.clearTimeout(slowTimer);
    window.clearTimeout(holdTimer);
    try { sessionStorage.setItem('pr-journey-seen','1'); } catch { /* storage unavailable */ }
    window.clearTimeout(greetingTimer);
    document.removeEventListener('journey:progress',progress);
    document.removeEventListener('journey:ready',release);
    document.removeEventListener('journey:error',finish);
    module?.removeEventListener('error',moduleFailed);
    loader.removeEventListener('wheel',preventScroll);
    loader.removeEventListener('touchmove',preventScroll);
    regions.forEach((region,i)=> { region.inert=previousInert[i]; });
    main?.setAttribute('aria-busy','false');
    const usedSkip=document.activeElement===skip;
    if(percent) percent.textContent=scene?.dataset.sceneState==='ready'?'100%':'—';
    if(label) label.textContent=scene?.dataset.sceneState==='ready'?'Ready to explore':'The journey is ready to read';
    try { flyGreeting(); } catch { /* the plain fade still runs */ }
    root.classList.add('is-ready');
    loader.classList.add('done');
    if(typeof CustomEvent==='function') document.dispatchEvent?.(new CustomEvent('journey:revealed'));
    if(usedSkip) main?.focus({preventScroll:true});
    if(reduced) loader.remove();
    else window.setTimeout(()=>loader.remove(),dawn?800:400);
  }
  function moduleFailed() {
    if(scene) {
      scene.dataset.sceneState='error';
      const status=scene.querySelector('[data-descent-state]');
      if(status) status.textContent='Mountain view unavailable';
      scene.querySelectorAll('button').forEach(button=> { button.hidden=true; });
    }
    finish();
  }
  // Never hold the page back for the 3D scene: the copy shows after a short greeting
  // and the mountain keeps loading behind it.
  const slowTimer=window.setTimeout(release,1500);
  skip?.addEventListener('click',finish,{once:true});
  loader.addEventListener('wheel',preventScroll,{passive:false});
  loader.addEventListener('touchmove',preventScroll,{passive:false});
  document.addEventListener('journey:progress',progress);
  document.addEventListener('journey:ready',release);
  document.addEventListener('journey:error',finish);
  module?.addEventListener('error',moduleFailed,{once:true});
  if(greeting) {
    greeting.textContent=greetings[0][0];
    greeting.lang=greetings[0][1];
    greetingTimer=window.setTimeout(cycleGreeting,greetingStep);
  }
  progress();
  // A cached scene may finish before this deferred controller executes.
  if(scene?.dataset.sceneState==='error') finish();
  else if(scene?.dataset.sceneState==='ready') release();
})();
