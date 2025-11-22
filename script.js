// script.js - used by all pages

// Basic slugify (not used here because we use numeric IDs)
// Helper to escape text for safety when inserting into innerHTML
function escapeHtml(s){
  if(s == null) return '';
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'", '&#39;');
}

// Polyfill for replaceAll in older browsers (optional)
// (most modern browsers already support replaceAll)

// DOM loaded
document.addEventListener('DOMContentLoaded', () => {

  // -------------- Hamburger behavior (show/hide navBottom) --------------
  const ham = document.querySelector('.hamburger');
  const navBottom = document.querySelector('.navBottom');
  if(ham && navBottom){
    ham.addEventListener('click', () => {
      navBottom.classList.toggle('open');
    });
  }

  // -------------- Back to top button --------------
  const backBtn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if(!backBtn) return;
    if(window.scrollY > 300) backBtn.classList.add('show');
    else backBtn.classList.remove('show');
  });
  if(backBtn){
    backBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // -------------- Load products on homepage (index.html) --------------
  const productGrid = document.getElementById('productGrid');
  if(productGrid){
    fetch('products.json')
      .then(r => {
        if(!r.ok) throw new Error('Failed to load products.json: ' + r.status);
        return r.json();
      })
      .then(products => {
        products.forEach((p, idx) => {
          const card = document.createElement('div');
          card.className = 'product-card';
          card.innerHTML = `
            <img src="${p.image}" alt="${escapeForAttr(p.name)}">
            <div class="product-name">${escapeForHtml(p.name)}</div>
            <div class="product-price">${escapeForHtml(p.price)}</div>
            <a class="btn-desc" href="products.html?id=${idx}">View Details</a>
          `;
          productGrid.appendChild(card);
        });

        // connect search (if search input exists on page)
        connectSearch();
      })
      .catch(err => {
        console.error(err);
        productGrid.innerHTML = '<p style="color:#b00">Unable to load products.</p>';
      });
  }

  // -------------- Load products on products.html --------------
  const productList = document.getElementById('productList');
  if(productList){
    fetch('products.json')
      .then(r => {
        if(!r.ok) throw new Error('Failed to load products.json: ' + r.status);
        return r.json();
      })
      .then(products => {
        products.forEach((p, idx) => {
          const item = document.createElement('div');
          item.className = 'product-item';
          item.id = 'product-' + idx;

          item.innerHTML = `
            <h3 class="product-title">${escapeForHtml(p.name)}</h3>
            <div class="product-detail-card">
              <img src="${p.image}" alt="${escapeForAttr(p.name)}">
              <div class="product-info">
                <p>${escapeForHtml(p.description)}</p>
                <div class="product-price">${escapeForHtml(p.price)}</div>
              </div>
            </div>
          `;
          productList.appendChild(item);
        });

        // connect search (if search input exists on page)
        connectSearch();

        // If URL has ?id=N scroll to it after render
        const params = new URLSearchParams(window.location.search);
        const id = params.has('id') ? parseInt(params.get('id')) : NaN;
        if(!isNaN(id)){
          // small timeout to let layout settle
          setTimeout(() => {
            const el = document.getElementById('product-' + id);
            if(el){
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              // highlight quickly
              el.style.transition = 'background-color 0.6s';
              const orig = el.style.backgroundColor;
              el.style.backgroundColor = '#fff8d6';
              setTimeout(()=> el.style.backgroundColor = orig, 900);
            } else {
              console.warn('Product element not found for id', id);
            }
          }, 150);
        }
      })
      .catch(err => {
        console.error(err);
        productList.innerHTML = '<p style="color:#b00">Unable to load products.</p>';
      });
  }

  // -------------- helper: connect search inputs to filter both grid and list --------------
  function connectSearch(){
    const inputs = document.querySelectorAll('.searchInput');
    inputs.forEach(inp => {
      if(inp.dataset.connected) return;
      inp.dataset.connected = '1';
      inp.addEventListener('input', () => {
        const q = inp.value.trim().toLowerCase();
        // filter grid cards
        document.querySelectorAll('.product-card').forEach(card => {
          const name = (card.querySelector('.product-name')?.textContent || '').toLowerCase();
          card.style.display = name.includes(q) ? '' : 'none';
        });
        // filter list items
        document.querySelectorAll('.product-item').forEach(item => {
          const title = (item.querySelector('.product-title')?.textContent || '').toLowerCase();
          item.style.display = title.includes(q) ? '' : 'none';
        });
      });
    });
  }

  // -------------- small safety helpers --------------
  function escapeForHtml(s){ if(s==null) return ''; return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function escapeForAttr(s){ if(s==null) return ''; return String(s).replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

}); // DOMContentLoaded
