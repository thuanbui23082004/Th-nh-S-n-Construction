import {initScrollMotion} from './scroll-motion.js';
import {photoAssets, photoMarkup} from './photo-assets.js';
import {photoManifest} from './photo-manifest.js';
import {initReviewsCarousel} from './reviews-experience.js';
import {initAboutMotion} from './about-motion.js';
import {initServicesShowcase} from './services-showcase.js';
import {initProcessJourney} from './process-journey.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
// Every photograph now has an independent full-resolution source and srcset.
// Reference coordinates remain stable identifiers, never image crop geometry.
function mountPhotos(root=document){$$('[data-photo]',root).forEach(el=>{const name=photoAssets[el.dataset.photo];const avatar=el.matches('.review-avatar')||el.parentElement?.matches('.avatar-stack');const wide=el.closest('.service-panel,.hero-photo')||el.matches('.footer-photo');const sizes=avatar?'64px':wide?'100vw':'(max-width: 600px) 100vw, (max-width: 900px) 70vw, 55vw';el.innerHTML=photoMarkup(name,photoManifest,{sizes})})}
mountPhotos();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
initScrollMotion();
initAboutMotion();
const menu=$('.menu-toggle'),nav=$('.nav');
function closeMenu(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Mở menu')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Đóng menu':'Mở menu')});
$$('.nav a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!$('.header').contains(e.target))closeMenu()});
matchMedia('(min-width: 901px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
if('IntersectionObserver' in window){const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('.nav a').forEach(a=>a.classList.toggle('active',a.hash===`#${e.target.id}`))}}),{rootMargin:'-15% 0px -60% 0px'});$$('main section[id],footer[id]').forEach(el=>sectionObserver.observe(el))}
const services=initServicesShowcase();
$$('[data-service-link]').forEach(a=>a.addEventListener('click',()=>services.select(Number(a.dataset.serviceLink),{toggle:false,announce:true})));
initProcessJourney();
initReviewsCarousel();
const contact=$('#contact-dialog'),detail=$('#detail-dialog');
$$('[data-contact]').forEach(b=>b.addEventListener('click',()=>{closeMenu();contact.showModal()}));
$$('dialog').forEach(d=>{$('.dialog-close',d).addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
const projectTitles=['Tổ hợp thương mại hiện đại','Không gian sống đương đại','Tổ hợp nhà máy công nghiệp','Hoàn thiện văn phòng doanh nghiệp'];
const projectDescriptions=['Không gian thương mại với hệ kết cấu vững chắc và thiết kế tối ưu công năng sử dụng.','Kiến trúc hiện đại, không gian thoáng sáng và sự kết nối hài hòa giữa trong nhà và ngoài trời.','Công trình công nghiệp chú trọng tính đồng bộ, vận hành hiệu quả và tiêu chuẩn thi công.','Cải tạo không gian làm việc theo hướng linh hoạt, tiện nghi và phù hợp với nhu cầu doanh nghiệp.'];
$$('[data-project]').forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.project);$('#detail-content').innerHTML=`<p class="eyebrow">CÔNG TRÌNH THAM KHẢO</p><h2>${projectTitles[i]}</h2><div class="photo" data-photo="${$('.project-image',b).dataset.photo}"></div><p>${projectDescriptions[i]}</p><p>Hình ảnh minh họa từ thiết kế tham chiếu, chưa phải hồ sơ dự án thực tế của Thành Sơn.</p><button class="button project-consult">Tư vấn công trình tương tự <span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 19 19 5M5 5h14v14"/></svg></span></button>`;mountPhotos($('#detail-content'));$('.project-consult').addEventListener('click',()=>{detail.close();contact.showModal()});detail.showModal()}));
$('#all-projects').addEventListener('click',()=>{$('.project-grid').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});$('.project').focus({preventScroll:true})});
$$('[data-policy]').forEach(b=>b.addEventListener('click',()=>{$('#detail-content').innerHTML=b.dataset.policy==='privacy'?'<h2>Chính sách bảo mật</h2><p>Bản xem trước không gửi thông tin tư vấn lên máy chủ và không lưu dữ liệu biểu mẫu. File yêu cầu chỉ được tạo khi bạn chủ động tải về.</p>':'<h2>Điều khoản sử dụng</h2><p>Đây là bản thiết kế website giới thiệu Thành Sơn. Hình ảnh, số liệu và đánh giá đang được dùng để minh họa bố cục; không phải hồ sơ năng lực hay cam kết giao dịch.</p>';detail.showModal()}));
$('#contact-form').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;if(!form.reportValidity())return;const data=new FormData(form);const text=`YÊU CẦU TƯ VẤN XÂY DỰNG THÀNH SƠN\n\nHọ và tên: ${data.get('name')}\nSố điện thoại: ${data.get('phone')}\nNhu cầu: ${data.get('message')}\n\nTài liệu được tạo trên thiết bị. Chưa gửi đến Thành Sơn.`;const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='yeu-cau-tu-van-thanh-son.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('#form-status').textContent='Đã tạo file yêu cầu tư vấn. Thông tin chưa được gửi đến Thành Sơn.'});
let heroIndex=0;const heroViews=[null,'69 1521 916 431','32 792 445 268'];
$$('[data-hero]').forEach(b=>b.addEventListener('click',()=>{heroIndex=(heroIndex+Number(b.dataset.hero)+heroViews.length)%heroViews.length;const frame=$('.hero-photo');frame.innerHTML=heroIndex===0?photoMarkup('hero-sharp',photoManifest,{priority:true,sizes:'100vw'}):`<div data-photo="${heroViews[heroIndex]}"></div>`;mountPhotos(frame);if(!reduced)frame.firstElementChild.animate([{opacity:.25,transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}],{duration:650,easing:'cubic-bezier(.22,1,.36,1)'})}));

