/* Chức năng dùng chung: giỏ hàng, yêu thích, thông báo và ảnh sản phẩm */
const $ = (s,r=document)=>r.querySelector(s), $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const vnd = n => n.toLocaleString('vi-VN')+'₫';
const byId = id => PRODUCTS.find(p=>p.id===id);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROOT = '../';
const URLS = {home:ROOT+'trang-chu/TrangChu.html', shop:ROOT+'danh-sach-san-pham/DanhSachSanPham.html', item:ROOT+'chi-tiet-san-pham/ChiTietSanPham.html', studio:ROOT+'thu-do-ai/ThuDoAI.html', cart:ROOT+'gio-hang-thanh-toan/GioHangThanhToan.html'};
const SAMPLE_CART = [{id:'dam-linen',color:'kem',size:'M',qty:1},{id:'tui-berry',color:'berry',size:'Một cỡ',qty:1}];
const memory = {};
const store = {
  get(k,d){ try{const v=localStorage.getItem('musefit_'+k); if(v!==null) return JSON.parse(v);}catch(e){} return k in memory?memory[k]:d; },
  set(k,v){ memory[k]=v; try{localStorage.setItem('musefit_'+k,JSON.stringify(v)); return true;}catch(e){return false;} }
};
/* ---------- Sản phẩm do chủ shop thêm: bản nháp trên máy được ưu tiên hơn file custom.js ---------- */
const clean = v => String(v??'').replace(/[<>"'`&\\]/g,'').trim();
function loadCustom(){
  const list=store.get('custom',null) ?? (typeof CUSTOM_PRODUCTS==='undefined'?[]:CUSTOM_PRODUCTS);
  return (Array.isArray(list)?list:[]).map(p=>({id:clean(p.id),name:clean(p.name),price:+p.price||0,cat:CATS[p.cat]?p.cat:'ao',occ:(p.occ||[]).filter(o=>OCCS[o]),shape:clean(p.shape),colors:(p.colors||[]).filter(c=>COLORS[c]),date:+p.date||0,sold:0,badge:['Mới','Bán chạy','Dễ phối'].includes(p.badge)?p.badge:'',material:clean(p.material),desc:clean(p.desc),photo:/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p.photo)?p.photo:null,sizes:(p.sizes||[]).filter(s=>[...STD,...ONE].includes(s)),custom:true})).filter(p=>p.id&&p.name&&p.colors.length&&p.sizes.length);
}
/* Giỏ mẫu cho lần ghé đầu tiên: tạo ngay khi nạp để trang Giỏ hàng thấy luôn */
if(!store.get('seeded',false)){ store.set('cart',SAMPLE_CART); store.set('seeded',true); }
/* Icon dùng font Material Symbols: nếu font chưa/không tải được thì ẩn icon, tránh lộ tên icon (vd "shopping_bag") thành chữ */
(function(){
  const css=document.createElement('style'); css.textContent='html:not(.icons-ready) .material-symbols-outlined{visibility:hidden}'; document.head.append(css);
  const ready=()=>document.documentElement.classList.add('icons-ready');
  if(!document.fonts||!document.fonts.load){ ready(); return; }
  const check=()=>document.fonts.load('24px "Material Symbols Outlined"','favorite').then(f=>{ if(f&&f.length) ready(); }).catch(()=>{});
  check(); document.fonts.ready.then(check);
})();
PRODUCTS.push(...loadCustom());
{ const l=store.get('looks',[]), ok=l.filter(x=>byId(x.id)&&COLORS[x.color]); if(ok.length!==l.length) store.set('looks',ok); }
const getCart = ()=>store.get('cart',[]).filter(i=>byId(i.id));
function setCart(c){ store.set('cart',c); badge(); }
function badge(){ const n=getCart().reduce((a,i)=>a+i.qty,0); $$('.cart-badge').forEach(b=>{b.textContent=n; b.classList.toggle('hidden',!n);}); }
function addToCart(id,color,size,qty=1){
  const p=byId(id);
  if(!size){ toast('Bạn chọn kích cỡ trước nhé.','error'); return false; }
  const c=getCart(), f=c.find(i=>i.id===id&&i.color===color&&i.size===size);
  if(f){ if(f.qty>=10){toast('Mỗi mẫu tối đa 10 sản phẩm.','error'); return false;} f.qty=Math.min(10,f.qty+qty); } else c.push({id,color,size,qty});
  setCart(c); toast(`Đã thêm ${p.name} (${COLORS[color].n} · ${size}) vào giỏ.`); return true;
}
let toastTimer;
function toast(msg,type='ok'){
  let t=$('#toast');
  if(!t){ t=document.createElement('div'); t.id='toast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.append(t); }
  t.className='fixed left-4 right-4 sm:left-auto sm:right-6 bottom-6 z-[60] sm:max-w-sm px-4 py-3 rounded-lg border border-light-outline-variant font-body text-body-md flex items-start gap-2.5 '+(type==='error'?'bg-light-error-container text-light-on-error-container':'bg-light-tertiary-container text-light-on-primary');
  t.innerHTML=`<span class="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">${type==='error'?'error':'check_circle'}</span><span>${esc(msg)}</span>`;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.remove(),3200);
}

const photoPath=(id,c,ext='jpg')=>`${ROOT}images/sanpham/${id}-${c}.${ext}`;
const PHOTO_BACKUP=`${ROOT}images/tryon/linh-base.png`;
const missing=new Set();
function srcFor(p,color){
  const main=p.colors[0];
  return [photoPath(p.id,color,'png'),photoPath(p.id,color),color===main?p.photo:null,photoPath(p.id,main,'png'),photoPath(p.id,main),p.photo].find(u=>u&&!missing.has(u)) || PHOTO_BACKUP;
}
function pimg(p,color,cls,id){
  color=color||p.colors[0];
  const src=srcFor(p,color);
  return `<img ${id?`id="${id}"`:''} src="${src}" data-fallback="${p.id}:${color}" alt="${esc(p.name)} màu ${COLORS[color].n}" loading="lazy" class="${cls} object-cover">`;
}
/* Thử ảnh màu, ảnh màu chính và ảnh tham khảo cục bộ. Không thay ảnh lỗi bằng hình vẽ. */
function fallback(img){
  const [id,color]=(img.dataset.fallback||'').split(':'); const p=byId(id), old=img.getAttribute('src');
  if(old===PHOTO_BACKUP){img.removeAttribute('src');img.classList.add('hidden');return;}
  if(!p) return;
  missing.add(old);
  if(old.endsWith('.png')){ img.src=photoPath(id,color,'jpg'); return; }
  const next=srcFor(p,color); img.src=next;
}
document.addEventListener('error',e=>{ if(e.target.tagName==='IMG') fallback(e.target); },true);

/* ---------- Phong cách: thêm mã sản phẩm vào danh sách tương ứng ---------- */
const STYLES = {
  'toi-gian':{n:'Tối giản',ids:['dam-linen','vay-xep-ly','ao-yem','cardigan-kem','baby-tee','quan-suong','jeans-rong','short-linen','hoodie-lung','mu-bucket']},
  'thanh-lich':{n:'Thanh lịch',ids:['dam-linen','blazer-dao','vay-xep-ly','dam-so-mi','so-mi-no','quan-tay','tui-berry','that-lung']}
};
/* ---------- Thẻ sản phẩm & yêu thích ---------- */
const swatch = (c,cls='w-4 h-4')=>`<span class="${cls} rounded-full border border-light-outline inline-block" style="background:${COLORS[c].h}" title="${COLORS[c].n}"></span>`;
function favBtn(p){
  const on=store.get('favs',[]).includes(p.id);
  return `<button type="button" data-fav="${p.id}" aria-pressed="${on}" aria-label="Yêu thích ${esc(p.name)}" class="fav-btn absolute top-3 right-3 w-11 h-11 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center hover:text-light-primary ${on?'text-light-primary':'text-light-on-surface'}"><span class="material-symbols-outlined text-[18px]" style="font-variation-settings:'FILL' ${on?1:0}" aria-hidden="true">favorite</span></button>`;
}
function card(p,view){
  const shown=p.colors.includes(view)?view:null;
  const badgeCls = p.badge==='Bán chạy'?'bg-light-primary text-light-on-primary':p.badge==='Mới'?'bg-light-secondary-container text-light-on-secondary-container':'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface';
  const url=`${URLS.item}?id=${p.id}${shown?'&mau='+shown:''}`;
  return `<article data-component-id="card-elevated" class="plp-card flex flex-col bg-light-surface-container-lowest rounded-lg border border-light-outline-variant overflow-hidden hover:border-light-outline transition-colors duration-state-change">
    <div class="relative aspect-[3/4] bg-light-surface-container-low overflow-hidden"><a href="${url}" class="block w-full h-full">${pimg(p,shown,'w-full h-full')}</a>
      ${p.badge?`<span class="absolute top-3 left-3 px-3 py-1 rounded-full ${badgeCls} font-label text-label-sm">${p.badge}</span>`:''}${p.referenceImage?'<span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/90 border border-light-outline-variant text-[10px] font-label">Ảnh tham khảo</span>':''}${favBtn(p)}</div>
    <div class="p-4 flex flex-col gap-2 flex-1 justify-between"><div><a href="${url}" class="font-title text-title-md text-light-on-surface hover:text-light-primary block">${p.name}</a><p class="font-mono text-mono-md text-light-primary tabular-nums mt-1">${vnd(p.price)}</p></div>
      <div class="flex items-center justify-between gap-2 pt-2"><div class="flex items-center gap-1.5">${p.colors.map(c=>swatch(c)).join('')}</div><a href="${URLS.studio}?id=${p.id}${shown?'&mau='+shown:''}" class="font-label text-label-sm text-light-primary hover:underline py-2">Thử trên avatar</a></div></div></article>`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-fav]'); if(!b) return;
  const id=b.dataset.fav, f=store.get('favs',[]), on=!f.includes(id);
  store.set('favs', on?[...f,id]:f.filter(x=>x!==id));
  $$(`[data-fav="${id}"]`).forEach(x=>{x.setAttribute('aria-pressed',on); x.classList.toggle('text-light-primary',on); x.classList.toggle('text-light-on-surface',!on); $('span',x).style.fontVariationSettings=`'FILL' ${on?1:0}`;});
  toast(on?'Đã thêm vào mục yêu thích.':'Đã bỏ khỏi mục yêu thích.');
  if($('#account') && !$('#account').classList.contains('hidden')) renderAccount();
});

/* ---------- Đầu trang & tài khoản ---------- */
function renderAccount(){
  const favs=store.get('favs',[]).map(byId).filter(Boolean), looks=store.get('looks',[]), name=store.get('user','');
  $('#account-body').innerHTML=`
  <form id="login-form" class="flex flex-col gap-2" novalidate>
    ${name?`<p class="font-title text-title-md">Chào ${esc(name)}!</p><button type="button" id="logout" class="self-start font-label text-label-md text-light-primary underline min-h-[44px]">Đăng xuất</button>`
    :`<label class="font-label text-label-md" for="login-name">Tên của bạn (đăng nhập mô phỏng)</label><div class="flex gap-2"><input id="login-name" class="flex-1 min-w-0 min-h-[44px] px-4 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-md"><button class="min-h-[44px] px-5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg">Vào</button></div>`}
  </form>
  <a href="${ROOT}quan-ly/QuanLy.html" class="min-h-[44px] rounded-full border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center hover:border-light-primary">Quản lý sản phẩm (chủ shop)</a>
  <div><h3 class="font-title text-title-sm mb-2">Yêu thích (${favs.length})</h3>${favs.length?favs.map(p=>`<div class="flex items-center justify-between gap-3 py-1"><a class="font-body text-body-md hover:text-light-primary py-2" href="${URLS.item}?id=${p.id}">${p.name}</a><button type="button" data-fav="${p.id}" class="w-11 h-11 shrink-0 text-light-primary" aria-label="Bỏ yêu thích ${p.name}"><span class="material-symbols-outlined text-[18px]" style="font-variation-settings:'FILL' 1">favorite</span></button></div>`).join(''):`<p class="font-body text-body-sm text-light-on-surface-variant">Chưa có món nào. Bấm hình trái tim trên sản phẩm để lưu.</p>`}</div>
  <div><h3 class="font-title text-title-sm mb-2">Look đã lưu (${looks.length})</h3>${looks.length?looks.map((l,i)=>`<a class="block py-2 font-body text-body-md hover:text-light-primary" href="${URLS.studio}?look=${i}">${byId(l.id).name} · ${COLORS[l.color].n} · ${l.size}</a>`).join(''):`<p class="font-body text-body-sm text-light-on-surface-variant">Lưu look trong phòng thử đồ để xem lại ở đây.</p>`}</div>`;
  const lf=$('#login-form');
  lf.addEventListener('submit',e=>{e.preventDefault(); const i=$('#login-name'); if(!i) return; const v=i.value.trim(); if(v.length<2){toast('Tên cần ít nhất 2 ký tự.','error'); return;} store.set('user',v); renderAccount(); toast('Đăng nhập mô phỏng thành công.');});
  $('#logout')?.addEventListener('click',()=>{store.set('user',''); renderAccount();});
}
document.addEventListener('DOMContentLoaded',()=>{
  badge();
  $('#mobile-menu-btn').addEventListener('click',function(){ const o=$('#mobile-nav').classList.toggle('hidden'); this.setAttribute('aria-expanded',!o); });
  const q=new URLSearchParams(location.search).get('q'); if(q) $$('input[name="q"]').forEach(i=>i.value=q);
  const close=()=>$('#account').classList.add('hidden');
  $('#account-btn').addEventListener('click',()=>{renderAccount(); $('#account').classList.remove('hidden'); $('#account-close').focus();});
  $('#account-close').addEventListener('click',close);
  $('#account').addEventListener('click',e=>{if(e.target.id==='account') close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') close();});
  $$('[data-social]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault(); toast('Kênh này là mẫu, hãy thay bằng liên kết thật của shop.','error');}));
  $$('img[data-fallback]').forEach(i=>{ if(i.complete&&!i.naturalWidth) fallback(i); });
});
