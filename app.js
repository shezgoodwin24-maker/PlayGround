(() => {
  const ITEMS = {
    bread: { name: 'Rye bread', icon: '🥖', price: 4, cost: 2, desc: 'Still warm from the oven' },
    herbs: { name: 'Moonwort herbs', icon: '🌿', price: 7, cost: 4, desc: 'For poultices & potions' },
    candle: { name: 'Tallow candle', icon: '🕯️', price: 5, cost: 2, desc: 'A little light goes far' },
    potion: { name: 'Healing draught', icon: '⚗️', price: 12, cost: 7, desc: 'Bitter, but it works' },
    wool: { name: 'Wool cloth', icon: '🧶', price: 9, cost: 5, desc: 'Spun in the west fields' },
    iron: { name: 'Iron nails', icon: '⛓️', price: 8, cost: 4, desc: 'Useful for almost anything' },
    cheese: { name: 'Goat cheese', icon: '🧀', price: 6, cost: 3, desc: 'Sharp and rather lovely' },
    charm: { name: 'Carved charm', icon: '🪵', price: 10, cost: 6, desc: 'A small bit of good luck' },
    bandage: { name: 'Linen bandage', icon: '🩹', price: 6, cost: 3, desc: 'Clean linen, neatly rolled' },
    ore: { name: 'Copper ore', icon: '🪨', price: 9, cost: 5, desc: 'A find from the old quarry' }
  };
  const FACTIONS = [
    { id: 'charter', name: 'Crown Charter', title: 'The reeve & crown', icon: '♛', color: '#b18b52', tint: '#f6f0e5', blurb: 'Order, honest trade, and taxes paid.' },
    { id: 'greenward', name: 'Greenward Circle', title: 'Keepers of the wild', icon: '♣', color: '#6f936c', tint: '#edf4eb', blurb: 'Herbalists, hunters, and hedge-folk.' },
    { id: 'lantern', name: 'Lantern Guild', title: 'Craft & company', icon: '✣', color: '#798eaa', tint: '#eff2f7', blurb: 'Artisans who keep the town alight.' },
    { id: 'wayfarers', name: 'Wayfarers', title: 'Roadside fellowship', icon: '✦', color: '#ad7761', tint: '#f6eeea', blurb: 'Travelers, healers, and kind souls.' }
  ];
  const PEOPLE = [
    { name: 'Mara the Miller', role: 'Miller · has flour on her sleeves', face: '👩‍🌾', faction: 'charter', items: ['candle','bread','cheese'], line: 'The mill is a lonely place after dusk.' },
    { name: 'Brother Alden', role: 'Abbey scribe · quiet as snowfall', face: '🧔🏻', faction: 'wayfarers', items: ['candle','herbs','bandage'], line: 'The infirmary shelves are looking bare.' },
    { name: 'Pip Underbough', role: 'Apprentice · pockets full of twine', face: '🧒', faction: 'lantern', items: ['charm','bread','candle'], line: 'One day I shall make something grand.' },
    { name: 'Tilda Reed', role: 'Hedge-witch · knows every plant', face: '🧙‍♀️', faction: 'greenward', items: ['herbs','bandage','cheese'], line: 'The woods have been generous this year.' },
    { name: 'Sir Rowan', role: 'Crown courier · mud-spattered boots', face: '🧑🏻‍✈️', faction: 'charter', items: ['iron','bread','potion'], line: 'A long road and a longer list of errands.' },
    { name: 'Bram of the Forge', role: 'Blacksmith · soot in his beard', face: '👨🏽‍🏭', faction: 'lantern', items: ['iron','wool','cheese'], line: 'A good tool is worth its weight in silver.' },
    { name: 'Lysa Farstep', role: 'Peddler · back from the pass', face: '👩🏽‍🦱', faction: 'wayfarers', items: ['potion','wool','charm'], line: 'The road tolls are dear this season.' },
    { name: 'Old Fen', role: 'Forager · smells faintly of pine', face: '👴🏻', faction: 'greenward', items: ['herbs','bread','charm'], line: 'Saw foxfire near the old stones.' },
    { name: 'Nell the Midwife', role: 'Village healer · never sits still', face: '👩🏻‍⚕️', faction: 'wayfarers', items: ['bandage','potion','candle'], line: 'A little kindness can mend more than bones.' },
    { name: 'Reeve Oswin', role: 'Village reeve · polished boots', face: '🧔🏽‍♂️', faction: 'charter', items: ['iron','wool','candle'], line: 'Keep your books tidy and your word tidier.' },
    { name: 'Jory & Jun', role: 'Twin woodcutters · always hungry', face: '🧑🏻‍🤝‍🧑🏽', faction: 'greenward', items: ['bread','cheese','wool'], line: 'We brought a little wood for the hearth.' }
  ];
  const QUEST_TEMPLATES = [
    { id: 'herbs', title: 'A healer’s request', text: 'Bring the Greenward Circle herbs for a poultice.', kind: 'gather', item: 'herbs', target: 2, gold: 13, rep: 'greenward', repGain: 12, icon: '🌿' },
    { id: 'bread', title: 'A meal for the watch', text: 'Sell 2 loaves to the hungry crown watch.', kind: 'sell', item: 'bread', target: 2, gold: 12, rep: 'charter', repGain: 12, icon: '🥖' },
    { id: 'clinic', title: 'Clean linen, please', text: 'Gather 2 bandages for Nell at the clinic.', kind: 'gather', item: 'bandage', target: 2, gold: 15, rep: 'wayfarers', repGain: 14, icon: '🩹' },
    { id: 'trade', title: 'The guild needs hands', text: 'Make 3 sales to local craftsfolk.', kind: 'sales', target: 3, gold: 17, rep: 'lantern', repGain: 14, icon: '✣' },
    { id: 'candle', title: 'Light the chapel', text: 'Sell 2 candles before the next service.', kind: 'sell', item: 'candle', target: 2, gold: 14, rep: 'wayfarers', repGain: 12, icon: '🕯️' },
    { id: 'ore', title: 'A smith’s small favor', text: 'Find 1 copper ore in the old quarry.', kind: 'gather', item: 'ore', target: 1, gold: 16, rep: 'lantern', repGain: 13, icon: '🪨' },
    { id: 'goodwill', title: 'A fair day’s trade', text: 'Serve 3 customers with a smile.', kind: 'sales', target: 3, gold: 12, rep: 'charter', repGain: 12, icon: '♛' },
    { id: 'charm', title: 'A traveler’s token', text: 'Find 1 carved charm for the road.', kind: 'gather', item: 'charm', target: 1, gold: 14, rep: 'greenward', repGain: 13, icon: '🪵' }
  ];
  const freshState = () => ({ day: 1, phase: 'dawn', shuttersOpen: false, gold: 42, renown: 0, stock: { bread: 3, herbs: 2, candle: 3, potion: 1, wool: 2, iron: 2, cheese: 2, charm: 1, bandage: 1, ore: 0 }, factions: { charter: 0, greenward: 0, lantern: 0, wayfarers: 0 }, missions: [], offers: [], sales: 0, gathered: {}, visitors: [], servedToday: 0, nightDone: false, lastNight: '' });
  let state = load();
  let queue = [];
  let activeCustomer = null;
  let toastTimer;
  const $ = (s) => document.querySelector(s);
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem('hearth-hollow-save'));
      if (!saved) return freshState();
      const base = freshState();
      const merged = { ...base, ...saved, stock: { ...base.stock, ...saved.stock }, factions: { ...base.factions, ...saved.factions }, gathered: { ...base.gathered, ...saved.gathered } };
      if (typeof saved.shuttersOpen !== 'boolean') {
        merged.shuttersOpen = merged.phase === 'morning';
        if (merged.phase === 'morning') merged.phase = 'dawn';
        if (merged.phase === 'dawn') merged.shuttersOpen = false;
      }
      return merged;
    } catch { return freshState(); }
  }
  function save() { try { localStorage.setItem('hearth-hollow-save', JSON.stringify(state)); $('#saveStatus').textContent = 'AUTOSAVED TO THIS DEVICE'; } catch {} }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffled(arr) { return [...arr].sort(() => Math.random() - .5); }
  function fmtGold(n) { return Math.max(0, Math.floor(n)); }
  function faction(id) { return FACTIONS.find(f => f.id === id); }
  function rankFor(value) { return value >= 90 ? ['Honored', 90] : value >= 50 ? ['Trusted', 50] : value >= 20 ? ['Known', 20] : ['Stranger', 0]; }
  function todayQueue() { const n = Math.random() < .5 ? 4 : 5; return shuffled(PEOPLE).slice(0, n); }
  function init() {
    if (!Array.isArray(state.missions)) state.missions = [];
    if (!Array.isArray(state.offers) || state.offers.length === 0) state.offers = makeOffers();
    queue = todayQueue();
    render();
    bind();
  }
  function makeOffers() { return shuffled(QUEST_TEMPLATES).slice(0, 3).map((q, i) => ({ ...q, offerId: `${q.id}-${state.day}-${i}`, accepted: false })); }
  function bind() {
    $('#advanceBtn').addEventListener('click', advancePhase);
    $('#callCustomerBtn').addEventListener('click', nextCustomer);
    $('#sceneCustomer').addEventListener('click', nextCustomer);
    $('#restockBtn').addEventListener('click', openRestock);
    $('#missionBoardBtn').addEventListener('click', openBoard);
    $('#soundToggle').addEventListener('click', (e) => { e.currentTarget.classList.toggle('is-muted'); toast(e.currentTarget.classList.contains('is-muted') ? 'The village settles into quiet.' : 'The little shop is alive with sound.'); });
    document.querySelectorAll('.night-option').forEach(btn => btn.addEventListener('click', () => doNightActivity(btn.dataset.activity)));
  }
  function render() {
    $('#dayNum').textContent = state.day;
    $('#footerDay').textContent = state.day;
    $('#phaseText').textContent = state.phase === 'night' ? 'AFTER DARK' : state.phase === 'dawn' ? 'BEFORE OPENING' : 'MORNING';
    $('#dayHeadline').textContent = state.phase === 'dawn' ? 'Prepare for the day' : state.phase === 'morning' ? (state.day === 1 ? 'The shutters are open' : 'The day is yours') : state.phase === 'night' ? 'The shop is closed' : 'A new day begins';
    $('#gold').textContent = fmtGold(state.gold);
    $('#renown').textContent = state.renown;
    $('#stockCount').textContent = Object.values(state.stock).reduce((a,b) => a + b, 0);
    $('#visitors').textContent = state.servedToday + (activeCustomer ? 1 : 0);
    $('#goldNote').textContent = state.gold < 18 ? 'A little light in the purse' : state.gold > 100 ? 'A prosperous little shop' : 'A modest start';
    $('#stockNote').textContent = Object.values(state.stock).reduce((a,b)=>a+b,0) < 10 ? 'A few shelves look bare' : 'A tidy little selection';
    $('#advanceBtn').innerHTML = state.phase === 'dawn' ? 'Open shutters <span>→</span>' : state.phase === 'morning' ? 'Close shop <span>→</span>' : state.phase === 'night' ? (state.nightDone ? 'Begin next day <span>→</span>' : 'Skip the night <span>→</span>') : 'Open shutters <span>→</span>';
    $('#shopStatus').textContent = state.phase === 'dawn' ? 'SHUTTERS CLOSED' : state.phase === 'morning' ? 'OPEN FOR TRADE' : state.phase === 'night' ? 'CLOSED FOR THE NIGHT' : 'DAWN AT THE SHOP';
    $('#shopFooterText').textContent = state.phase === 'dawn' ? 'Check the shelves, then open the shutters.' : state.phase === 'morning' ? 'The bell is polished. Your shelves are ready.' : state.phase === 'night' ? (state.lastNight || 'The shutters are latched. What will the night bring?') : 'The kettle is on. A new day is waiting.';
    $('#customerCount').textContent = `${state.servedToday}/${queue.length || 4}`;
    const canTrade = state.phase === 'morning' && state.shuttersOpen;
    $('#callCustomerBtn').disabled = !canTrade || (!!activeCustomer) || state.servedToday >= queue.length;
    $('#callCustomerBtn').textContent = !canTrade ? 'Shop is closed' : activeCustomer ? 'Serve your customer' : state.servedToday >= queue.length ? 'That’s everyone' : 'Next customer →';
    renderInventory(); renderCustomers(); renderMissions(); renderFactions(); renderNight(); renderScene(); save();
  }
  function renderScene() {
    const shelf = $('#counterShelf');
    if (shelf) {
      const display = Object.entries(state.stock).filter(([,count]) => count > 0).slice(0, 5);
      shelf.innerHTML = display.map(([id,count]) => `<span class="shelf-item" title="${ITEMS[id].name}">${ITEMS[id].icon}<i>${count}</i></span>`).join('');
    }
    const button = $('#sceneCustomer');
    if (!button) return;
    button.classList.toggle('is-serving', !!activeCustomer);
    button.classList.toggle('is-closed', state.phase !== 'morning' || !state.shuttersOpen);
    if (state.phase === 'dawn' || (state.phase === 'morning' && !state.shuttersOpen)) {
      button.innerHTML = `<span class="scene-customer-avatar">▰</span><span class="scene-customer-copy"><b>Shutters closed</b><small>Check stock, then open the shop</small></span>`;
      button.disabled = true;
    } else if (state.phase !== 'morning') {
      button.innerHTML = `<span class="scene-customer-avatar">${state.phase === 'night' ? '🌙' : '🌄'}</span><span class="scene-customer-copy"><b>${state.phase === 'night' ? 'Shop closed' : 'Morning mist'}</b><small>${state.phase === 'night' ? 'The lane is quiet' : 'Open for tomorrow'}</small></span>`;
      button.disabled = true;
    } else if (activeCustomer) {
      const person = activeCustomer.person;
      button.innerHTML = `<span class="scene-customer-avatar">${person.face}</span><span class="scene-customer-copy"><b>${person.name}</b><small>At the counter · serve below</small></span>`;
      button.disabled = true;
    } else if (state.servedToday >= queue.length) {
      button.innerHTML = `<span class="scene-customer-avatar">✓</span><span class="scene-customer-copy"><b>All served</b><small>Close up for the night</small></span>`;
      button.disabled = true;
    } else {
      button.innerHTML = `<span class="scene-customer-avatar">🔔</span><span class="scene-customer-copy"><b>Ring the bell</b><small>Call in a customer</small></span>`;
      button.disabled = false;
    }
  }
  function renderInventory() {
    const items = Object.keys(ITEMS);
    $('#inventoryList').innerHTML = items.slice(0, 8).map(id => {
      const it = ITEMS[id]; const count = state.stock[id] || 0;
      return `<div class="inventory-item"><span class="item-emoji">${it.icon}</span><div class="item-details"><b>${it.name}</b><small>${it.desc}</small></div><div class="item-price">${it.price}g <small>${count} in stock</small></div></div>`;
    }).join('');
  }
  function renderCustomers() {
    const area = $('#customerArea');
    if (state.phase !== 'morning' || !state.shuttersOpen) { area.innerHTML = `<div class="empty-customers">${state.phase === 'night' ? 'No more customers tonight. The village belongs to the moon.' : 'The shutters are closed. Check your stock, then open the shop.'}</div>`; return; }
    if (!activeCustomer) {
      area.innerHTML = state.servedToday >= queue.length ? `<div class="empty-customers">You served every visitor today. The kettle can rest. <b>Close up when you’re ready.</b></div>` : `<div class="empty-customers">${state.servedToday === 0 ? 'The bell is quiet. Call in the first customer when you’re ready.' : `The counter is clear. ${queue.length - state.servedToday} more ${queue.length - state.servedToday === 1 ? 'visitor' : 'visitors'} may stop by today.`}<br><button class="sell-btn" style="margin-top:11px" id="inlineNext">Call next customer</button></div>`;
      const inline = $('#inlineNext'); if (inline) inline.addEventListener('click', nextCustomer);
      return;
    }
    const person = activeCustomer.person, it = ITEMS[activeCustomer.item], have = state.stock[activeCustomer.item] || 0;
    area.innerHTML = `<div class="customer-row active-trade"><div class="avatar">${person.face}<span class="avatar-badge">${faction(person.faction).icon}</span></div><div class="customer-info"><span class="trade-status">AT THE COUNTER</span><b>${person.name}</b><small>${person.role}</small><div class="customer-need">“${person.line}”</div></div><div class="trade-ticket"><span>WANTS</span><strong>${it.icon} ${it.name}</strong><small>${have} on the shelf · ${it.price}g</small></div><div class="customer-actions"><button class="sell-btn" id="sellCustomer" ${have < 1 ? 'disabled' : ''}>${have ? `Hand over sale · ${it.price}g` : 'Restock this item'}</button><button class="dismiss-btn" id="dismissCustomer">Send away</button></div></div>`;
    $('#sellCustomer').addEventListener('click', () => { if (!have) openRestock(); else sellToCustomer(); });
    $('#dismissCustomer').addEventListener('click', () => { const name = activeCustomer.person.name; activeCustomer = null; state.servedToday++; render(); toast(`${name} thanks you and heads down the lane.`); });
  }
  function renderMissions() {
    const list = state.missions;
    $('#missionList').innerHTML = list.length ? list.map(m => {
      const progress = Math.min(m.progress, m.target); const f = faction(m.rep);
      return `<div class="mission"><div class="mission-top"><b>${m.icon} ${m.title}</b><span class="mission-reward">${m.gold}g + ${f.name}</span></div><p>${m.text}</p><div class="mission-progress"><div class="progress-track"><i style="width:${Math.min(100,progress / m.target * 100)}%"></i></div><small>${progress}/${m.target}</small></div></div>`;
    }).join('') : `<div class="empty-customers" style="padding:12px">No promises made yet. The notice board has work.</div>`;
  }
  function renderFactions() {
    $('#factionList').innerHTML = FACTIONS.map(f => {
      const value = state.factions[f.id] || 0; const [rank, floor] = rankFor(value); const next = [20,50,90,120].find(x => x > value) || 120; const pct = Math.min(100, Math.max(0, (value - floor) / (next - floor) * 100));
      return `<div class="faction"><div class="faction-head"><span class="faction-symbol" style="background:${f.tint};color:${f.color}">${f.icon}</span><div><h3>${f.name}</h3><span class="rank">${rank}</span></div></div><div class="faction-meter"><i style="width:${pct}%;background:${f.color}"></i></div><div class="faction-foot"><span>${value} standing</span><span>${next - value} to next</span></div></div>`;
    }).join('');
  }
  function renderNight() {
    const isNight = state.phase === 'night';
    document.querySelectorAll('.night-option').forEach(btn => { btn.disabled = !isNight || state.nightDone; });
    const result = $('#nightResult');
    if (isNight && state.lastNight) { result.textContent = state.lastNight; result.classList.add('visible'); }
    else if (!isNight) { result.textContent = ''; result.classList.remove('visible'); }
  }
  function nextCustomer() {
    if (state.phase !== 'morning' || !state.shuttersOpen || activeCustomer || state.servedToday >= queue.length) return;
    const person = queue[state.servedToday];
    activeCustomer = { person, item: rand(person.items) };
    state.visitors.push(person.name);
    render();
    toast(`${person.name} steps into the shop.`);
  }
  function sellToCustomer() {
    if (!activeCustomer) return;
    const { person, item } = activeCustomer;
    if ((state.stock[item] || 0) <= 0) return;
    state.stock[item]--; state.gold += ITEMS[item].price; state.renown += 1; state.sales++;
    state.servedToday++; updateMissions('sell', item, 1); updateMissions('sales', '', 1); gainRep(person.faction, 6);
    const factionName = faction(person.faction).name;
    activeCustomer = null; render(); toast(`A fair sale! +${ITEMS[item].price}g · ${factionName} standing +6`);
  }
  function gainRep(id, amount) {
    const before = rankFor(state.factions[id] || 0)[0];
    state.factions[id] = Math.min(120, (state.factions[id] || 0) + amount);
    const after = rankFor(state.factions[id])[0];
    if (before !== after) {
      const reward = after === 'Known' ? 8 : after === 'Trusted' ? 16 : 25;
      state.gold += reward; state.renown += 2;
      toast(`${faction(id).name} now calls you ${after.toLowerCase()}! Rank reward: ${reward}g.`);
    }
  }
  function updateMissions(kind, item, amount) {
    for (const m of state.missions) {
      if (m.kind === kind && (kind !== 'sell' || m.item === item) && (kind !== 'gather' || m.item === item)) m.progress += amount;
    }
    const done = state.missions.filter(m => m.progress >= m.target);
    done.forEach(m => {
      state.gold += m.gold; state.renown += 3; gainRep(m.rep, m.repGain);
      toast(`Errand complete: ${m.title} · +${m.gold}g and ${m.repGain} standing!`);
    });
    state.missions = state.missions.filter(m => m.progress < m.target);
  }
  function advancePhase() {
    if (state.phase === 'dawn') {
      state.phase = 'morning'; state.shuttersOpen = true;
      queue = todayQueue(); state.servedToday = 0; activeCustomer = null; state.lastNight = '';
      toast('The shutters open on a new day.');
    } else if (state.phase === 'morning') {
      if (activeCustomer) { toast('Finish with your customer before closing up.'); return; }
      state.phase = 'night'; state.shuttersOpen = false; state.nightDone = false; state.lastNight = '';
      toast('You turn the sign around. Night has come to the vale.');
    } else if (state.phase === 'night') {
      if (!state.nightDone) { state.nightDone = true; state.lastNight = 'You keep to the warm side of the door. A quiet night is its own reward.'; toast('A quiet night in. The shop is safe.'); }
      else startNewDay();
    }
    render();
  }
  function startNewDay() {
    state.day++; state.phase = 'dawn'; state.shuttersOpen = false; state.nightDone = false; state.servedToday = 0; activeCustomer = null; queue = todayQueue(); state.offers = makeOffers(); state.lastNight = '';
    // A small daily upkeep keeps the shop economy moving without locking the player out.
    if (state.day % 3 === 0) { state.gold = Math.max(0, state.gold - 3); toast('Three coins for rent and firewood.'); }
    render();
  }
  function doNightActivity(type) {
    if (state.phase !== 'night' || state.nightDone) return;
    let line = '';
    if (type === 'bandits') {
      const chance = Math.min(.82, .58 + Math.min(state.factions.charter, 80) / 400 + Math.min(state.renown, 20) / 100);
      if (Math.random() < chance) {
        const reward = 10 + Math.floor(Math.random() * 9) + Math.floor(state.day / 3);
        state.gold += reward; state.renown += 2; gainRep('charter', 9); gainRep('wayfarers', 3);
        line = `You stood the watch with the reeve’s men. The bandits turned tail — ${reward}g bounty, and the road is safer tonight.`;
      } else {
        const loss = Math.min(state.gold, 6 + Math.floor(Math.random() * 7)); state.gold -= loss; gainRep('charter', 2);
        line = `A shadow slips past the lanterns. You hold the road, but lose ${loss}g in the scuffle. The reeve remembers you showed up.`;
      }
      updateMissions('watch', '', 1);
    } else if (type === 'hunt') {
      const found = rand(['herbs','herbs','ore','charm','bandage','wool']); const amount = found === 'herbs' ? 2 : 1;
      state.stock[found] = (state.stock[found] || 0) + amount; state.gathered[found] = (state.gathered[found] || 0) + amount; state.renown++;
      gainRep('greenward', 8); updateMissions('gather', found, amount);
      line = `A full moon over the old path. You return with ${amount} ${ITEMS[found].name.toLowerCase()}${amount > 1 ? 's' : ''} — the Greenward Circle approves.`;
    } else if (type === 'clinic') {
      let cost = 0, gain = 8;
      if (state.stock.bandage > 0) { state.stock.bandage--; gain = 12; line = 'You help Nell dress a dozen scrapes and bruises. The clinic is grateful for your linen.'; }
      else if (state.gold >= 5) { cost = 5; state.gold -= cost; gain = 8; line = 'No bandages on hand, so you give 5g to the clinic’s medicine jar. Nell sends her thanks.'; }
      else { gain = 4; line = 'You spend the evening keeping company with the sick. Nell says that counts for something.'; }
      state.renown++; gainRep('wayfarers', gain); gainRep('greenward', 3); updateMissions('aid', '', 1);
    }
    state.nightDone = true; state.lastNight = line; render(); toast('Night activity complete. Dawn is not far off.');
  }
  function openRestock() {
    if (state.phase === 'night') { toast('The peddler has gone for the night.'); return; }
    const available = ['bread','herbs','candle','potion','wool','iron','cheese','charm','bandage','ore'];
    openModal(`<button class="modal-close" data-close>×</button><span class="eyebrow">A WAGON AT THE DOOR</span><h2>Restock the shelves</h2><p>The traveling peddler’s prices are fair enough. Each bundle adds two of that item.</p><div class="restock-grid">${available.map(id => { const it=ITEMS[id], price=it.cost*2; return `<button class="restock-item" data-buy="${id}" ${state.gold < price ? 'disabled' : ''}><span>${it.icon}</span><span><b>${it.name}</b><small>2 for ${price}g · ${it.price}g each at your shop</small></span></button>`; }).join('')}</div><p style="margin-bottom:0">You have <b>${state.gold}g</b> in your purse.</p>`);
    document.querySelectorAll('[data-buy]').forEach(btn => btn.addEventListener('click', () => { const id=btn.dataset.buy, price=ITEMS[id].cost*2; if(state.gold<price) return; state.gold-=price; state.stock[id]=(state.stock[id]||0)+2; state.gathered[id]=(state.gathered[id]||0)+2; updateMissions('gather', id, 2); closeModal(); render(); toast(`Restocked ${ITEMS[id].name.toLowerCase()} ×2.`); }));
  }
  function openBoard() {
    const available = state.offers.filter(o => !o.accepted);
    openModal(`<button class="modal-close" data-close>×</button><span class="eyebrow">PINNED TO THE OLD OAK</span><h2>Village notice board</h2><p>Take on a small errand. Keep your word, and the vale will remember.</p><div class="mission-board-grid">${available.length ? available.map(q => `<div class="board-quest"><div><b>${q.icon} ${q.title}</b><small>${q.text} · Reward: ${q.gold}g + ${q.repGain} standing</small></div><button class="accept-btn" data-accept="${q.offerId}" ${state.missions.length >= 3 ? 'disabled' : ''}>${state.missions.length>=3 ? 'Full' : 'Accept'}</button></div>`).join('') : '<div class="empty-customers">The board is clear for now. Check back tomorrow.</div>'}</div><p style="margin-bottom:0">You can keep <b>${Math.max(0,3-state.missions.length)} more errand${state.missions.length===2?'':'s'}</b> on your list.</p>`);
    document.querySelectorAll('[data-accept]').forEach(btn => btn.addEventListener('click', () => { if(state.missions.length>=3) return; const offer=state.offers.find(q=>q.offerId===btn.dataset.accept); if(!offer) return; state.missions.push({ ...offer, progress:0 }); offer.accepted=true; closeModal(); render(); toast(`Promise made: ${offer.title}.`); }));
  }
  function openModal(html) {
    $('#modalRoot').innerHTML = `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    $('#modalRoot').querySelector('[data-close]').addEventListener('click', closeModal);
    $('#modalRoot').querySelector('.modal-backdrop').addEventListener('click', e => { if(e.target.classList.contains('modal-backdrop')) closeModal(); });
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function toast(msg) { const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'), 2600); }
  init();
})();
