const web = document.querySelector('#web');
const scene = document.querySelector('.scene');
const motionOff = matchMedia('(prefers-reduced-motion: reduce)');
const wind = document.querySelector('#wind');
for (let i = 0; i < 65; i++) {
  const flake = document.createElement('i');
  flake.style.left = '0';
  flake.style.top = Math.random() * 108 + '%';
  flake.style.animationDuration = 5 + Math.random() * 14 + 's';
  flake.style.animationDelay = -Math.random() * 20 + 's';
  if (i % 6 === 0) flake.style.width = '18px';
  wind.append(flake);
}

let busy = false;
function shoot(button, open) {
  if (motionOff.matches) return open();
  busy = true;
  const area = web.getBoundingClientRect();
  const image = scene.getBoundingClientRect();
  const rect = button.getBoundingClientRect();
  const x = image.left - area.left + image.width * 295 / 335;
  const y = image.top - area.top + image.height * 264 / 597;
  const cx = rect.left - area.left + rect.width / 2;
  const cy = rect.top - area.top + rect.height / 2;
  const side = Number(button.dataset.x);
  const strands = [1.8, .85, .85, 1.2].map(width => {
    const path = document.createElementNS(web.namespaceURI,'path');
    path.setAttribute('stroke-width',width);
    web.append(path);
    return path;
  });
  const start = performance.now();
  function finish(show) {
    document.removeEventListener('keydown',cancel);
    button.style.translate = '';
    button.classList.remove('active');
    web.replaceChildren();
    busy = false;
    if (show) open();
  }
  function cancel(e) {
    if (e.key === 'Escape') finish(false);
  }
  document.addEventListener('keydown',cancel);
  function frame(now) {
    if (!strands[0].isConnected) return;
    const elapsed = now - start;
    if (elapsed >= 670 || motionOff.matches) return finish(true);
    const shot = Math.min(1, Math.max(0,elapsed / 265));
    const pull = Math.max(0,(elapsed - 340) / 330) ** 2;
    const dx = (area.width / 2 - cx) * pull;
    const dy = (area.height / 2 - cy) * pull;
    button.style.translate = dx+'px '+dy+'px';
    if (shot === 1) button.classList.add('active');
    const tx = x + (cx + dx - side * (rect.width / 2 - 12) - x) * shot;
    const ty = y + (cy + dy - y) * shot;
    const len = Math.hypot(tx-x,ty-y) || 1;
    const px = (ty-y) / len, py = (x-tx) / len;
    function point(t,offset) {
      return [x+(tx-x)*t+offset*px,y+(ty-y)*t+offset*py];
    }
    const bend = (1-pull)*shot;
    strands.slice(0,3).forEach((path,i)=>{
      const offset = [0,13,-13][i] * bend;
      path.setAttribute('d','M'+[x,y]+' C'+point(.36,offset+14*bend)+' '+point(.74,-offset)+' '+[tx,ty]);
    });
    strands[3].setAttribute('d','M'+point(.88,-10*shot)+' L'+[tx,ty]+' '+point(.88,10*shot));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

for (const button of document.querySelectorAll('.stage button')) {
 const panel = document.getElementById(button.textContent.toLowerCase());
 button.setAttribute('aria-haspopup','dialog');
 panel.setAttribute('aria-label',button.textContent);
 button.onclick = () => {
  if (busy) return;
  shoot(button, () => {
   button.focus({preventScroll:true});
   panel.showModal();
   panel.scrollTop = 0;
   if (!motionOff.matches) panel.animate([
     {transform:'scale(.22)', opacity:.45},
     {transform:'scale(1)', opacity:1}
   ], {duration:240,easing:'cubic-bezier(.15,.8,.3,1)'});
  });
 };
 const close = document.createElement('button');
 close.textContent = '×';
 close.setAttribute('aria-label','Close');
 close.onclick = () => panel.close();
 panel.prepend(close);
 panel.onclick = e => {
  const r = panel.getBoundingClientRect();
  if (e.target === panel && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) panel.close();
 };
}
