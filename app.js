
  function offerDeal(){
    const item=data.active;if(!item)return;
    const c=item.customer,off=data.offer;
    if(off<=0){toast('Set an offer first. Every good deal starts somewhere.');return}
    if(c.counter&&off>=c.counter){completePurchase(c.counter);return}
    c.attempts++;c.counter=null;
    const reserve=c.reserve*(c.patience<40?.94:1);
    if(off>=reserve){
      const threshold=reserve*(c.style==='shrewd'?1.08:1.04);
      if(off>=threshold||Math.random()>.3){completePurchase(off);return}
    }
    if(off>=reserve*.78&&c.attempts<3){
      const counter=Math.min(item.asking,Math.ceil((reserve*(1.06+Math.random()*.06))/5)*5);
      c.counter=counter;c.patience=Math.max(15,c.patience-16);
      const remarks={warm:`“Could we call it ${money(counter)}? It’s dear to me, but I need to be fair.”`,blunt:`“${money(counter)}. That’s the number.”`,charming:`“A tempting offer. Meet me at ${money(counter)} and it’s yours.”`,nervous:`“I was hoping for ${money(counter)}. I can’t go lower than that.”`,expert:`“The condition supports ${money(counter)}. You know I’m being reasonable.”`,shrewd:`“${money(counter)}. You’ll still have room to make a nice return.”`,eager:`“Could you do ${money(counter)}? I was counting on a little more.”`};
      setDialogue(remarks[c.style],c.name.toUpperCase());toast(`${c.name} countered at ${money(counter)}`);refresh();return;
    }
    c.patience=Math.max(0,c.patience-(c.style==='nervous'?34:24));
    const rejected=off<reserve*.6?'“That’s not close enough. I’ll try elsewhere.”':'“I’m not sure. You’ll have to do better than that.”';
    setDialogue(rejected,c.name.toUpperCase());
    if(c.patience<=10||c.attempts>=3){data.reputation=Math.max(1,data.reputation-1);nextCustomer('The customer shakes their head and heads back into the fog.');return}
    toast('Offer declined · try again, or pass');refresh();
  }
  function completePurchase(cost){
    const i=data.active;
    if(cost>data.cash){toast('You don’t have enough capital to buy that.');return}
    data.cash-=cost;data.reputation=Math.min(10,data.reputation+(i.authentic&&!i.stolen?1:0));
    const record={...i,cost,acquiredDay:data.day,notes:[...data.notes],sold:false};data.inventory.push(record);
    let line=`Deal done. ${i.customer.name} leaves lighter, and you own ${i.name}.`;
    if(i.stolen){
      data.cash=Math.max(0,data.cash-75);data.salesToday-=75;data.reputation=Math.max(1,data.reputation-2);
      line=`A patrol officer arrives before the ink dries. ${i.name} is reported stolen: the item is seized, you pay a $75 penalty, and the quay remembers.`;
      data.inventory=data.inventory.filter(x=>x.id!==i.id);toast('LEGAL TROUBLE · item seized · $75 fine');
    }else if(!i.authentic){
      data.reputation=Math.max(1,data.reputation-1);
      line=`A dealer spots the reproduction in your stock. ${i.name} is worth a fraction of what you paid, and word gets around.`;
      record.market=Math.round(i.market*.12);toast('COUNTERFEIT · reputation damaged');
    }else {toast(`Purchased ${i.name} for ${money(cost)}`)}
    setDialogue(line,'THE LEDGER IS UPDATED');
    if(i.stolen)data.salesToday-=0;
    nextCustomer();
  }
  function pass(){
    if(!data.active)return;
    const safe=data.tested.history?.result==='stolen'||data.tested.verify?.result==='stolen'||data.tested.verify?.result==='fake';
    if(safe){data.reputation=Math.min(10,data.reputation+1);setDialogue('“Fair enough. I respect an honest call.” The customer leaves without a fuss.','A GOOD CALL');toast('Passed on a risky item · reputation +1');}
    else setDialogue('“No deal, then.” The customer gathers their things and steps back outside.','THE CUSTOMER LEAVES');
    nextCustomer();
  }
  function sellItem(id){
    const i=data.inventory.find(x=>x.id===id);if(!i)return;
    const price=Math.max(12,Math.round(i.market*(.85+Math.min(.22,data.reputation*.025))));
    data.inventory=data.inventory.filter(x=>x.id!==id);data.cash+=price;data.salesToday+=price;data.reputation=Math.min(10,data.reputation+1);
    toast(`${i.name} sold for ${money(price)} · profit ${money(price-i.cost)}`);openLedger();refresh();
  }
  function showModal(content){$('#modal-content').innerHTML=content;$('#modal-backdrop').classList.remove('hidden')}
  function closeModal(){$('#modal-backdrop').classList.add('hidden')}
  function openLedger(){
    const rows=data.inventory.length?data.inventory.slice().reverse().map(i=>`<div class="inventory-card"><div class="stock-icon">${i.icon}</div><div><strong>${i.name}</strong><small>Cost ${money(i.cost)} · est. resale ${money(i.market)} · day ${i.acquiredDay}</small></div><button class="btn btn-primary" data-sell="${i.id}">SELL ${money(Math.max(12,Math.round(i.market*(.85+Math.min(.22,data.reputation*.025)))) )}</button></div>`).join(''):'<p class="modal-copy">The shelves are waiting. Buy genuine pieces, then sell them here when a customer or dealer is ready.</p>';
    showModal(`<div class="modal-eyebrow">YOUR BOOK OF BUSINESS</div><h2>Stock & inventory</h2><p class="modal-copy">Each piece can be sold immediately for a fair dealer price. Patiently holding stock costs nothing. Avoid trading anything you know to be stolen.</p><div class="modal-grid"><div class="modal-stat"><small>PIECES IN STOCK</small><strong>${data.inventory.length}</strong></div><div class="modal-stat"><small>AVAILABLE CAPITAL</small><strong>${money(data.cash)}</strong></div></div>${rows}<div class="modal-actions"><button class="btn btn-quiet" id="ledger-close">BACK TO COUNTER</button></div>`);
    $$('[data-sell]').forEach(b=>b.onclick=()=>sellItem(Number(b.dataset.sell)));$('#ledger-close').onclick=closeModal;
  }
  const upgradeInfo=[
    {id:'lamp',icon:'⌕',name:'Jeweller’s loupe & UV lamp',cost:120,desc:'Sharper authenticity checks. Verification costs $4 instead of $8 and can spot convincing counterfeits.'},
    {id:'registry',icon:'▤',name:'Quay ownership registry',cost:155,desc:'A direct line to the old property ledger. Trace costs $5 instead of $12 and catches more stolen goods.'},
    {id:'display',icon:'◇',name:'Velvet-lit display case',cost:190,desc:'A better front window attracts collectors. Legitimate sales earn 10% more and wealthier visitors arrive sooner.'},
  ];
  function openShop(){
    const cards=upgradeInfo.map(u=>{const owned=data.upgrades[u.id];return `<div class="upgrade-card"><div class="upgrade-symbol">${u.icon}</div><div class="upgrade-copy"><strong>${u.name}${owned?' · INSTALLED':''}</strong><small>${u.desc}</small></div><button class="btn ${owned?'btn-quiet':'btn-primary'}" data-upgrade="${u.id}" ${owned?'disabled':''}>${owned?'OWNED':money(u.cost)}</button></div>`}).join('');
    showModal(`<div class="modal-eyebrow">INVEST IN YOUR EYE</div><h2>Shop improvements</h2><p class="modal-copy">Better tools turn an uncertain hunch into evidence. Upgrades stay with you between shifts.</p><div class="modal-grid"><div class="modal-stat"><small>CAPITAL</small><strong>${money(data.cash)}</strong></div><div class="modal-stat"><small>REPUTATION</small><strong>${data.reputation} / 10 ✧</strong></div></div>${cards}<div class="modal-actions"><button class="btn btn-quiet" id="shop-close">BACK TO COUNTER</button></div>`);
    $$('[data-upgrade]').forEach(b=>b.onclick=()=>buyUpgrade(b.dataset.upgrade));$('#shop-close').onclick=closeModal;
  }
  function buyUpgrade(id){
    const u=upgradeInfo.find(x=>x.id===id);if(!u||data.upgrades[id])return;
    if(data.cash<u.cost){toast('Not enough capital yet. Close a few good deals first.');return}
    data.cash-=u.cost;data.upgrades[id]=true;if(id==='display')toast('Velvet display installed · collectors will notice');else toast(`${u.name} installed`);
    updateCash();openShop();
  }
  function openHelp(){showModal(`<div class="modal-eyebrow">THE OLD QUAY WAY</div><h2>A good eye pays.</h2><p class="modal-copy">Three visitors come through each shift. Look closely, check the details and investigate the ownership trail before you put your money down.</p><div class="clue-row"><span>◉</span><div><b>EXAMINE</b> — free. Study the wear, maker’s marks and construction.</div></div><div class="clue-row"><span>⌕</span><div><b>VERIFY</b> — spend a little for a materials and authenticity check. The lamp upgrade cuts the cost.</div></div><div class="clue-row"><span>▤</span><div><b>TRACE</b> — check ownership history. Be careful: stolen goods bring a fine, seizure and a reputation hit.</div></div><div class="clue-row"><span>↗</span><div>Set your offer with the slider. Customers may counter. Buy sound pieces and sell them from your ledger.</div></div><div class="modal-actions"><button class="btn btn-primary" id="help-done">GOT IT</button></div>`);$('#help-done').onclick=closeModal}
  function closeDay(){
    if(data.active){if(!confirm('A customer is still waiting. Close the shift and let them go?'))return;data.reputation=Math.max(1,data.reputation-1);data.active=null;data.customersLeft=0}
    data.started=true;setDialogue('The bell is quiet. The fog will lift and bring a new set of stories tomorrow.','END OF SHIFT');$('#customer-figure').classList.add('is-gone');
    if(data.customersLeft<=0){data.day++;data.customersLeft=3;data.salesToday=0;$('#weather-label').textContent=choose(['RAIN ON THE QUAY','LOW TIDE, GREY SKIES','FOG ON THE QUAY','CLEARING BY NOON']);}
    refresh();toast('Shop closed · a new shift is ready');
  }
  function ambience(){
    if(!data.sound){data.sound=true;$('#sound-wave').classList.add('on');$('#sound-toggle').style.color='#d5b875';
      try{const A=window.AudioContext||window.webkitAudioContext;if(A){const ctx=new A(),master=ctx.createGain();master.gain.value=.025;master.connect(ctx.destination);const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=110;gain.gain.value=.13;osc.connect(gain);gain.connect(master);osc.start();const noise=ctx.createBufferSource(),buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buffer.getChannelData(0);for(let n=0;n<d.length;n++)d[n]=Math.random()*2-1;noise.buffer=buffer;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;const ng=ctx.createGain();ng.gain.value=.18;noise.connect(filter);filter.connect(ng);ng.connect(master);noise.start();data.audio={ctx,master};}}catch(e){}
    }else{data.sound=false;$('#sound-wave').classList.remove('on');$('#sound-toggle').style.color='';if(data.audio){data.audio.master.gain.setTargetAtTime(0,data.audio.ctx.currentTime,.08)}}
  }
  $('#welcome-button').addEventListener('click',startShift);
  $('#offer-slider').addEventListener('input',e=>{data.offer=Number(e.target.value);$('#offer-price').textContent=money(data.offer);$('#offer-caption').textContent=`Offer ${money(data.offer)} · move to adjust`;if(data.active?.customer.counter&&data.offer>=data.active.customer.counter)$('#offer-button').innerHTML=`ACCEPT COUNTER <span>↗</span>`;else $('#offer-button').innerHTML='MAKE AN OFFER <span>↗</span>'});
  $('#offer-button').addEventListener('click',offerDeal);$('#pass-button').addEventListener('click',pass);$$('.inspect-chip').forEach(b=>b.addEventListener('click',()=>inspect(b.dataset.test)));
  $('#rotate-item').addEventListener('click',()=>{data.rotation+=90;$('#item-art').style.transform=`rotateY(${data.rotation}deg) rotateZ(${Math.sin(data.rotation/90)*5}deg)`;toast('Turned over · inspect the maker’s mark')});
  let dragging=false,lastX=0;$('#item-visual').addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;$('#item-visual').setPointerCapture(e.pointerId)});$('#item-visual').addEventListener('pointermove',e=>{if(dragging){const dx=e.clientX-lastX;lastX=e.clientX;data.rotation+=dx*.6;$('#item-art').style.transform=`rotateY(${data.rotation}deg)`}});$('#item-visual').addEventListener('pointerup',()=>dragging=false);$('#item-visual').addEventListener('pointercancel',()=>dragging=false);
  $('#sound-toggle').addEventListener('click',ambience);$('#help-toggle').addEventListener('click',openHelp);$('#end-day-button').addEventListener('click',closeDay);$('#modal-close').addEventListener('click',closeModal);$('#modal-backdrop').addEventListener('click',e=>{if(e.target.id==='modal-backdrop')closeModal()});
  $$('.rail-button').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.panel;$$('.rail-button').forEach(x=>x.classList.toggle('active',x===b));if(p==='ledger')openLedger();else if(p==='shop')openShop();else closeModal()}));$$('[data-panel="ledger"]').forEach(b=>b.addEventListener('click',openLedger));
  $('#door-hotspot').addEventListener('click',()=>{if(!data.active&&data.started){if(data.customersLeft<=0){data.day++;data.customersLeft=3;data.salesToday=0}arrive()}else if(!data.started)startShift();else toast('A customer is already at the counter.')});
  $('#display-hotspot').addEventListener('click',()=>data.inventory.length?openLedger():toast('Your display case is waiting for its first piece.'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if(e.key.toLowerCase()==='e'&&!data.active&&data.started)arrive();if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){const dx=e.key.toLowerCase()==='a'||e.key==='ArrowLeft'?1:e.key.toLowerCase()==='d'||e.key==='ArrowRight'?-1:0;const dy=e.key.toLowerCase()==='w'||e.key==='ArrowUp'?1:e.key.toLowerCase()==='s'||e.key==='ArrowDown'?-1:0;data.lookX=clamp(data.lookX+dx*4,-20,20);data.lookY=clamp(data.lookY+dy*3,-12,12);$('#world').style.setProperty('--look-x',data.lookX+'px');$('#world').style.setProperty('--look-y',data.lookY+'px')}});
  $('#world').addEventListener('mousemove',e=>{if(e.buttons)return;const r=$('#world').getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;$('#world').style.setProperty('--mouse-x',(x*7).toFixed(1)+'px');$('#world').style.setProperty('--mouse-y',(y*4).toFixed(1)+'px')});
  $('#world-prompt').textContent='WASD move  ·  E greet next visitor  ·  click to interact';
  $('#shift-note').textContent='Trust, but verify. A quick check now can save a fortune later.';
  data.customersLeft=3;refresh();
})();
