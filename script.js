// Technova - script.js (carrito demo)
const products = [
  { id:1, title:"Auriculares NovaSound X2", price:129.99, category:"Audio", img:"img/product1.svg", imgs:[], stock:12, desc:"Sonido envolvente, cancelación activa de ruido y 30h de autonomía."},
  { id:2, title:"Smartphone Vega 12 Pro", price:799.00, category:"Móviles", img:"img/product2.svg", imgs:[], stock:6, desc:"Pantalla OLED 6.7\", cámara triple 108MP y carga rápida 65W."},
  { id:3, title:"Smartwatch Pulse S4", price:199.50, category:"Wearables", img:"img/product3.svg", imgs:[], stock:18, desc:"Monitor de ritmo cardiaco, GPS integrado y 10 días de batería."},
  { id:4, title:"Tablet PixelPro 11", price:499.00, category:"Tablets", img:"img/product4.svg", imgs:[], stock:4, desc:"Procesador rápido, lápiz opcional y pantalla de 11\"."},
  { id:5, title:"Bocina Bluetooth Storm 360", price:89.99, category:"Audio", img:"img/product5.svg", imgs:[], stock:24, desc:"Batería 20h, resistente al agua y sonido 360°."},
  { id:6, title:"Cámara ActionGo 4K", price:249.00, category:"Cámaras", img:"img/product6.svg", imgs:[], stock:9, desc:"Vídeo 4K, estabilización avanzada y carcasa sumergible."},
  { id:7, title:"Cargador Rápido HyperCharge 100W", price:39.99, category:"Accesorios", img:"img/product7.svg", imgs:[], stock:50, desc:"Carga rápida multi-protección y compacto."},
  { id:8, title:"Auriculares TrueFit Mini", price:59.99, category:"Audio", img:"img/product8.svg", imgs:[], stock:30, desc:"Compactos, ligeros y con estuche de carga."}
];
products.forEach(p=> p.imgs = [p.img,p.img,p.img]);

// state
let state = { q:'', category:'All', minPrice:null, maxPrice:null, sort:'popular' };
const CART_KEY = 'technova_cart_v1';
let cart = loadCart();

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

const productGrid = $('#productGrid');
const categoriesContainer = $('#categories');
const searchInput = $('#searchInput');
const resultCount = $('#resultCount');
const cartCountEl = $('#cartCount');
const openCartBtn = $('#openCart');
const cartPanel = $('#cartPanel');
const cartItemsEl = $('#cartItems');
const cartEmptyEl = $('#cartEmpty');
const cartSummaryEl = $('#cartSummary');
const cartTotalEl = $('#cartTotal');
const yearEl = $('#year');

const modal = $('#modal');
const modalImage = $('#modalImage');
const modalTitle = $('#modalTitle');
const modalPrice = $('#modalPrice');
const modalDesc = $('#modalDesc');
const modalStock = $('#modalStock');
const modalCategory = $('#modalCategory');
const modalQty = $('#modalQty');
const addToCartBtn = $('#addToCartBtn');
const modalClose = $('#modalClose');
const thumb1 = $('#thumb1'), thumb2 = $('#thumb2'), thumb3 = $('#thumb3');

const minPriceInput = $('#minPrice'), maxPriceInput = $('#maxPrice');
const applyFiltersBtn = $('#applyFilters'), clearFiltersBtn = $('#clearFilters');

function loadCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch(e){ return []; } }
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

function init(){
  yearEl.textContent = new Date().getFullYear();
  renderCategories();
  renderProducts();
  bindEvents();
  updateCartUI();
}
function getCategories(){ const cats = new Set(products.map(p=>p.category)); return ['All', ...cats]; }
function renderCategories(){
  categoriesContainer.innerHTML = '';
  getCategories().forEach(cat=>{
    const btn = document.createElement('button');
    btn.className = 'chip' + (cat==='All'?' active':'');
    btn.textContent = cat;
    btn.addEventListener('click', ()=> {
      document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
      btn.classList.add('active');
      state.category = cat;
      renderProducts();
    });
    categoriesContainer.appendChild(btn);
  });
}

function filterProducts(){
  let list = products.slice();
  if(state.q && state.q.trim().length){
    const q = state.q.trim().toLowerCase();
    list = list.filter(p => (p.title + ' ' + p.desc + ' ' + p.category).toLowerCase().includes(q));
  }
  if(state.category && state.category!=='All') list = list.filter(p => p.category === state.category);
  if(state.minPrice!==null && !isNaN(state.minPrice)) list = list.filter(p => p.price >= state.minPrice);
  if(state.maxPrice!==null && !isNaN(state.maxPrice)) list = list.filter(p => p.price <= state.maxPrice);
  if(state.sort==='price-asc') list.sort((a,b)=>a.price-b.price);
  else if(state.sort==='price-desc') list.sort((a,b)=>b.price-a.price);
  else list.sort((a,b)=>a.id-b.id);
  return list;
}

function renderProducts(){
  const list = filterProducts();
  productGrid.innerHTML = '';
  resultCount.textContent = list.length + ' resultados';
  list.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div class="thumb"><img src="${p.img}" alt="${p.title}"></div>
      <div>
        <div class="title">${p.title}</div>
        <div class="price">$${p.price.toFixed(2)}</div>
        <div class="muted">${p.desc}</div>
      </div>
      <div class="card-foot">
        <div class="muted">${p.category}</div>
        <div style="display:flex;gap:8px">
          <button class="btn primary btn-open" data-id="${p.id}">Ver</button>
          <button class="btn secondary btn-add" data-id="${p.id}">Añadir</button>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });

  $$('.btn-open').forEach(b => b.addEventListener('click', e=> openModal(Number(e.currentTarget.dataset.id))));
  $$('.btn-add').forEach(b => b.addEventListener('click', e=> addToCart(Number(e.currentTarget.dataset.id),1)));
}

let currentModalProduct = null;
function openModal(id){
  const p = products.find(x=>x.id===id);
  if(!p) return;
  currentModalProduct = p;
  modalImage.src = p.imgs[0];
  modalTitle.textContent = p.title;
  modalPrice.textContent = '$' + p.price.toFixed(2);
  modalDesc.textContent = p.desc;
  modal.setAttribute('aria-hidden','false');
  modal.classList.add('show');
}
function closeModal(){ modal.classList.remove('show'); modal.setAttribute('aria-hidden','true'); currentModalProduct=null; }
document.getElementById('modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', e=> { if(e.target===modal) closeModal(); });

addToCartBtn && addToCartBtn.addEventListener('click', ()=> {
  if(!currentModalProduct) return;
  const qty = Math.max(1, parseInt(modalQty.value) || 1);
  addToCart(currentModalProduct.id, qty);
  closeModal();
});

function addToCart(id, qty=1){
  const p = products.find(x=>x.id===id);
  if(!p) return;
  const existing = cart.find(i=>i.id===id);
  if(existing) existing.qty += qty;
  else cart.push({ id:p.id, title:p.title, price:p.price, img:p.img, qty });
  saveCart(cart);
  updateCartUI();
}

function updateCartUI(){
  const totalCount = cart.reduce((s,i)=>s+i.qty,0);
  cartCountEl.textContent = totalCount;
  if(totalCount>0) cartCountEl.style.display='inline-block'; else cartCountEl.style.display='none';

  if(cart.length===0){
    cartEmptyEl.style.display='block';
    cartSummaryEl.style.display='none';
    cartItemsEl.innerHTML = '';
  } else {
    cartEmptyEl.style.display='none';
    cartSummaryEl.style.display='block';
    cartItemsEl.innerHTML = '';
    cart.forEach(item=>{
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <img src="${item.img}" alt="${item.title}">
        <div style="flex:1">
          <div style="font-weight:700">${item.title}</div>
          <div class="muted">$${item.price.toFixed(2)}</div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
          <div style="display:flex;gap:6px;align-items:center">
            <button class="qtybtn" data-action="dec" data-id="${item.id}">−</button>
            <div style="padding:6px 8px;border-radius:8px;background:transparent;border:1px solid rgba(5,32,74,0.04)">${item.qty}</div>
            <button class="qtybtn" data-action="inc" data-id="${item.id}">+</button>
          </div>
          <button class="btn secondary remove" data-id="${item.id}">Eliminar</button>
        </div>
      `;
      cartItemsEl.appendChild(div);
    });

    $$('.qtybtn').forEach(b => b.addEventListener('click', e=>{
      const id = Number(e.currentTarget.dataset.id);
      const action = e.currentTarget.dataset.action;
      const it = cart.find(i=>i.id===id);
      if(!it) return;
      if(action==='inc') it.qty++; else it.qty = Math.max(0, it.qty-1);
      cart = cart.filter(i=>i.qty>0);
      saveCart(cart); updateCartUI();
    }));
    $$('.remove').forEach(b => b.addEventListener('click', e=>{
      const id = Number(e.currentTarget.dataset.id);
      cart = cart.filter(i=>i.id!==id);
      saveCart(cart); updateCartUI();
    }));
  }

  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
  cartTotalEl.textContent = total.toFixed(2);
}

function toggleCartPanel(){
  if(cartPanel.style.display==='block') { cartPanel.style.display='none'; cartPanel.setAttribute('aria-hidden','true'); }
  else { cartPanel.style.display='block'; cartPanel.setAttribute('aria-hidden','false'); }
}

document.getElementById('openCart').addEventListener('click', toggleCartPanel);
$('#checkoutBtn').addEventListener('click', ()=>{
  if(cart.length===0){ alert('Tu carrito está vacío.'); return; }
  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
  alert('Gracias por tu compra (demo). Total: $' + total.toFixed(2));
  cart = []; saveCart(cart); updateCartUI(); cartPanel.style.display='none';
});
$('#clearCart').addEventListener('click', ()=> {
  if(confirm('Vaciar carrito?')){ cart = []; saveCart(cart); updateCartUI(); }
});

function bindEvents(){
  searchInput && searchInput.addEventListener('input', e=> { state.q = e.target.value; renderProducts(); });
  applyFiltersBtn && applyFiltersBtn.addEventListener('click', ()=> {
    const min = parseFloat(minPriceInput.value); const max = parseFloat(maxPriceInput.value);
    state.minPrice = isNaN(min)? null: min; state.maxPrice = isNaN(max)? null: max; renderProducts();
  });
  clearFiltersBtn && clearFiltersBtn.addEventListener('click', ()=> {
    minPriceInput.value=''; maxPriceInput.value=''; state.minPrice=null; state.maxPrice=null;
    state.category='All'; document.querySelectorAll('.chip').forEach(c=>c.classList.remove('active')); document.querySelector('.chip')?.classList.add('active');
    renderProducts();
  });
  document.addEventListener('keydown', e=> { if(e.key==='Escape'){ closeModal(); if(cartPanel.style.display==='block') cartPanel.style.display='none'; }});
}

init();
bindEvents();
