import {createLatestRequest} from './services-showcase.js';

export function journeyScrollState(top, height, stagePositions, viewportHeight) {
  const focus=viewportHeight*.58;
  const progress=Math.min(1,Math.max(0,(focus-top-27)/Math.max(1,height-27)));
  let active=0;
  stagePositions.forEach((position,index)=>{if(position<=focus)active=index;});
  return {progress,active};
}
export function journeyKeyIndex(index,key,count) {
  if(key==='Home')return 0;if(key==='End')return count-1;
  if(['ArrowDown','ArrowRight'].includes(key))return (index+1)%count;
  if(['ArrowUp','ArrowLeft'].includes(key))return (index+count-1)%count;
  return null;
}

export function initProcessJourney(root=document,runtime=window) {
  const section=root.querySelector('.process');
  if(!section)return ()=>{};
  const track=section.querySelector('.process-track');
  const rail=section.querySelector('.journey-rail');
  const fill=section.querySelector('.journey-progress-fill');
  const steps=[...section.querySelectorAll('.journey-step')];
  const buttons=steps.map(step=>step.querySelector('.journey-trigger'));
  const photos=steps.map(step=>step.querySelector('.journey-photo'));
  const descriptions=steps.map(step=>step.querySelector('.journey-description'));
  const desktop=runtime.matchMedia('(min-width: 901px)');
  const hover=runtime.matchMedia('(hover: hover)');
  const preference=runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const latest=createLatestRequest(), animations=new Set(), imageAnimations=new Map(), cleanups=[];
  let selected=0, hoverTimer, scrollFrame, tracking=!runtime.IntersectionObserver;
  const on=(target,event,fn,options)=>{target.addEventListener(event,fn,options);cleanups.push(()=>target.removeEventListener(event,fn,options));};
  function play(subject,frames,options,group) {
    if(preference.matches||!subject?.animate)return;
    const animation=subject.animate(frames,{duration:550,easing:'cubic-bezier(.22,1,.36,1)',fill:'none',...options});
    animations.add(animation);group?.push(animation);
    animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation));return animation;
  }
  function cancelPhoto(photo) {imageAnimations.get(photo)?.forEach(animation=>animation.cancel());imageAnimations.delete(photo);}
  function cancelAll() {animations.forEach(animation=>animation.cancel());animations.clear();imageAnimations.clear();}
  function warmImages() {photos.forEach(photo=>{photo.querySelector('img').loading='eager';});}
  function revealImage(photo,direction=1,delay=0) {
    if(preference.matches)return;
    const image=photo.querySelector('img'), ongoing=imageAnimations.has(photo);
    const clip=runtime.getComputedStyle(photo).clipPath, scale=runtime.getComputedStyle(image).transform;
    cancelPhoto(photo);const group=[];
    const hidden=desktop.matches?(direction>=0?'inset(0 0 0 100%)':'inset(0 100% 0 0)'):'inset(0 0 100% 0)';
    play(photo,[{clipPath:ongoing&&clip!=='none'?clip:hidden},{clipPath:'inset(0px)'}],{duration:800,delay,fill:'backwards'},group);
    play(image,[{transform:ongoing&&scale!=='none'?scale:'scale(1.06)'},{transform:'scale(1)'}],{duration:1050,delay,fill:'backwards'},group);
    imageAnimations.set(photo,group);
    Promise.allSettled(group.map(animation=>animation.finished)).then(()=>{if(imageAnimations.get(photo)===group)imageAnimations.delete(photo);});
  }
  function render() {
    steps.forEach((step,index)=>{
      const active=index===selected;step.classList.toggle('is-active',active);
      step.classList.toggle('is-complete',index<selected);
      buttons[index].setAttribute('aria-pressed',String(active));
      descriptions[index].setAttribute('aria-hidden',String(desktop.matches&&!active));
    });
    if(desktop.matches) {
      rail.setAttribute('aria-valuemin','1');rail.setAttribute('aria-valuemax',String(steps.length));rail.setAttribute('aria-valuenow',String(selected+1));
      fill.style.transform=`scaleX(${(selected+1)/steps.length})`;
    }
    rail.setAttribute('aria-valuetext',`Giai đoạn ${selected+1}: ${steps[selected].querySelector('.journey-title').textContent}`);
  }
  function select(index,{animate=true}={}) {
    if(index<0||index>=steps.length||index===selected)return;
    const previous=selected;selected=index;render();
    if(!desktop.matches||!animate||preference.matches)return;
    cancelPhoto(photos[previous]);
    const text=descriptions[index].querySelector('p');
    text.getAnimations?.().forEach(animation=>animation.cancel());
    play(text,[{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:500,delay:150,fill:'backwards'});
    const image=photos[index].querySelector('img');image.loading='eager';
    void latest.run(async()=>{if(image.decode)await image.decode().catch(()=>{});},()=>{
      if(desktop.matches&&selected===index&&image.naturalWidth)revealImage(photos[index],index-previous);
    });
  }
  function updateScroll() {
    scrollFrame=undefined;
    if(desktop.matches||!tracking)return;
    // Read geometry as one batch; writes below only affect compositor transforms.
    const rect=track.getBoundingClientRect();
    const positions=steps.map(step=>rect.top+step.offsetTop+26);
    const state=journeyScrollState(rect.top,rect.height,positions,runtime.innerHeight);
    select(state.active,{animate:false});
    fill.style.transform=`scaleY(${state.progress})`;
    rail.setAttribute('aria-valuemin','0');rail.setAttribute('aria-valuemax','100');rail.setAttribute('aria-valuenow',String(Math.round(state.progress*100)));
  }
  function scheduleScroll() {if(!desktop.matches&&tracking&&scrollFrame===undefined)scrollFrame=runtime.requestAnimationFrame(updateScroll);}
  buttons.forEach((button,index)=>{
    on(button,'click',()=>{runtime.clearTimeout(hoverTimer);select(index);});
    // A panel moving beneath a stationary cursor must not override keyboard selection.
    on(button,'pointermove',event=>{if(desktop.matches&&hover.matches&&event.pointerType==='mouse'&&(event.movementX||event.movementY)){runtime.clearTimeout(hoverTimer);hoverTimer=runtime.setTimeout(()=>select(index),90);}});
    on(button,'pointerleave',()=>runtime.clearTimeout(hoverTimer));
    on(button,'focus',()=>{runtime.clearTimeout(hoverTimer);if(desktop.matches)select(index);});
    on(button,'keydown',event=>{
      const next=journeyKeyIndex(index,event.key,steps.length);if(next===null)return;
      event.preventDefault();runtime.clearTimeout(hoverTimer);buttons[next].focus({preventScroll:desktop.matches});
      if(desktop.matches)select(next);
    });
  });
  on(runtime,'scroll',scheduleScroll,{passive:true});on(runtime,'resize',scheduleScroll,{passive:true});
  function syncMode() {
    latest.invalidate();cancelAll();runtime.clearTimeout(hoverTimer);runtime.cancelAnimationFrame(scrollFrame);scrollFrame=undefined;
    render();
    if(!desktop.matches){fill.style.transform='scaleY(0)';scheduleScroll();}
    const bounds=section.getBoundingClientRect();if(bounds.top<runtime.innerHeight+500&&bounds.bottom> -500)warmImages();
  }
  on(desktop,'change',syncMode);on(preference,'change',syncMode);
  const entrance=runtime.IntersectionObserver?new runtime.IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entrance.unobserve(entry.target);
    if(preference.matches)return;
    const target=entry.target,kind=target.dataset.processMotion,delay=Number(target.dataset.delay||0);
    if(kind==='image'){revealImage(target,1,delay);return;}
    const subject=kind==='mask'?target.firstElementChild:target;
    const frames=kind==='mask'?[{transform:'translateY(110%)'},{transform:'translateY(0)'}]
      :kind==='line'?[{transform:'scaleX(0)'},{transform:'scaleX(1)'}]
      :kind==='rail'?[{transform:desktop.matches?'scaleX(0)':'scaleY(0)'},{transform:desktop.matches?'scaleX(1)':'scaleY(1)'}]
      :[{opacity:.2,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}];
    play(subject,frames,{duration:kind==='mask'||kind==='rail'?800:550,delay,fill:'backwards'});
  }),{threshold:0}):null;
  section.querySelectorAll('[data-process-motion]').forEach(target=>entrance?.observe(target));
  const visibility=runtime.IntersectionObserver?new runtime.IntersectionObserver(entries=>{
    tracking=entries[0].isIntersecting;
    if(tracking)scheduleScroll();else {runtime.cancelAnimationFrame(scrollFrame);scrollFrame=undefined;}
  },{rootMargin:'200px'}):null;
  visibility?.observe(section);
  const prefetch=runtime.IntersectionObserver?new runtime.IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){warmImages();prefetch.disconnect();}},{rootMargin:'500px'}):null;
  if(prefetch)prefetch.observe(section);else warmImages();
  const resize=runtime.ResizeObserver?new runtime.ResizeObserver(scheduleScroll):null;resize?.observe(track);
  syncMode();section.classList.add('process-ready');
  return ()=>{latest.invalidate();cancelAll();runtime.clearTimeout(hoverTimer);runtime.cancelAnimationFrame(scrollFrame);entrance?.disconnect();visibility?.disconnect();prefetch?.disconnect();resize?.disconnect();cleanups.forEach(fn=>fn());};
}
