export function testimonialDuration(text) {
  const words=text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(10000,Math.max(8000,6500+words*80));
}
export function testimonialIndex(index,count) {return ((index%count)+count)%count;}
export function testimonialSwipe(dx,dy) {return Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.4?(dx<0?1:-1):0;}

// Same cubic-bezier(.22,1,.36,1) as the site's CSS, without another GSAP plugin.
export function architecturalEase(value) {
  if(value<=0)return 0;if(value>=1)return 1;
  let low=0,high=1,t=.5;
  for(let i=0;i<16;i++) {
    t=(low+high)/2;
    const x=3*(1-t)*(1-t)*t*.22+3*(1-t)*t*t*.36+t*t*t;
    if(x<value)low=t;else high=t;
  }
  return 1-(1-t)**3;
}

// One owned timeline: no interval or competing timer. Manual navigation can
// reveal a new quote while paused, then stops exactly at its reading label.
export function createCinemaPlayback(onState=()=>{}) {
  const reasons=new Set(['offscreen']);
  let timeline,reading=false,manual=false,destroyed=false;
  function sync() {
    const hard=['offscreen','hidden-tab','gesture','reduced-motion'].some(reason=>reasons.has(reason));
    const running=!destroyed&&!hard&&(reasons.size===0||(manual&&!reading));
    if(timeline){if(running)timeline.play();else timeline.pause();}
    onState(running);
  }
  return {
    attach(next,{manualTransition=false}={}) {timeline?.kill();timeline=next;reading=false;manual=manualTransition;sync();},
    reachedReading() {reading=true;manual=false;sync();},
    setPaused(reason,paused) {
      if(paused){reasons.add(reason);if(reason==='user'||reason==='keyboard-focus')manual=false;}
      else reasons.delete(reason);
      sync();
    },
    stop() {timeline?.kill();timeline=undefined;},
    destroy() {destroyed=true;timeline?.kill();timeline=undefined;sync();}
  };
}

export function initTestimonialsCinema(root=document,runtime=window,gsap=runtime.gsap) {
  const section=root.querySelector('.testimonials');
  if(!section||!gsap)return ()=>{};
  const sources=[...section.querySelectorAll('.reviews>.review')].filter(card=>card.querySelector('blockquote')&&!card.hasAttribute('data-carousel-clone'));
  if(!sources.length)return ()=>{};
  const preference=runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const heading=section.querySelector('.testimonials-heading');
  const sourceViewport=section.querySelector('.reviews');
  const host=root.createElement('div');host.className='testimonials-cinema';
  host.innerHTML=`<div class="cinema-stage" tabindex="0" role="region" aria-roledescription="trình chiếu đánh giá" aria-label="Đánh giá khách hàng" aria-describedby="cinema-hint" aria-live="off"></div>
    <div class="cinema-controls"><button class="cinema-next" type="button" aria-controls="cinema-stage"><span class="cinema-counter-window" aria-hidden="true"><span class="cinema-counter-current">01</span><span class="cinema-counter-incoming">01</span></span><span class="cinema-total" aria-hidden="true">/ ${String(sources.length).padStart(2,'0')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button><div class="cinema-progress" aria-hidden="true"><span class="cinema-progress-fill"></span></div><button class="cinema-playback" type="button" aria-pressed="false" aria-controls="cinema-stage"><svg class="pause-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><svg class="play-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg></button></div>
    <p class="cinema-hint" id="cinema-hint">Vuốt hoặc dùng mũi tên để xem</p><span class="cinema-status" role="status" aria-live="polite" aria-atomic="true"></span>`;
  const stage=host.querySelector('.cinema-stage');stage.id='cinema-stage';
  const slides=sources.map((source,index)=>{
    const slide=root.createElement('article');slide.className='cinema-slide';
    slide.setAttribute('role','group');slide.setAttribute('aria-roledescription','đánh giá');slide.setAttribute('aria-label',`${index+1} / ${sources.length}`);
    slide.innerHTML=`<span class="cinema-mark" aria-hidden="true">“</span><span class="cinema-watermark" aria-hidden="true">${String(index+1).padStart(2,'0')}</span><blockquote class="cinema-quote"></blockquote><div class="cinema-author"><div class="cinema-portrait" aria-hidden="true"></div><div><div class="cinema-author-name"></div><p class="cinema-author-detail"></p></div></div>`;
    slide.querySelector('.cinema-quote').textContent=source.querySelector('blockquote').textContent.trim().replace(/^[“"«]|[”"»]$/g,'');
    slide.querySelector('.cinema-author-name').textContent=source.querySelector('.review-author').textContent;
    slide.querySelector('.cinema-author-detail').textContent=source.querySelector(':scope>p').textContent;
    const portrait=source.querySelector('.review-avatar img')?.cloneNode(true);
    if(portrait){portrait.sizes='40px';slide.querySelector('.cinema-portrait').append(portrait);}
    stage.append(slide);return slide;
  });
  heading.after(host);section.classList.add('cinema-mobile-ready');
  sourceViewport.inert=true;
  const quotes=slides.map(slide=>slide.querySelector('.cinema-quote'));
  const authors=slides.map(slide=>slide.querySelector('.cinema-author'));
  const progress=host.querySelector('.cinema-progress-fill');
  const currentNumber=host.querySelector('.cinema-counter-current');
  const incomingNumber=host.querySelector('.cinema-counter-incoming');
  const toggle=host.querySelector('.cinema-playback');
  const next=host.querySelector('.cinema-next');
  const status=host.querySelector('.cinema-status');
  const cleanups=[];let index=0,userPaused=false,pointer,intro,introPlayed=false,closed=false;
  const context=gsap.context(()=>{},section);
  const playback=createCinemaPlayback(running=>{host.dataset.playback=running?'playing':'paused';});
  const on=(subject,event,callback,options)=>{subject.addEventListener(event,callback,options);cleanups.push(()=>subject.removeEventListener(event,callback,options));};
  const number=value=>String(value+1).padStart(2,'0');

  function updateState() {
    slides.forEach((slide,i)=>{slide.classList.toggle('is-current',i===index);slide.inert=i!==index;slide.setAttribute('aria-hidden',String(i!==index));});
    next.setAttribute('aria-label',`Xem đánh giá tiếp theo, hiện tại ${index+1} trên ${slides.length}`);
    toggle.setAttribute('aria-pressed',String(userPaused||preference.matches));
    toggle.setAttribute('aria-label',preference.matches?'Tự chuyển đã tắt theo cài đặt giảm chuyển động':userPaused?'Tiếp tục tự chuyển đánh giá':'Tạm dừng tự chuyển đánh giá');
    toggle.classList.toggle('is-paused',userPaused||preference.matches);toggle.disabled=preference.matches;
  }
  function show(nextIndex,{manual=false,reveal=true,first=false}={}) {
    if(closed)return;
    const old=index;index=testimonialIndex(nextIndex,slides.length);
    playback.stop();updateState();
    (()=>{
      const others=slides.filter((_,i)=>i!==index&&i!==old);
      gsap.set(others,{autoAlpha:0,y:0});
      currentNumber.textContent=number(old);incomingNumber.textContent=number(index);
      const incoming=slides[index],outgoing=slides[old];
      if(preference.matches){
        gsap.set(slides,{autoAlpha:0,y:0});gsap.set(incoming,{autoAlpha:1});
        gsap.set([...quotes,...authors],{clearProps:'transform,opacity,visibility,clipPath'});
        currentNumber.textContent=number(index);gsap.set(currentNumber,{yPercent:0});gsap.set(incomingNumber,{yPercent:110});gsap.set(progress,{scaleX:0});return;
      }
      const transition=reveal&&(old!==index||first),exit=transition&&!first ? .23 : 0;
      const ready=transition?exit+.82:0;
      const duration=testimonialDuration(quotes[index].textContent)/1000;
      const timeline=gsap.timeline({paused:true,defaults:{ease:architecturalEase},onComplete:()=>show(index+1)});
      if(transition){
        if(!first)timeline.to(outgoing,{autoAlpha:0,y:-12,duration:.23},0);
        gsap.set(incoming,{autoAlpha:0,y:0});
        timeline.set(incoming,{autoAlpha:1,y:0},exit);
        timeline.fromTo(quotes[index],{opacity:0,y:24,clipPath:'inset(100% 0 0 0)'},{opacity:1,y:0,clipPath:'inset(0% 0 0 0)',duration:.8,immediateRender:true},exit);
        timeline.fromTo(authors[index],{opacity:0,y:12},{opacity:1,y:0,duration:.6,immediateRender:true},exit+.14);
        timeline.fromTo(currentNumber,{y:0,yPercent:0},{y:0,yPercent:-110,duration:.65},exit);
        timeline.fromTo(incomingNumber,{autoAlpha:1,y:0,yPercent:110},{autoAlpha:1,y:0,yPercent:0,duration:.65},exit);
      } else {
        gsap.set(slides,{autoAlpha:0,y:0});gsap.set(incoming,{autoAlpha:1});
        gsap.set([quotes[index],authors[index]],{opacity:1,y:0,clipPath:'inset(0% 0 0 0)'});
        currentNumber.textContent=number(index);gsap.set(currentNumber,{yPercent:0});gsap.set(incomingNumber,{yPercent:110});
      }
      gsap.set(progress,{scaleX:0});
      // addPause gates the reading portion without separating motion and timer.
      timeline.addPause(ready,()=>playback.reachedReading());
      timeline.to(progress,{scaleX:1,duration:duration-ready,ease:'none'},ready);
      playback.attach(timeline,{manualTransition:manual});
    })();
    if(manual)status.textContent=`Đánh giá ${index+1} trên ${slides.length}: ${quotes[index].textContent}`;
  }
  function runIntro() {
    if(introPlayed||preference.matches)return;introPlayed=true;
    context.add(()=>{
      intro=gsap.timeline({defaults:{ease:architecturalEase}});
      intro.fromTo(heading.querySelector('.testimonials-label>span'),{scaleX:0},{scaleX:1,duration:.7},0);
      intro.fromTo([...heading.querySelectorAll('.testimonial-title-mask>span')],{yPercent:110},{yPercent:0,duration:.8,stagger:.1},.08);
    });
  }
  on(toggle,'click',()=>{userPaused=!userPaused;playback.setPaused('user',userPaused);playback.setPaused('keyboard-focus',false);updateState();});
  on(next,'click',()=>show(index+1,{manual:true}));
  on(stage,'keydown',event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();show(event.key==='Home'?0:event.key==='End'?slides.length-1:index+(event.key==='ArrowRight'?1:-1),{manual:true});
  });
  on(stage,'pointerdown',event=>{
    if(event.isPrimary===false||(event.button!==undefined&&event.button!==0))return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};playback.setPaused('gesture',true);
  },{passive:true});
  function release(event) {
    if(!pointer||pointer.id!==event.pointerId)return;
    const direction=event.type==='pointercancel'?0:testimonialSwipe(event.clientX-pointer.x,event.clientY-pointer.y);
    pointer=undefined;playback.setPaused('gesture',false);
    // Give readers a fresh full reading period after a touch, including a tap.
    show(index+direction,{manual:!!direction,reveal:!!direction});
  }
  on(runtime,'pointerup',release,{passive:true});on(runtime,'pointercancel',release,{passive:true});
  on(host,'focusin',event=>{if(event.target.matches(':focus-visible'))playback.setPaused('keyboard-focus',true);});
  on(host,'focusout',event=>{if(!host.contains(event.relatedTarget))playback.setPaused('keyboard-focus',false);});
  const visibility=()=>{playback.setPaused('hidden-tab',root.hidden);if(intro)intro.paused(root.hidden);};
  const syncPreference=()=>{
    playback.setPaused('reduced-motion',preference.matches);
    if(preference.matches){intro?.kill();context.add(()=>gsap.set(heading.querySelectorAll('.testimonial-title-mask>span,.testimonials-label>span'),{clearProps:'transform'}));}
    show(index,{reveal:false});updateState();
  };
  on(root,'visibilitychange',visibility);on(preference,'change',syncPreference);
  let observer;
  if(runtime.IntersectionObserver){
    observer=new runtime.IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.target===stage)playback.setPaused('offscreen',!entry.isIntersecting);
      else if(entry.isIntersecting)runIntro();
    }),{threshold:.15});
    observer.observe(stage);observer.observe(heading);
  } else {playback.setPaused('offscreen',false);runIntro();}
  playback.setPaused('reduced-motion',preference.matches);visibility();show(0,{first:true});
  return ()=>{closed=true;playback.destroy();observer?.disconnect();cleanups.forEach(fn=>fn());context.revert();host.remove();sourceViewport.inert=false;section.classList.remove('cinema-mobile-ready');};
}
