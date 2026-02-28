/* script.js - Responsive Image Slider
   Features:
   - Next / Previous buttons
   - Clickable dots
   - Auto-slide with configurable interval
   - Pause on hover
   - Keyboard navigation (left/right)
   - Touch swipe support for mobile
*/

// Configuration
const AUTO_SLIDE_INTERVAL = 4000; // ms (between 3000 and 5000 per requirements)
const TRANSITION_DURATION = 700; // should match CSS transition time

// State
let currentIndex = 0;
let slides = [];
let dots = [];
let autoSlideTimer = null;
let isHovering = false;
let isTouching = false;
let touchStartX = 0;

// DOM references
const slider = document.getElementById('slider');
const slidesContainer = slider.querySelector('.slides');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const dotsContainer = document.getElementById('dots');

// Initialize slider
function init() {
  slides = Array.from(slidesContainer.querySelectorAll('.slide'));
  // build dots
  slides.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.className = 'dot';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', 'false');
    btn.setAttribute('aria-controls', `slide-${i}`);
    btn.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(btn);
    dots.push(btn);
  });

  // assign IDs and accessibility
  slides.forEach((s, i) => {
    s.id = `slide-${i}`;
    s.setAttribute('role', 'group');
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', `${i+1} of ${slides.length}`);
  });

  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  // Hover to pause
  slider.addEventListener('mouseenter', () => { isHovering = true; pauseAutoSlide(); });
  slider.addEventListener('mouseleave', () => { isHovering = false; startAutoSlide(); });

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  });

  // Touch (swipe) support
  slider.addEventListener('touchstart', onTouchStart, {passive:true});
  slider.addEventListener('touchmove', onTouchMove, {passive:true});
  slider.addEventListener('touchend', onTouchEnd);

  // Make slider visible after setup
  requestAnimationFrame(() => slider.classList.add('ready'));

  // show the first slide
  showSlide(currentIndex, false);
  startAutoSlide();
}

function showSlide(index, withTransition = true) {
  // clamp index
  index = (index + slides.length) % slides.length;
  currentIndex = index;

  slides.forEach((s, i) => {
    if (i === index) {
      s.classList.add('active');
      s.style.zIndex = 2;
    } else {
      s.classList.remove('active');
      s.style.zIndex = 1;
    }
  });

  dots.forEach((d, i) => {
    d.classList.toggle('active', i === index);
    d.setAttribute('aria-selected', i === index ? 'true' : 'false');
  });
}

function nextSlide(){
  showSlide(currentIndex + 1);
  resetAutoSlide();
}
function prevSlide(){
  showSlide(currentIndex - 1);
  resetAutoSlide();
}
function goToSlide(i){
  showSlide(i);
  resetAutoSlide();
}

function startAutoSlide(){
  if (autoSlideTimer) return;
  autoSlideTimer = setInterval(()=>{
    if (!isHovering && !isTouching) nextSlide();
  }, AUTO_SLIDE_INTERVAL);
}
function pauseAutoSlide(){
  if (autoSlideTimer){
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}
function resetAutoSlide(){
  pauseAutoSlide();
  startAutoSlide();
}

// Touch handlers for swipe
function onTouchStart(e){
  if (e.touches && e.touches.length === 1){
    isTouching = true;
    touchStartX = e.touches[0].clientX;
    pauseAutoSlide();
  }
}
function onTouchMove(e){
  // noop for now — could add drag preview
}
function onTouchEnd(e){
  if (!isTouching) return;
  const touchEndX = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : touchStartX;
  const dx = touchEndX - touchStartX;
  const threshold = 40; // min px to consider swipe
  if (dx > threshold) prevSlide();
  else if (dx < -threshold) nextSlide();
  isTouching = false;
  resetAutoSlide();
}

// Start when DOM ready
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
