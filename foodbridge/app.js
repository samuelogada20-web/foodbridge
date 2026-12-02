(() => {
  const KEY = "foodbridge-v1", $ = s => document.querySelector(s), H = 36e5;
  const seed = () => { const n = Date.now(); return {
    rescued: 12480,
    items: [
      {id:1,who:"Sunrise Bakery",what:"Unsold bread loaves and pastries",cat:"Bakery",qty:24,total:24,exp:n+1.5*H,posted:n},
      {id:2,who:"Mama Put Kitchen",what:"Jollof rice and chicken portions",cat:"Cooked meals",qty:30,total:40,exp:n+2.5*H,posted:n},
      {id:3,who:"Greenfield Market",what:"Ripe tomatoes, peppers and plantain",cat:"Produce",qty:15,total:15,exp:n+6*H,posted:n},
      {id:4,who:"City Hotel Canteen",what:"Buffet vegetable stew and rice",cat:"Cooked meals",qty:50,total:60,exp:n+.75*H,posted:n},
      {id:5,who:"QuickMart",what:"Packaged noodles near best-before date",cat:"Groceries",qty:40,total:40,exp:n+8*H,posted:n}
    ]}; };
  let state; try { state = JSON.parse(localStorage.getItem(KEY)) } catch {}
  state = state || seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {} };
  let filter = "all", shown = 0;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const left = ms => { const m = Math.max(0, Math.floor(ms/6e4)); return m >= 60 ? `${Math.floor(m/60)}h ${m%60}m left` : `${m} min left`; };
  const toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };

  function stats() {
    const target = state.rescued;
    const step = () => { shown += Math.max(1, Math.ceil((target - shown) / 12)); if (shown > target) shown = target;
      $("#meals").textContent = shown.toLocaleString(); if (shown < target) requestAnimationFrame(step); };
    step();
    $("#kg").textContent = Math.round(target * .45).toLocaleString();
    $("#co2").textContent = Math.round(target * 1.9).toLocaleString();
  }

  function render() {
    const now = Date.now();
    state.items = state.items.filter(i => i.exp > now);
    const items = state.items.filter(i => filter === "all" || i.cat === filter).sort((a,b) => a.exp - b.exp);
    $("#empty").hidden = items.length > 0;
    $("#list").innerHTML = items.map(i => {
      const ms = i.exp - now, urgent = ms < H;
      return `<article class="card" data-id="${i.id}">
        <h3>${esc(i.what)}</h3><p class="who">${esc(i.who)} · ${esc(i.cat)}</p>
        <div class="bar" aria-hidden="true"><i style="width:${(i.qty/i.total)*100}%"></i></div>
        <div class="meta"><span>${i.qty} of ${i.total} left</span><span class="left ${urgent?"urgent":""}">${left(ms)}</span></div>
        ${i.code ? `<div class="code">Your pickup code: ${i.code}</div>` : ""}
        <button class="btn claim" ${i.qty<1?"disabled":""}>${i.qty<1?"All claimed":"Claim 1 portion"}</button></article>`;
    }).join("");
  }

  $("#list").addEventListener("click", e => {
    if (!e.target.classList.contains("claim")) return;
    const item = state.items.find(i => i.id == e.target.closest(".card").dataset.id);
    if (!item || item.qty < 1) return;
    item.qty--; state.rescued++; item.code = item.code || "FB-" + Math.random().toString(36).slice(2,6).toUpperCase();
    save(); stats(); render(); toast("Claimed. Show your pickup code at the door.");
  });
  document.querySelector(".filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c === b));
    filter = b.dataset.f; render();
  });
  $("#form").addEventListener("submit", e => {
    e.preventDefault(); const f = new FormData(e.target), qty = +f.get("qty");
    state.items.push({id:Date.now(),who:f.get("who").trim(),what:f.get("what").trim(),cat:f.get("cat"),qty,total:qty,exp:Date.now()+ +f.get("hrs")*H,posted:Date.now()});
    save(); render(); e.target.reset(); toast("Posted. People nearby can claim it now.");
    $("#board").scrollIntoView({behavior:"smooth"});
  });

  stats(); render(); setInterval(render, 30000);
})();
