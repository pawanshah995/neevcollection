/* ============================================================
   NEEV COLLECTION — shared layout + interactions
   ============================================================ */
(function () {
  const D = window.NEEV;
  const S = D.shop;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page || "home";

  const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  const still = (id, alt = "") => `<img src="assets/renders/${id}.webp" alt="${alt}" loading="lazy" decoding="async">`;
  const fillStills = () => { const st = window.neevStills || {}; $$("img[data-still]").forEach(i => { if (st[i.dataset.still] && i.src !== st[i.dataset.still]) i.src = st[i.dataset.still]; }); };
  window.addEventListener("neev:stills", fillStills);
  const dressById = Object.fromEntries((D.dresses || []).map(d => [d.id, d]));
  const waLink = (text) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`;
  window.neevWA = waLink;

  const icons = {
    pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ig: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    bag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    wa: '<svg viewBox="0 0 32 32"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-4-.5-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1s-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 2.1.9 3 1 4 .8.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.4Z"/></svg>'
  };
  window.neevIcons = icons;

  /* ---------------- layout injection ---------------- */
  const links = [
    ["index.html", "Home", "home"],
    ["collection.html", "Collection", "collection"],
    ["stitching.html", "Custom Stitching", "stitching"],
    ["about.html", "Our Story", "about"],
    ["contact.html", "Contact", "contact"]
  ];

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Main");
  nav.innerHTML = `
    <a class="brand" href="index.html" aria-label="Neev Collection home">
      <img src="assets/img/logo.jpg" alt="" width="38" height="38">
      <span>Neev Collection<small>${S.tagline}</small></span>
    </a>
    <ul class="nav-links">
      ${links.map(([h, t, p]) => `<li><a href="${h}" class="${p === page ? "active" : ""}">${t}</a></li>`).join("")}
    </ul>
    <div class="nav-actions">
      <button class="bag-btn" id="bagBtn" aria-label="Open enquiry bag">${icons.bag}<span class="lbl">Bag</span><span class="bag-count" id="bagCount">0</span></button>
      <button class="burger" id="burger" aria-label="Menu"><span></span></button>
    </div>`;
  document.body.prepend(nav);

  const tickerWords = ["Kurtis", "Co-ord Sets", "3 Piece Suits", "Designer Dresses", "Custom Stitching from ₹700", "Kids Wear", "Blouse Stitching", "South Bopal · Ahmedabad", "Open Daily 10 AM – 8:30 PM", "Real Fabrics · Real Fit"];
  const tickerHTML = `<div class="ticker-track">${[...tickerWords, ...tickerWords].map(w => `<span>${w}</span>`).join("")}</div>`;
  $$("[data-ticker]").forEach(el => { el.classList.add("ticker"); el.innerHTML = tickerHTML; });

  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="container">
      <div class="foot-top">
        <h2>Comfort. Style.<br><em>Simplicity</em> for every moment.</h2>
        <div class="foot-brand">Neev Collection</div>
      </div>
      <div class="foot-grid">
        <div>
          <h4>Visit the boutique</h4>
          <p>${S.address.join("<br>")}</p>
          <p style="margin-top:.8rem">${S.hours}</p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul>
        </div>
        <div>
          <h4>Shop</h4>
          <ul>
            <li><a href="collection.html#kurtis">Kurtis</a></li>
            <li><a href="collection.html#co-ord-sets">Co-ord Sets</a></li>
            <li><a href="collection.html#3-piece-suits">3 Piece Suits</a></li>
            <li><a href="collection.html#designer-dresses">Designer Dresses</a></li>
            <li><a href="stitching.html">Custom Stitching</a></li>
          </ul>
        </div>
        <div>
          <h4>Talk to us</h4>
          <ul>
            <li><a href="tel:+91${S.phone}">Call ${S.phoneDisplay}</a></li>
            <li><a href="${waLink("Hi Neev Collection! I'd like to know more.")}" target="_blank" rel="noopener">WhatsApp us</a></li>
            <li><a href="${S.instagram}" target="_blank" rel="noopener">Instagram ${S.instagramHandle}</a></li>
            <li><a href="${S.mapsLink}" target="_blank" rel="noopener">Get directions</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© ${new Date().getFullYear()} Neev Collection. All rights reserved.</span>
        <span>Kurtis • Co-ords • Ethnic Wear • Custom Stitching · South Bopal, Ahmedabad</span>
      </div>
    </div>`;
  document.body.append(footer);

  const bottomTicker = document.createElement("div");
  bottomTicker.className = "ticker bottom";
  bottomTicker.setAttribute("aria-hidden", "true");
  bottomTicker.innerHTML = tickerHTML;
  document.body.append(bottomTicker);

  const fab = document.createElement("a");
  fab.className = "fab";
  fab.href = waLink("Hi Neev Collection! 👋 I'd like to know more about your collection.");
  fab.target = "_blank"; fab.rel = "noopener";
  fab.setAttribute("aria-label", "Chat on WhatsApp");
  fab.innerHTML = icons.wa;
  document.body.append(fab);

  /* ---------------- enquiry bag ---------------- */
  const drawerBg = document.createElement("div");
  drawerBg.className = "drawer-bg";
  const drawer = document.createElement("aside");
  drawer.className = "drawer";
  drawer.setAttribute("aria-label", "Enquiry bag");
  drawer.innerHTML = `
    <header><h3>Your <span class="accent">bag</span></h3><button class="round" id="bagClose" aria-label="Close">✕</button></header>
    <div class="items" id="bagItems"></div>
    <footer>
      <p>We confirm sizes, colours and prices on WhatsApp. Send your bag and we'll reply quickly.</p>
      <a class="btn btn-wa" id="bagSend" target="_blank" rel="noopener" style="justify-content:center">Send enquiry on WhatsApp</a>
      <button class="btn btn-ghost" id="bagClear" style="justify-content:center">Clear bag</button>
    </footer>`;
  document.body.append(drawerBg, drawer);

  const toast = document.createElement("div");
  toast.className = "toast";
  document.body.append(toast);
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("show"), 2200);
  };
  window.neevToast = showToast;

  const KEY = "neev-bag";
  const getBag = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const setBag = (b) => { localStorage.setItem(KEY, JSON.stringify(b)); renderBag(); };

  function renderBag() {
    const bag = getBag();
    $("#bagCount").textContent = bag.length;
    const box = $("#bagItems");
    if (!bag.length) {
      box.innerHTML = `<div class="empty"><p style="display:grid;place-items:center;color:var(--rani)">${icons.bag.replace(/width="18" height="18"/, `width="40" height="40"`)}</p><p>Your bag is empty.<br>Add looks you love and send them to us in one message.</p></div>`;
    } else {
      box.innerHTML = bag.map((it, i) => `
        <div class="bag-item">
          <div class="th" style="--s:${it.color || "#eee"}">${it.img ? `<img src="${it.img}" alt="">` : ""}</div>
          <div><b>${it.name}</b><small>${it.detail || it.cat || ""}</small></div>
          <button class="rm" data-i="${i}" aria-label="Remove">✕</button>
        </div>`).join("");
    }
    const msg = bag.length
      ? `Hi Neev Collection! 👋 I'm interested in:\n${bag.map((b, i) => `${i + 1}. ${b.name}${b.detail ? " (" + b.detail + ")" : ""}`).join("\n")}\n\nPlease share availability, sizes and price.`
      : "Hi Neev Collection! I'd like to know more about your collection.";
    $("#bagSend").href = waLink(msg);
  }
  window.neevAddToBag = (item) => {
    const bag = getBag();
    bag.push(item);
    setBag(bag);
    showToast(`✓ ${item.name} added to your bag`);
    const c = $("#bagCount");
    c.animate([{ transform: "scale(1.6)" }, { transform: "scale(1)" }], { duration: 400 });
  };
  $("#bagItems").addEventListener("click", (e) => {
    const b = e.target.closest(".rm");
    if (!b) return;
    const bag = getBag(); bag.splice(+b.dataset.i, 1); setBag(bag);
  });
  const openBag = (o) => document.body.classList.toggle("bag-open", o);
  $("#bagBtn").onclick = () => openBag(true);
  $("#bagClose").onclick = drawerBg.onclick = () => openBag(false);
  $("#bagClear").onclick = () => setBag([]);
  document.addEventListener("keydown", e => { if (e.key === "Escape") openBag(false); });
  renderBag();

  /* ---------------- nav behaviour ---------------- */
  $("#burger").onclick = () => nav.classList.toggle("open");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("hide", y > 300 && y > lastY && !nav.classList.contains("open"));
    lastY = y;
  }, { passive: true });

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  window.neevReveal = (root = document) => $$(".reveal:not(.in)", root).forEach(el => io.observe(el));
  window.neevReveal();

  /* ---------------- loader ---------------- */
  const loader = $(".loader");
  if (loader) {
    const t0 = performance.now(), MIN = 2600;
    const pctEl = $(".ld-pct span", loader);
    let shown = 0, target = 8, finished = false;
    const imgs = [...document.images];
    const measure = () => {
      const ok = imgs.filter(i => i.complete).length;
      target = Math.max(target, Math.min(92, 10 + 82 * ok / Math.max(1, imgs.length)));
    };
    imgs.forEach(i => i.complete || i.addEventListener("load", measure, { once: true }));
    measure();
    const tick = () => {
      shown += (target - shown) * .12;
      if (target === 100 && shown > 99.4) shown = 100;
      window.neevLoadP = shown / 100;
      if (pctEl) pctEl.textContent = Math.round(shown);
      if (shown < 100) requestAnimationFrame(tick);
      else setTimeout(() => loader.classList.add("done"), 250);
    };
    requestAnimationFrame(tick);
    const finish = () => {
      if (finished) return; finished = true;
      setTimeout(() => { target = 100; }, Math.max(0, MIN - (performance.now() - t0)));
    };
    addEventListener("load", finish);
    setTimeout(finish, 4500);
  }

  /* ---------------- cursor ---------------- */
  if (matchMedia("(hover:hover)").matches) {
    const cur = document.createElement("div");
    cur.className = "cursor";
    document.body.append(cur);
    addEventListener("pointermove", e => {
      cur.style.opacity = 1;
      cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px";
    });
    document.addEventListener("pointerover", e => cur.classList.toggle("big", !!e.target.closest("a,button,.cat-card,.cf-item,.look-thumb,.swatch,.opt,.chip")));
  }

  /* ---------------- 3D tilt on hover ---------------- */
  window.neevTilt = (sel, amt = 10) => $$(sel).forEach(el => {
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
      el.style.transform = `perspective(900px) rotateY(${(x - .5) * amt}deg) rotateX(${(.5 - y) * amt}deg) translateY(-8px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  /* ---------------- contact info blocks ---------------- */
  $$("[data-visit]").forEach(el => {
    el.innerHTML = `
      <div class="visit-card reveal">
        <span class="eyebrow" style="color:var(--gold-2)">Visit the boutique</span>
        <h2 class="h-md" style="margin:.8rem 0 1rem">Come try it on, <em class="accent-gold">in person.</em></h2>
        <div class="row"><div class="ic">${icons.pin}</div><div><b>Address</b>${S.address.join("<br>")}</div></div>
        <div class="row"><div class="ic">${icons.clock}</div><div><b>Timings</b>${S.hours}</div></div>
        <div class="row"><div class="ic">${icons.phone}</div><div><b>Call / WhatsApp</b><a href="tel:+91${S.phone}">${S.phoneDisplay}</a></div></div>
        <div class="row"><div class="ic">${icons.ig}</div><div><b>Instagram</b><a href="${S.instagram}" target="_blank" rel="noopener">${S.instagramHandle}</a></div></div>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem">
          <a class="btn btn-gold" href="${S.mapsLink}" target="_blank" rel="noopener">Get directions →</a>
          <a class="btn btn-wa" href="${waLink("Hi Neev Collection! I'd like to visit the store.")}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
      <div class="map reveal reveal-d1"><iframe title="Neev Collection on Google Maps" src="${S.mapsEmbed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>`;
    window.neevReveal(el);
  });

  /* =========================================================
     HOME PAGE MODULES
     ========================================================= */

  /* ---- Try the Look (3D dress viewer) ---- */
  const lookRoot = $("#look");
  if (lookRoot) {
    const info = $(".look-info", lookRoot);
    const thumbs = $(".look-thumbs", lookRoot);
    const L = D.dresses;
    let idx = 0;
    thumbs.innerHTML = L.map((d, i) => `<button class="look-thumb" data-i="${i}" aria-label="${d.name}" style="background:${d.bg}">${still(d.id)}</button>`).join("");
    const show = (i) => {
      idx = (i + L.length) % L.length;
      const d = L[idx];
      const go = () => window.neevViewer ? window.neevViewer.show(d) : setTimeout(go, 150);
      go();
      $(".look-figure", lookRoot).style.background = `radial-gradient(80% 70% at 50% 40%, #fff, ${d.bg})`;
      info.innerHTML = `
        <span class="offer-pill">Flat 10% off</span><br>
        <span class="eyebrow">${d.cat}</span>
        <h3>${d.name}</h3>
        <p>${d.note}</p>
        <div>${d.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1.2rem">
          <button class="btn btn-primary" data-add>Add to bag ${icons.bag}</button>
          <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(`Hi Neev Collection! I loved the "${d.name}". Is it available in my size?`)}">Ask on WhatsApp</a>
        </div>
        <div class="look-nav"><button class="round" data-prev aria-label="Previous">←</button><button class="round" data-next aria-label="Next">→</button><span style="align-self:center;color:var(--muted);font-weight:700;font-size:.85rem;margin-left:.4rem">${String(idx + 1).padStart(2, "0")} / ${String(L.length).padStart(2, "0")} · drag to spin</span></div>`;
      $$(".look-thumb", thumbs).forEach((t, j) => t.classList.toggle("active", j === idx));
    };
    lookRoot.addEventListener("click", e => {
      const t = e.target.closest(".look-thumb");
      if (t) show(+t.dataset.i);
      if (e.target.closest("[data-prev]")) show(idx - 1);
      if (e.target.closest("[data-next]")) show(idx + 1);
      if (e.target.closest("[data-add]")) { const d = L[idx]; neevAddToBag({ name: d.name, cat: d.cat, img: `assets/renders/${d.id}.webp`, color: d.bg }); }
    });
    show(0);
  }

  /* ---- Pick a Style (card fan) ---- */
  const fan = $("#fan");
  if (fan) {
    fan.innerHTML = D.categories.map(c => `
      <a class="cat-card" style="--c:${c.color}" href="${c.link ? c.link : c.name === "Custom Stitching" ? "stitching.html" : "collection.html#" + c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}">
        <div class="shine"></div>
        <h3>${c.name.split(" ").join("<br>")}</h3>
        <div class="photo" style="background:#fff">${c.still ? still(c.still, c.name) : `<img src="${c.img}" alt="${c.name}" loading="lazy">`}</div>
        <span class="sub">${c.sub}</span><span class="go">→</span>
      </a>`).join("");
    // drag to scroll
    let down = false, sx = 0, sl = 0, moved = false;
    fan.addEventListener("pointerdown", e => { down = true; moved = false; sx = e.clientX; sl = fan.scrollLeft; });
    addEventListener("pointerup", () => { down = false; fan.classList.remove("drag"); });
    fan.addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; fan.classList.add("drag"); }
      fan.scrollLeft = sl - dx;
    });
    fan.addEventListener("click", e => { if (moved) e.preventDefault(); }, true);
    $$(".cat-card", fan).forEach(card => card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) / r.width * 100 + "%");
      card.style.setProperty("--my", (e.clientY - r.top) / r.height * 100 + "%");
    }));
    $("[data-fan-prev]")?.addEventListener("click", () => fan.scrollBy({ left: -300, behavior: "smooth" }));
    $("[data-fan-next]")?.addEventListener("click", () => fan.scrollBy({ left: 300, behavior: "smooth" }));
  }

  /* ---- Coverflow (Instagram in motion) ---- */
  const cf = $("#coverflow");
  if (cf) {
    cf.innerHTML = D.posts.map(p => `
      <div class="cf-item" data-url="${p.url}" role="button" tabindex="0" aria-label="${p.title}">
        <img src="${p.img}" alt="${p.title}" loading="lazy">
        <div class="story-bar"><i></i></div>
        <div class="bar"><img src="assets/img/logo.jpg" alt="">neevcollection_</div>
        <div class="meta"><small>Neev Collection</small>${p.title}<div class="price-tag"><span class="mini">View post</span><span class="mini alt">@neevcollection_</span></div></div>
      </div>`).join("");
    const items = $$(".cf-item", cf);
    let cur = 2;
    const layout = () => {
      const w = innerWidth < 640 ? 150 : 230;
      items.forEach((el, i) => {
        const d = i - cur, a = Math.abs(d);
        el.style.transform = d === 0 ? "none" : `translateX(${d * w}px) translateZ(${-a * 160}px) rotateY(${d > 0 ? -38 : 38}deg)`;
        el.style.zIndex = 100 - a;
        el.style.opacity = a > 3 ? 0 : 1;
        el.style.filter = d === 0 ? "none" : `brightness(${.55 - a * .06})`;
        el.style.pointerEvents = a > 3 ? "none" : "auto";
        el.classList.toggle("cur", d === 0);
      });
      const bg = $(".motion-bg");
      if (bg) bg.style.backgroundImage = `url(${D.posts[cur].img})`;
    };
    const go = (i) => { cur = Math.max(0, Math.min(items.length - 1, i)); layout(); };
    items.forEach((el, i) => {
      const act = () => (i === cur ? open(el.dataset.url, "_blank", "noopener") : go(i));
      el.addEventListener("click", act);
      el.addEventListener("keydown", e => { if (e.key === "Enter") act(); });
    });
    $("[data-cf-prev]").onclick = () => go(cur - 1);
    $("[data-cf-next]").onclick = () => go(cur + 1);
    let tx = null;
    cf.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
    cf.addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); tx = null; });
    let auto = setInterval(() => go(cur === items.length - 1 ? 0 : cur + 1), 4200);
    cf.addEventListener("pointerenter", () => clearInterval(auto));
    addEventListener("resize", layout);
    layout();
  }

  /* ---- Runway (Try the Look intro) ---- */
  const rw = $("#runway");
  if (rw) {
    const figs = D.dresses.map(d => `<figure style="background:${d.bg}">${still(d.id, d.name)}</figure>`).join("");
    rw.innerHTML = `<div class="runway-track">${figs}${figs}</div>`;
  }

  /* ---- Feel the drape (crossfading 3D renders) ---- */
  const dm = $("#drapeMedia");
  if (dm) {
    const ids = ["rose-zari", "white-chikan", "teal-suit", "mustard-anarkali", "pink-floral"];
    dm.insertAdjacentHTML("afterbegin", ids.map((id, i) => `<div class="drape-slide${i === 0 ? " on" : ""}" style="background:radial-gradient(70% 80% at 50% 45%,#fff,${dressById[id].bg})">${still(id)}</div>`).join(""));
    const sl = $$(".drape-slide", dm); let k = 0;
    setInterval(() => { sl[k].classList.remove("on"); k = (k + 1) % sl.length; sl[k].classList.add("on"); }, 3200);
  }
  $$("[data-drape-still]").forEach(el => { const d = dressById[el.dataset.drapeStill]; el.style.background = d.bg; el.innerHTML = still(d.id, d.name); });

  /* ---- In motion reel strip ---- */
  const reels = $("#reels");
  if (reels) {
    const list = D.posts.map(p => ({ img: p.img, title: p.title, url: p.url }));
    reels.innerHTML = list.map(r => `<a class="reel" href="${r.url}" target="_blank" rel="noopener"><img src="${r.img}" alt="${r.title}" loading="lazy"><span>${r.title}</span></a>`).join("");
  }

  /* ---- Reviews ---- */
  const q = $("#quotes");
  if (q) {
    q.innerHTML = D.reviews.map((r, i) => `<div class="quote reveal reveal-d${i + 1}">${r.text}<small>★★★★★ · ${r.by}</small></div>`).join("");
    window.neevReveal(q);
  }

  /* ---- Weave designer UI (3D part lives in scenes.js) ---- */
  const des = $("#designer");
  if (des) {
    const state = { garment: "Kurti", color: null, neck: "Round", sleeve: "3/4th" };
    const sw = $("#swatches", des);
    sw.innerHTML = D.dresses.map((r, i) => `<button class="swatch${i === 0 ? " active" : ""}" style="background:url(assets/fabrics/${r.body.file}.jpg) center/180% no-repeat" data-i="${i}" aria-label="${r.name} fabric" title="${r.name}"></button>`).join("");
    state.color = D.dresses[0];
    const upd = () => {
      $("#designSummary").textContent = `${state.garment} in the ${state.color.name} fabric · ${state.neck} neck · ${state.sleeve} sleeves`;
      window.dispatchEvent(new CustomEvent("neev:weave", { detail: state.color }));
    };
    des.addEventListener("click", e => {
      const s = e.target.closest(".swatch");
      if (s) { $$(".swatch", des).forEach(x => x.classList.remove("active")); s.classList.add("active"); state.color = D.dresses[+s.dataset.i]; upd(); }
      const o = e.target.closest(".opt");
      if (o) { $$(`.opt[data-k="${o.dataset.k}"]`, des).forEach(x => x.classList.remove("active")); o.classList.add("active"); state[o.dataset.k] = o.dataset.v; upd(); }
      if (e.target.closest("[data-design-add]")) neevAddToBag({ name: `Custom ${state.garment}`, detail: `${state.color.name} fabric, ${state.neck} neck, ${state.sleeve} sleeves`, img: `assets/fabrics/${state.color.body.file}.jpg`, color: state.color.bg });
      if (e.target.closest("[data-design-wa]")) open(waLink(`Hi Neev Collection! I'd like a custom-stitched ${state.garment}:\n• Fabric like: ${state.color.name}\n• Neck: ${state.neck}\n• Sleeves: ${state.sleeve}\n\nCan you help?`), "_blank", "noopener");
    });
    upd();
  }

  /* =========================================================
     COLLECTION PAGE
     ========================================================= */
  const grid = $("#productGrid");
  if (grid) {
    const all = D.dresses.map(d => ({ id: d.id, name: d.name, cat: d.cat, note: d.note, bg: d.bg, post: d.post, offer: "10% off" }));
    const cats = ["All", "Kurtis", "Co-ord Sets", "3 Piece Suits", "Designer Dresses"];
    const chips = $("#gridChips");
    chips.innerHTML = cats.map((c, i) => `<button class="chip${i === 0 ? " active" : ""}" data-c="${c}">${c}</button>`).join("");
    const draw = (c) => {
      const list = c === "All" ? all : all.filter(p => p.cat === c);
      grid.innerHTML = list.map((p, i) => `
        <article class="p-card reveal" style="transition-delay:${(i % 4) * .06}s">
          <div class="ph" style="--s:${p.bg};background:radial-gradient(80% 70% at 50% 40%,#fff,${p.bg})">
            ${still(p.id, p.name)}
            <span class="badge">${p.cat}</span>
            ${p.offer ? `<span class="badge hot">${p.offer}</span>` : ""}
          </div>
          <div class="body">
            <h3>${p.name}</h3>
            <p>${p.note}</p>
            <div class="acts">
              <button class="btn btn-primary" data-add="${all.indexOf(p)}">Add to bag</button>
              <a class="btn btn-ghost" href="${waLink(`Hi Neev Collection! Is the "${p.name}" available?`)}" target="_blank" rel="noopener">Ask</a>
              <a class="btn btn-ghost" href="${p.post}" target="_blank" rel="noopener" aria-label="See on Instagram" style="flex:0 0 auto">IG</a>
            </div>
          </div>
        </article>`).join("") || `<p class="lede">New pieces in this category arrive often. <a href="${waLink("Hi! What's new in " + c + "?")}" style="color:var(--rani);font-weight:800">Ask us on WhatsApp</a>.</p>`;
      window.neevReveal(grid);
      neevTilt(".p-card", 6);
    };
    chips.addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", chips).forEach(x => x.classList.toggle("active", x === b));
      draw(b.dataset.c);
    });
    grid.addEventListener("click", e => {
      const b = e.target.closest("[data-add]"); if (!b) return;
      const p = all[+b.dataset.add];
      neevAddToBag({ name: p.name, cat: p.cat, img: `assets/renders/${p.id}.webp`, color: p.bg });
    });
    const hash = decodeURIComponent(location.hash.slice(1));
    const fromHash = cats.find(c => c.toLowerCase().replace(/[^a-z0-9]+/g, "-") === hash);
    if (fromHash) { $$(".chip", chips).forEach(x => x.classList.toggle("active", x.dataset.c === fromHash)); draw(fromHash); }
    else draw("All");
  }

  /* =========================================================
     IG grid (about page)
     ========================================================= */
  const ig = $("#igGrid");
  if (ig) {
    ig.innerHTML = D.posts.map(p => `<a href="${p.url}" target="_blank" rel="noopener" aria-label="${p.title} on Instagram"><img src="${p.img}" alt="${p.title}" loading="lazy"></a>`).join("");
  }

  /* =========================================================
     CONTACT PAGE
     ========================================================= */
  const form = $("#contactForm");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(form);
      const name = (f.get("name") || "").toString().trim();
      const phone = (f.get("phone") || "").toString().trim();
      if (!name || !phone) { showToast("Please add your name and phone number"); return; }
      const lines = [
        `Hi Neev Collection! 👋`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Looking for: ${f.get("interest")}`,
        f.get("visit") ? `Preferred visit: ${f.get("visit")}` : "",
        f.get("message") ? `\n${f.get("message")}` : ""
      ].filter(Boolean);
      open(waLink(lines.join("\n")), "_blank", "noopener");
      showToast("Opening WhatsApp with your message…");
    });
    const bag = getBag();
    if (bag.length) {
      const m = form.querySelector("[name=message]");
      m.value = `I'm interested in: ${bag.map(b => b.name).join(", ")}`;
    }
  }

  /* footer year etc. done; tilt any marked elements */
  neevTilt("[data-tilt]", 8);
})();
