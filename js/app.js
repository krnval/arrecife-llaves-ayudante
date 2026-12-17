/* Arrecife Llaves · demo del ayudante (todo inventado, todo en el navegador) */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion.matches ? 0 : ms));

  /* ---------- toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 3800);
  }

  /* ---------- llave que se talla ---------- */
  function cutKey() {
    const done = $("#cutRect");
    const todo = $("#todoRect");
    const cutter = $("#cutter");
    if (!done || !todo || !cutter) return;
    const start = 150, end = 400;
    const setX = (x) => {
      done.setAttribute("width", String(x));
      todo.setAttribute("x", String(x));
      todo.setAttribute("width", String(420 - x));
      cutter.setAttribute("transform", `translate(${x} 0)`);
    };
    if (reduceMotion.matches) { setX(420); return; }
    setX(start);
    cutter.setAttribute("opacity", "1");
    const t0 = performance.now() + 350;
    const dur = 2300;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    function frame(now) {
      if (reduceMotion.matches) { setX(420); cutter.setAttribute("opacity", "0"); return; }
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      setX(start + (end - start) * ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else { setX(420); cutter.setAttribute("opacity", "0"); }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- stock compartido ---------- */
  const INITIAL = [
    { id: "ibiza", cod: "[COD-05]", name: "Llave Seat Ibiza 6J", short: "Seat Ibiza 6J", cajon: "A-05", qty: 3, min: 2, prov: "[PROVEEDOR 1]", pack: 3 },
    { id: "corsa", cod: "[COD-01]", name: "Llave Opel Corsa D, mando 3 botones", short: "Opel Corsa D", cajon: "A-03", qty: 0, min: 2, prov: "[PROVEEDOR 1]", pack: 3 },
    { id: "yaris", cod: "[COD-03]", name: "Llave Toyota Yaris con transponder", short: "Toyota Yaris", cajon: "A-07", qty: 1, min: 2, prov: "[PROVEEDOR 1]", pack: 2 },
    { id: "clio", cod: "[COD-02]", name: "Carcasa Renault Clio 2 botones", short: "Carcasa Clio", cajon: "B-11", qty: 1, min: 3, prov: "[PROVEEDOR 2]", pack: 3 },
    { id: "pila", cod: "[COD-04]", name: "Pila CR2032", short: "Pila CR2032", cajon: "C-01", qty: 4, min: 10, prov: "[PROVEEDOR 2]", pack: 10 },
    { id: "p208", cod: "[COD-06]", name: "Mando Peugeot 208, 3 botones", short: "Mando Peugeot 208", cajon: "A-09", qty: 2, min: 2, prov: "[PROVEEDOR 1]", pack: 2 },
    { id: "punto", cod: "[COD-07]", name: "Llave plana Fiat Punto", short: "Fiat Punto", cajon: "B-02", qty: 6, min: 2, prov: "[PROVEEDOR 2]", pack: 5 },
    { id: "id48", cod: "[COD-08]", name: "Transponder ID48", short: "Transponder ID48", cajon: "C-04", qty: 12, min: 5, prov: "[PROVEEDOR 2]", pack: 10 },
  ];
  let stock = INITIAL.map((x) => ({ ...x }));
  const byId = (id) => stock.find((s) => s.id === id);
  const status = (s) => (s.qty < s.min ? "pedir" : s.qty === s.min ? "justa" : "bien");
  const statusLabel = { pedir: "Pedir", justa: "Justa", bien: "Bien" };
  const listeners = [];
  const onStock = (fn) => listeners.push(fn);
  const changed = (flashIds = []) => listeners.forEach((fn) => fn(flashIds));

  /* ---------- pestañas (llavero) ---------- */
  const tabs = $$('[role="tab"]');
  function selectTab(tab, focus = false) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    if (tab.dataset.key === "wa") requestAnimationFrame(() => draftText.dispatchEvent(new Event("refit")));
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", (e) => {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });
  const goTab = (key) => selectTab(tabs.find((t) => t.dataset.key === key));

  /* ---------- WhatsApp ---------- */
  const chats = [
    {
      id: "juan", who: "Juan M.", when: "9:40",
      msg: "Buenas, ¿tenéis llave para un Seat Ibiza del 2012? Se me ha perdido la única que tenía.",
      drafts() {
        const s = byId("ibiza");
        if (s.qty > 0) {
          return [
            `¡Hola Juan! Sí, tenemos llave para el Seat Ibiza de 2012 (nos quedan ${s.qty}). Hay que traer el coche al taller para programarla y se tarda unos 30-40 minutos. El precio es de [PRECIO] €. ¿Te viene bien mañana por la mañana? Estamos en Argana Alta. ¡Un saludo!`,
            `¡Buenas, Juan! Tranquilo, tenemos la llave del Ibiza en el taller. Tráenos el coche cuando puedas y te la hacemos en el momento (unos 30-40 min). Sale por [PRECIO] €. ¿Cuándo te viene mejor?`,
          ];
        }
        return [
          `¡Hola Juan! Ahora mismo no nos queda llave del Seat Ibiza, pero la pedimos hoy y nos llega en [DÍAS] días. Cuando la tengamos te avisamos y traes el coche para programarla (unos 30-40 min). El precio es de [PRECIO] €. ¿Te la pedimos?`,
          `¡Buenas, Juan! Se nos ha acabado la del Ibiza, pero la encargamos ya. En cuanto llegue te escribimos y te la hacemos en el momento. ¿Te parece?`,
        ];
      },
      short() {
        return byId("ibiza").qty > 0
          ? "¡Hola Juan! Sí, la tenemos. Trae el coche y te la hacemos en unos 30-40 min, [PRECIO] €. ¿Mañana por la mañana?"
          : "¡Hola Juan! Nos llega en [DÍAS] días. ¿Te la pedimos y te avisamos?";
      },
      sources() {
        const s = byId("ibiza");
        return [`Stock de Sage: ${s.name.toUpperCase()}, quedan ${s.qty}`, "Ficha del taller: dirección"];
      },
    },
    {
      id: "flota", who: "Empresa · furgonetas", when: "10:05",
      msg: "Buenos días. ¿Nos podéis mandar en A4 la factura del arreglo de la semana pasada? Gracias.",
      drafts: () => [
        "Buenos días. Claro: os la preparamos en Sage y os la enviamos hoy por la tarde en PDF, en A4. Si necesitáis que vaya a otro correo, decídnoslo. Un saludo.",
        "Buenos días. Sin problema, hoy mismo os mandamos la factura en A4. Un saludo y gracias a vosotros.",
      ],
      short: () => "Buenos días. Hoy por la tarde os la mandamos en PDF. Un saludo.",
      sources: () => ["Ventas de Sage: factura de la semana pasada", "Ficha del cliente: empresa"],
    },
    {
      id: "carmen", who: "Carmen R.", when: "10:22",
      msg: "Hola, ¿a qué hora cerráis hoy?",
      drafts: () => [
        "¡Hola Carmen! Hoy cerramos a las [HORA]. Si vienes justa de tiempo, avísanos y te esperamos un momento. ¡Un saludo!",
        "¡Hola Carmen! Abrimos hasta las [HORA]. ¿Necesitas algo? Así te lo vamos preparando.",
      ],
      short: () => "¡Hola Carmen! Hasta las [HORA].",
      sources: () => ["Ficha del taller: horario"],
    },
  ];
  const chatState = Object.fromEntries(chats.map((c) => [c.id, { variant: 0, sent: null, edited: false }]));
  let activeChat = chats[0];

  const chatsEl = $("#chats");
  const convoEl = $("#convo");
  const draftBox = $("#draft");
  const draftText = $("#draft-text");
  const sourcesEl = $("#draft-sources");
  const sentNote = $("#sent-note");

  function renderChats() {
    chatsEl.innerHTML = "";
    chats.forEach((c) => {
      const st = chatState[c.id];
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.className = "chat-btn";
      b.type = "button";
      b.setAttribute("aria-pressed", String(c === activeChat));
      b.innerHTML = `<span class="who"></span><span class="when"></span><span class="last"></span><span class="state ${st.sent ? "done" : ""}">${st.sent ? "Contestado por mamá" : "Borrador listo"}</span>`;
      $(".who", b).textContent = c.who;
      $(".when", b).textContent = c.when;
      $(".last", b).textContent = st.sent || c.msg;
      b.addEventListener("click", () => { activeChat = c; renderChats(); renderConvo(); });
      li.append(b);
      chatsEl.append(li);
    });
  }

  function bubble(text, out, time) {
    const d = document.createElement("div");
    d.className = "bubble " + (out ? "bubble--out" : "bubble--in");
    d.textContent = text;
    const s = document.createElement("small");
    s.textContent = out ? `${time} · enviado` : time;
    d.append(s);
    return d;
  }

  function renderConvo() {
    const c = activeChat;
    const st = chatState[c.id];
    convoEl.innerHTML = "";
    convoEl.append(bubble(c.msg, false, c.when));
    if (st.sent) convoEl.append(bubble(st.sent, true, "ahora"));
    draftBox.hidden = !!st.sent;
    sentNote.textContent = "";
    if (!st.sent) {
      const list = c.drafts();
      draftText.value = list[st.variant % list.length];
      st.edited = false;
      requestAnimationFrame(fit);
      sourcesEl.innerHTML = "";
      c.sources().forEach((t) => { const s = document.createElement("span"); s.textContent = t; sourcesEl.append(s); });
    }
  }

  async function think(fn) {
    draftBox.classList.add("is-thinking");
    draftBox.setAttribute("aria-busy", "true");
    await wait(650);
    fn();
    draftBox.classList.remove("is-thinking");
    draftBox.removeAttribute("aria-busy");
  }

  const fit = () => { draftText.style.height = "auto"; draftText.style.height = draftText.scrollHeight + 4 + "px"; };
  window.addEventListener("resize", fit);
  draftText.addEventListener("refit", fit);
  draftText.addEventListener("input", () => { chatState[activeChat.id].edited = true; fit(); });
  $("#other").addEventListener("click", () => think(() => {
    const st = chatState[activeChat.id];
    st.variant += 1;
    renderConvo();
  }));
  $("#shorter").addEventListener("click", () => think(() => { draftText.value = activeChat.short(); fit(); }));
  $("#send").addEventListener("click", () => {
    const text = draftText.value.trim();
    if (!text) { draftText.focus(); toast("El borrador está vacío: escribe algo o pulsa «Escribir otra»."); return; }
    chatState[activeChat.id].sent = text;
    renderChats();
    renderConvo();
    sentNote.textContent = "";
    toast("Enviado. En la vida real saldría del WhatsApp del taller.");
    const next = chats.find((c) => !chatState[c.id].sent);
    if (next) setTimeout(() => { activeChat = next; renderChats(); renderConvo(); }, reduceMotion.matches ? 0 : 1400);
  });

  onStock(() => {   // si cambia el stock, el borrador de la llave se actualiza solo
    const st = chatState[activeChat.id];
    if (activeChat.id === "juan" && !st.sent && !st.edited) renderConvo();
  });

  /* ---------- Stock ---------- */
  const listEl = $("#stock-list");
  const searchEl = $("#search");
  const shopEl = $("#shopping");
  const saleName = $("#sale-name");
  const saleQueue = ["ibiza", "p208", "punto", "ibiza", "id48", "yaris"];
  let saleIdx = 0;
  let prevShop = new Set();

  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function renderStock(flash = []) {
    const q = norm(searchEl.value.trim());
    const rows = stock.filter((s) => !q || norm(s.name + " " + s.cajon).includes(q));
    listEl.innerHTML = "";
    if (!rows.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = `No hay ninguna llave que se llame «${searchEl.value.trim()}». Probad con «Ibiza» o «pila».`;
      listEl.append(li);
    }
    rows.forEach((s) => {
      const k = status(s);
      const li = document.createElement("li");
      li.className = "item" + (flash.includes(s.id) ? " is-flash" : "");
      li.innerHTML = `<span class="item-name"></span>
        <span class="item-meta"><span>Cajón ${s.cajon}</span><span>Mínimo ${s.min}</span><span>${s.cod}</span></span>
        <span class="item-count"><span class="counter count--${k}" aria-label="Quedan ${s.qty}">${s.qty}</span><span class="chip chip--${k}">${statusLabel[k]}</span></span>`;
      $(".item-name", li).textContent = s.name;
      listEl.append(li);
      if (flash.includes(s.id)) setTimeout(() => li.classList.remove("is-flash"), 1600);
    });

    // lista de la compra
    const need = stock.filter((s) => s.qty < s.min);
    shopEl.innerHTML = "";
    if (!need.length) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent = "No falta nada. ¡Bien!";
      shopEl.append(li);
    }
    const now = new Set();
    need.forEach((s) => {
      const amount = Math.max(s.pack, s.min - s.qty);
      const li = document.createElement("li");
      if (!prevShop.has(s.id)) li.className = "is-new";
      li.innerHTML = `<span></span><span>×${amount}</span>`;
      li.firstChild.textContent = s.short;
      shopEl.append(li);
      now.add(s.id);
    });
    prevShop = now;
    saleName.textContent = byId(saleQueue[saleIdx % saleQueue.length]).name;
  }

  searchEl.addEventListener("input", () => renderStock());
  $("#sell").addEventListener("click", () => {
    const s = byId(saleQueue[saleIdx % saleQueue.length]);
    saleIdx += 1;
    if (s.qty === 0) { toast(`No queda ${s.short}: en Sage saldría sin stock. Está en la lista de la compra.`); renderStock([s.id]); return; }
    const before = status(s);
    s.qty -= 1;
    const after = status(s);
    searchEl.value = "";
    changed([s.id]);
    if (after === "pedir" && before !== "pedir") toast(`${s.short}: quedan ${s.qty}. Apuntada en la lista de la compra.`);
    else toast(`Cobrado en Sage: ${s.short}. Quedan ${s.qty}.`);
  });
  $("#reset").addEventListener("click", () => {
    stock = INITIAL.map((x) => ({ ...x }));
    saleIdx = 0;
    prevShop = new Set(stock.filter((s) => s.qty < s.min).map((s) => s.id));
    Object.values(chatState).forEach((st) => { st.sent = null; st.variant = 0; });
    resetInvoice();
    changed();
    renderChats();
    renderConvo();
    toast("Todo vuelve al ejemplo inicial.");
  });
  onStock((ids) => renderStock(ids));

  /* ---------- Facturas ---------- */
  const INVOICE = [
    { raw: "OPL-CRS-D3B  LLAVE CORSA D 3B", n: 3, to: "corsa" },
    { raw: "TOY-YAR-TR  LLAVE YARIS TRP", n: 2, to: "yaris" },
    { raw: "CR2032-BL10  PILA LITIO BL10", n: 1, to: "pila", doubt: 10 },
    { raw: "RNO-CLI-C2  CARCASA CLIO 2B", n: 3, to: "clio" },
  ];
  const invLines = $("#inv-lines");
  const matchesEl = $("#matches");
  const readBtn = $("#read");
  const approveBtn = $("#approve");
  const factStatus = $("#fact-status");
  const factHint = $("#fact-hint");
  const invoiceEl = $("#invoice");
  let factQty = {};
  let doubtOpen = false;
  let imported = false;

  function drawInvoice() {
    invLines.innerHTML = "";
    INVOICE.forEach((l) => {
      const li = document.createElement("li");
      li.innerHTML = "<span></span><span></span>";
      li.firstChild.textContent = l.raw;
      li.lastChild.textContent = "x" + l.n;
      invLines.append(li);
    });
  }

  function resetInvoice() {
    factQty = {};
    doubtOpen = false;
    imported = false;
    matchesEl.innerHTML = "";
    factStatus.textContent = "";
    factHint.hidden = false;
    readBtn.disabled = false;
    readBtn.textContent = "Leer la factura";
    approveBtn.disabled = true;
    drawInvoice();
  }

  function matchRow(l) {
    const s = byId(l.to);
    const li = document.createElement("li");
    li.className = "match" + (l.doubt ? " is-doubt" : "");
    li.innerHTML = `<span class="from"></span><span class="to"></span><span class="qty"></span>`;
    $(".from", li).textContent = "En la factura: " + l.raw.split("  ")[1] + " ×" + l.n;
    $(".to", li).textContent = "En Sage: " + s.name;
    $(".qty", li).textContent = "+" + (l.doubt ? "?" : l.n);
    if (l.doubt) {
      const d = document.createElement("div");
      d.className = "doubt";
      d.innerHTML = `<p>Viene en blíster de 10. ¿Sumo 10 pilas?</p><div class="row"><button class="btn btn--small" type="button">Sí, son 10</button><button class="btn btn--light btn--small btn--plain" type="button">No, es 1</button></div>`;
      const [yes, no] = $$("button", d);
      const decide = (n) => {
        factQty[l.to] = n;
        doubtOpen = false;
        li.classList.remove("is-doubt");
        $(".qty", li).textContent = "+" + n;
        d.remove();
        approveBtn.disabled = false;
        factStatus.textContent = n === 10 ? "Apuntado: la próxima vez sabrá que «PILA LITIO BL10» son 10 pilas." : "Apuntado como 1 unidad.";
        approveBtn.focus();
      };
      yes.addEventListener("click", () => decide(10));
      no.addEventListener("click", () => decide(1));
      li.append(d);
    } else {
      factQty[l.to] = l.n;
    }
    return li;
  }

  readBtn.addEventListener("click", async () => {
    if (imported) { resetInvoice(); return; }
    readBtn.disabled = true;
    factHint.hidden = true;
    matchesEl.innerHTML = "";
    factStatus.textContent = "Leyendo la factura en el ordenador del taller…";
    invoiceEl.classList.add("is-scanning");
    const lis = $$("li", invLines);
    for (let i = 0; i < INVOICE.length; i++) {
      await wait(700);
      lis[i].classList.add("is-read");
      matchesEl.append(matchRow(INVOICE[i]));
      if (INVOICE[i].doubt) doubtOpen = true;
    }
    invoiceEl.classList.remove("is-scanning");
    factStatus.textContent = doubtOpen ? "Hay una línea en naranja: la IA no lo tiene claro y pregunta." : "";
    if (!doubtOpen) approveBtn.disabled = false;
  });

  approveBtn.addEventListener("click", () => {
    if (doubtOpen) return;
    const ids = Object.keys(factQty);
    ids.forEach((id) => { byId(id).qty += factQty[id]; });
    imported = true;
    approveBtn.disabled = true;
    readBtn.disabled = false;
    readBtn.textContent = "Leer otra vez";
    factStatus.textContent = "Listo: compra preparada para importar en Sage. El stock ha subido.";
    changed(ids);
    toast("Stock actualizado. Miradlo en la llave «Stock».");
  });

  /* ---------- lo que necesito (se guarda en el móvil) ---------- */
  const KEY = "arrecife-necesito";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) { saved = {}; }
  $$("[data-need]").forEach((box) => {
    box.checked = !!saved[box.dataset.need];
    box.addEventListener("change", () => {
      saved[box.dataset.need] = box.checked;
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (_) { /* modo privado */ }
    });
  });

  /* ---------- respuesta por WhatsApp con lo marcado ---------- */
  const labels = { pc: "lo del ordenador", sage: "la versión de Sage", articulos: "lo de los artículos", facturas: "las facturas de ejemplo", wa: "lo del WhatsApp" };
  $("#reply").addEventListener("click", (e) => {
    const done = Object.keys(labels).filter((k) => saved[k]).map((k) => labels[k]);
    let msg = "Romelio, he visto lo del ayudante del taller. ";
    if (done.length) msg += "Ya tengo " + done.join(", ") + ". ";
    e.currentTarget.href = "https://wa.me/?text=" + encodeURIComponent(msg);
  });

  /* ---------- arranque ---------- */
  drawInvoice();
  prevShop = new Set(stock.filter((s) => s.qty < s.min).map((s) => s.id));
  renderStock();
  renderChats();
  renderConvo();
  const keyFig = document.querySelector(".hero-key");
  if ("IntersectionObserver" in window && keyFig && !reduceMotion.matches) {
    $("#cutRect").setAttribute("width", "150");
    $("#todoRect").setAttribute("x", "150");
    $("#todoRect").setAttribute("width", "270");
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); cutKey(); }
    }, { threshold: 0.6 });
    io.observe(keyFig);
  } else {
    cutKey();
  }
})();
