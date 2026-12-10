export function serviceSelection(current, requested, count, desktop, toggle = true) {
  if (!Number.isInteger(requested) || requested < 0 || requested >= count) return current;
  return !desktop && toggle && current === requested ? -1 : requested;
}
export function serviceKeyboardIndex(index, key, count) {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (['ArrowDown','ArrowRight'].includes(key)) return (index + 1) % count;
  if (['ArrowUp','ArrowLeft'].includes(key)) return (index + count - 1) % count;
  return null;
}
export function createLatestRequest() {
  let version = 0;
  return {
    async run(prepare, apply) {const token=++version; await prepare(); if (token === version) {apply();return true;}return false;},
    invalidate() {version++;}
  };
}

export function initServicesShowcase(root = document, runtime = window) {
  const section = root.querySelector('.services');
  if (!section) return {select() {},destroy() {}};
  const items = [...section.querySelectorAll('.service')];
  const buttons = items.map(item => item.querySelector('h3 button'));
  const panels = items.map(item => item.querySelector('.service-panel'));
  const photos = panels.map(panel => panel.querySelector('.photo'));
  const stage = section.querySelector('.service-stage');
  const title = section.querySelector('.service-stage-title');
  const counter = section.querySelector('.service-image-number b');
  const status = section.querySelector('.services-status');
  const desktop = runtime.matchMedia('(min-width: 901px)');
  const preference = runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const hover = runtime.matchMedia('(hover: hover)');
  const request = createLatestRequest();
  const cleanups = [], animations = new Set(), entranceAnimations = new Set(), mobileAnimations = new Map();
  let selected = 0, visual = 0, z = 1, hoverTimer, anchorFrame;
  const on = (target,event,fn,options) => {target.addEventListener(event,fn,options);cleanups.push(()=>target.removeEventListener(event,fn,options));};
  const frames = photos.map((photo,i) => {
    const frame = root.createElement('div');frame.className='service-frame';frame.setAttribute('aria-hidden','true');
    const image = photo.querySelector('img').cloneNode(true);
    image.sizes='(min-width: 901px) 55vw, 100vw';image.loading=i === 0?'eager':'lazy';
    frame.append(image);stage.append(frame);return frame;
  });
  function play(element,keyframes,options,group) {
    if (!element.animate || preference.matches) return;
    const animation=element.animate(keyframes,{easing:'cubic-bezier(.22,1,.36,1)',fill:'none',...options});
    animations.add(animation);group?.push(animation);
    animation.finished.then(()=>animations.delete(animation),()=>animations.delete(animation));
    return animation;
  }
  function cancelAll() {animations.forEach(animation=>animation.cancel());animations.clear();mobileAnimations.clear();}
  function warmImages() {
    const sources=desktop.matches?frames:photos;
    sources.forEach(source=>{source.querySelector('img').loading='eager';});
  }
  function stillFrame(index) {
    frames.forEach((frame,i)=>{frame.style.opacity=String(i === index ? 1 : 0);frame.style.clipPath='inset(0px)';frame.querySelector('img').style.transform='scale(1)';});
    title.textContent=items[index].querySelector('.service-title').textContent;
    counter.textContent=String(index+1).padStart(2,'0');
    stage.setAttribute('aria-label',photos[index].getAttribute('aria-label'));
    stage.setAttribute('aria-busy','false');visual=index;
  }
  async function showDesktop(index, immediate = false) {
    const image=frames[index].querySelector('img');image.loading='eager';stage.setAttribute('aria-busy','true');
    await request.run(async()=>{if (image.decode) await image.decode().catch(()=>{});},()=>{
      if (!desktop.matches) return;
      if (!image.naturalWidth) {stage.setAttribute('aria-busy','false');status.textContent='Không tải được ảnh công trình. Vui lòng chọn lại dịch vụ.';return;}
      if (immediate || preference.matches || visual === index) {cancelAll();stillFrame(index);return;}
      // Freeze the actual rendered state before cancelling interrupted timelines.
      const snapshots=frames.map(frame=>({opacity:runtime.getComputedStyle(frame).opacity,clip:runtime.getComputedStyle(frame).clipPath,transform:runtime.getComputedStyle(frame.querySelector('img')).transform}));
      cancelAll();
      frames.forEach((frame,i)=>{frame.style.opacity=snapshots[i].opacity;frame.style.clipPath=snapshots[i].clip;frame.querySelector('img').style.transform=snapshots[i].transform;});
      const direction=index > visual ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
      frames.forEach((frame,i)=>{
        const current=Number(snapshots[i].opacity);
        if (i === index) {
          frame.style.zIndex=String(++z);frame.style.opacity='1';frame.style.clipPath='inset(0px)';
          play(frame,[{clipPath:current>.05 && snapshots[i].clip!=='none'?snapshots[i].clip:direction},{clipPath:'inset(0px)'}],{duration:800});
          play(frame,[{opacity:Math.max(.18,current)},{opacity:1}],{duration:350});
          const img=frame.querySelector('img');img.style.transform='scale(1)';
          play(img,[{transform:current>.05 && snapshots[i].transform!=='none'?snapshots[i].transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:1100});
        } else {
          frame.style.opacity='0';
          if (current>.01) play(frame,[{opacity:current,offset:0},{opacity:current,offset:.8},{opacity:0,offset:1}],{duration:800});
        }
      });
      title.textContent=items[index].querySelector('.service-title').textContent;counter.textContent=String(index+1).padStart(2,'0');
      stage.setAttribute('aria-label',photos[index].getAttribute('aria-label'));stage.setAttribute('aria-busy','false');visual=index;
    });
  }
  function mobileImage(index, opening) {
    if (index<0 || preference.matches) return;
    const photo=photos[index], image=photo.querySelector('img'), group=[];
    const previous=mobileAnimations.get(photo);
    const computed=runtime.getComputedStyle(photo), imageComputed=runtime.getComputedStyle(image);
    const fromClip=previous?.length && computed.clipPath!=='none'?computed.clipPath:'inset(0px)';
    const fromScale=previous?.length && imageComputed.transform!=='none'?imageComputed.transform:opening?'scale(1.08)':'scale(1)';
    previous?.forEach(animation=>animation.cancel());image.loading='eager';
    play(photo,[{clipPath:opening && !previous?.length?'inset(0 0 100% 0)':fromClip,opacity:opening ? .35 : 1},{clipPath:opening?'inset(0px)':'inset(0 0 18% 0)',opacity:opening?1:.3}],{duration:opening?800:520},group);
    play(image,[{transform:fromScale},{transform:opening?'scale(1)':'scale(1.025)'}],{duration:opening?1100:550},group);
    mobileAnimations.set(photo,group);
    Promise.allSettled(group.map(animation=>animation.finished)).then(()=>{if(mobileAnimations.get(photo)===group)mobileAnimations.delete(photo);});
  }
  function stopAnchor() {runtime.cancelAnimationFrame(anchorFrame);anchorFrame=undefined;}
  function protectVisibleHeader(index, previous) {
    stopAnchor();
    if (preference.matches || previous<0 || index<=previous || desktop.matches) return;
    const button=buttons[index], initial=button.getBoundingClientRect();
    if (initial.top<24 || initial.bottom>runtime.innerHeight-12) return;
    const start=runtime.performance.now();
    const track=()=>{
      const rect=button.getBoundingClientRect();
      // Correct only if the selected header is being pushed out of view.
      // Never scroll while its content remains fully visible or during a gesture.
      if (rect.top<24) runtime.scrollBy({top:rect.top-24,behavior:'instant'});
      if (runtime.performance.now()-start<680) anchorFrame=runtime.requestAnimationFrame(track);
    };
    anchorFrame=runtime.requestAnimationFrame(track);
  }
  function render() {
    items.forEach((item,i)=>{
      const active=i===selected;item.classList.toggle('open',active);
      if (desktop.matches) {
        buttons[i].removeAttribute('aria-expanded');buttons[i].setAttribute('aria-pressed',String(active));buttons[i].setAttribute('aria-controls','service-stage');
        panels[i].hidden=true;panels[i].inert=true;panels[i].setAttribute('aria-hidden','true');
      } else {
        buttons[i].removeAttribute('aria-pressed');buttons[i].setAttribute('aria-expanded',String(active));buttons[i].setAttribute('aria-controls',panels[i].id);
        panels[i].hidden=false;panels[i].inert=!active;panels[i].setAttribute('aria-hidden',String(!active));
      }
    });
  }
  function select(index,{toggle=true,announce=false}={}) {
    const next=serviceSelection(selected,index,items.length,desktop.matches,toggle);
    if (next===selected) return;
    const previous=selected;
    if (!desktop.matches && next>=0) protectVisibleHeader(next,previous);
    selected=next;render();
    if (desktop.matches) void showDesktop(selected);
    else {request.invalidate();mobileImage(previous,false);mobileImage(selected,true);}
    if (announce && selected>=0) status.textContent=items[selected].querySelector('.service-title').textContent;
  }
  buttons.forEach((button,i)=>{
    on(button,'click',()=>{runtime.clearTimeout(hoverTimer);select(i,{announce:true});});
    on(button,'pointerenter',event=>{if(desktop.matches && hover.matches && event.pointerType==='mouse'){runtime.clearTimeout(hoverTimer);hoverTimer=runtime.setTimeout(()=>select(i,{toggle:false}),90);}});
    on(button,'pointerleave',()=>runtime.clearTimeout(hoverTimer));
    on(button,'focus',()=>{if(desktop.matches)select(i,{toggle:false});});
    on(button,'keydown',event=>{const next=serviceKeyboardIndex(i,event.key,items.length);if(next!==null){event.preventDefault();buttons[next].focus({preventScroll:desktop.matches});if(desktop.matches)select(next,{toggle:false,announce:true});}});
  });
  on(runtime,'wheel',stopAnchor,{passive:true});on(runtime,'touchstart',stopAnchor,{passive:true});on(runtime,'pointerdown',stopAnchor,{passive:true});
  function syncMode() {request.invalidate();cancelAll();stopAnchor();runtime.clearTimeout(hoverTimer);if(preference.matches){entranceAnimations.forEach(animation=>animation.cancel());entranceAnimations.clear();}if(desktop.matches && selected<0)selected=0;render();const bounds=section.getBoundingClientRect();if(bounds.top<runtime.innerHeight+500 && bounds.bottom> -500)warmImages();if(desktop.matches)void showDesktop(selected,true);}
  on(desktop,'change',syncMode);on(preference,'change',syncMode);
  const entrance=runtime.IntersectionObserver ? new runtime.IntersectionObserver(entries=>entries.forEach(entry=>{
    if (!entry.isIntersecting) return;
    entrance.unobserve(entry.target);
    if (preference.matches) return;
    const target=entry.target, kind=target.dataset.servicesMotion;
    const subject=kind==='mask'?target.firstElementChild:target;
    const frames=kind==='mask'?[{transform:'translateY(110%)'},{transform:'translateY(0)'}]:kind==='line'?[{transform:'scaleX(0)'},{transform:'scaleX(1)'}]:[{opacity:.2,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}];
    // Entrance animations are kept separate from switch animations.
    if(subject.animate){const animation=subject.animate(frames,{duration:kind==='mask'?850:650,delay:Number(target.dataset.delay||0),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});entranceAnimations.add(animation);animation.finished.then(()=>entranceAnimations.delete(animation),()=>entranceAnimations.delete(animation));}
  }),{threshold:0}) : null;
  section.querySelectorAll('[data-services-motion]').forEach(target=>entrance?.observe(target));
  const prefetch=runtime.IntersectionObserver ? new runtime.IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){warmImages();prefetch.disconnect();}},{rootMargin:'500px'}) : null;
  if(prefetch)prefetch.observe(section);else warmImages();
  section.classList.add('services-ready');syncMode();
  return {select,destroy(){request.invalidate();cancelAll();stopAnchor();entranceAnimations.forEach(animation=>animation.cancel());runtime.clearTimeout(hoverTimer);entrance?.disconnect();prefetch?.disconnect();cleanups.forEach(fn=>fn());}};
}
