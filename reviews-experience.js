import {initReviewsCarousel as initDesktopReviews} from './reviews-carousel.js';
import {initTestimonialsCinema} from './testimonials-cinema.js';

let gsapLoading;
export function loadCinemaGsap(root=document,runtime=window) {
  if(runtime.gsap)return Promise.resolve(runtime.gsap);
  if(!gsapLoading)gsapLoading=new Promise((resolve,reject)=>{
    // The official minified distribution is UMD and must run as a classic
    // script, not as a strict-mode ES module assigning to window.window.
    const script=root.createElement('script');
    script.src=new URL('./assets/vendor/gsap-3.15.1.min.js',import.meta.url).href;
    script.async=true;
    script.onload=()=>{script.onload=script.onerror=null;if(runtime.gsap)resolve(runtime.gsap);else {gsapLoading=undefined;script.remove();reject(new Error('GSAP unavailable'));}};
    script.onerror=()=>{script.onload=script.onerror=null;gsapLoading=undefined;script.remove();reject(new Error('GSAP load failed'));};
    root.head.append(script);
  });
  return gsapLoading;
}

// Load the local GSAP core only for the mobile experience. No CDN dependency.
export function initReviewsCarousel(root=document,runtime=window) {
  const mobile=runtime.matchMedia('(max-width:700px)');
  let cleanup=()=>{},version=0,closed=false;
  async function sync() {
    const token=++version;cleanup();cleanup=()=>{};
    if(!mobile.matches){cleanup=initDesktopReviews(root,runtime);return;}
    try {
      const gsap=await loadCinemaGsap(root,runtime);
      if(closed||token!==version)return;
      cleanup=initTestimonialsCinema(root,runtime,gsap);
    } catch(error) {
      // Keep the existing accessible, native scrolling reviews if loading fails.
      if(!closed&&token===version)cleanup=initDesktopReviews(root,runtime);
      runtime.console?.warn('Không thể tải chuyển động đánh giá; đang dùng giao diện cuộn.',error);
    }
  }
  mobile.addEventListener('change',sync);void sync();
  return ()=>{closed=true;version++;cleanup();mobile.removeEventListener('change',sync);};
}
