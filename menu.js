for (const button of document.querySelectorAll('.stage button')) {
 const panel = document.getElementById(button.textContent.toLowerCase());
 button.setAttribute('aria-haspopup','dialog');
 panel.setAttribute('aria-label',button.textContent);
 button.onclick = () => {
  panel.showModal();
  panel.scrollTop = 0;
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
const web=document.querySelector('#web');
for(let i=0;i<16;i++){
 const pt=(j,r)=>[Math.cos(j*Math.PI/8)*r,Math.sin(j*Math.PI/8)*r];
 let d='M0 0L'+pt(i,500);
 for(let r=42;r<500;r*=1.28)d+='M'+pt(i,r)+'Q'+pt(i+.5,r*.86)+' '+pt(i+1,r);
 web.insertAdjacentHTML('beforeend','<path d="'+d+'"/>');
}
