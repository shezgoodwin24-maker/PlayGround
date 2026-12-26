(()=>{
  'use strict';
  const $=(q)=>document.querySelector(q), $$=(q)=>[...document.querySelectorAll(q)];
  const money=n=>'$'+Math.max(0,Math.round(n)).toLocaleString('en-US');
  const choose=a=>a[Math.floor(Math.random()*a.length)], clamp=(n,min,max)=>Math.max(min,Math.min(max,n));

  const SAVE='second-sight-save-v1';
  const itemTemplates=[
    {name:'Morrowfield Pocket Watch',category:'CLOCKWORK',icon:'◷',base:180,desc:'A brass-cased railway watch with a slow, steady movement.'},
    {name:'Wrenbury Signet Ring',category:'JEWELLERY',icon:'◆',base:120,desc:'A heavy gold-toned ring bearing a worn heraldic crest.'},
    {name:'Harbour Bell Marine Camera',category:'OPTICS',icon:'▣',base:220,desc:'A compact brass rangefinder from the early film era.'},
    {name:'North Quay Oil Portrait',category:'ART',icon:'▧',base:260,desc:'A small painted likeness of a forgotten harbour master.'},
    {name:'Brindle & Finch Stereoscope',category:'OPTICS',icon:'◫',base:150,desc:'Walnut viewer with a set of hand-coloured glass cards.'},
    {name:'Ashdown Silver Music Box',category:'SILVER',icon:'♫',base:300,desc:'A floral-engraved cylinder box that plays in one key.'},
    {name:'Kestrel Station Binoculars',category:'OPTICS',icon:'◎',base:195,desc:'Leather-bound field glasses with brass adjustment wheels.'},
    {name:'Old Lantern Apothecary Scale',category:'INSTRUMENT',icon:'⚖',base:170,desc:'A complete balance scale with a small set of brass weights.'},
    {name:'Greyfriars Violin',category:'MUSICAL',icon:'𝄞',base:340,desc:'An aged spruce violin with repair marks beneath the bridge.'},
    {name:'Vale Compass in Leather Case',category:'INSTRUMENT',icon:'⌖',base:210,desc:'A magnetic compass used by a vanished survey crew.'},
    {name:'Cinder Street Table Lighter',category:'CURIOSITY',icon:'♢',base:95,desc:'A lacquered desk lighter with a working flint wheel.'},
    {name:'Mariner’s silver fob chain',category:'JEWELLERY',icon:'∞',base:140,desc:'A linked sterling chain with a tiny engraved anchor.'}
  ];
  const customerNames=['Mara Vale','Theo Bell','Iris Wren','Jonas Pike','Nell Sayer','Arthur Moss','Lena Frost','Edwin Crow','Ada Lark','Silas Reed','Mina Shore','Owen Finch'];
  const styles=['warm','blunt','charming','nervous','expert','shrewd','eager'];

  let data={
    cash:480,day:1,reputation:1,salesToday:0,inventory:[],upgrades:{lamp:false,registry:false,display:false},
    active:null,offer:0,customersLeft:3,started:false,lookX:0,lookY:0,rotation:0,sound:false,audio:null,tested:{},notes:[]
  };

  try{const saved=JSON.parse(localStorage.getItem(SAVE)||'null');if(saved&&typeof saved.cash==='number')data={...data,...saved,audio:null,sound:false};}catch(e){}

  function toast(text){
    const stack=$('#toast-stack');if(!stack)return;const el=document.createElement('div');el.className='toast-card';el.textContent=text;stack.appendChild(el);
    setTimeout(()=>el.classList.add('visible'),10);setTimeout(()=>{el.classList.remove('visible');setTimeout(()=>el.remove(),300)},2600);
  }
  function setDialogue(text,source){$('#dialogue').textContent=text;$('#dialogue-source').textContent=source||''}
  function save(){try{const safe={...data,audio:null,sound:false};localStorage.setItem(SAVE,JSON.stringify(safe))}catch(e){}}

  function generateCustomer(){
    const wealthy=data.reputation>=6||data.upgrades.display&&Math.random()<.45;
    const tpl=choose(itemTemplates);const scale=wealthy?1.45:1;
    const reputationShift=clamp((data.reputation-1)*.025,0,.22);
    let market=Math.round(tpl.base*scale*(.82+Math.random()*.38)*(1+reputationShift)/5)*5;
    if(data.day>3)market=Math.round(market*(1+.08*Math.min(5,data.day-3))/5)*5;

    const authenticityRoll=Math.random(),stolen=Math.random()<Math.min(.22,.08+data.day*.014),authentic=authenticityRoll>.24;
    if(!authentic)market=Math.round(market*.5/5)*5;
    const reserve=Math.round(market*(.62+Math.random()*.12)/5)*5;
    const asking=Math.round(market*(.88+Math.random()*.28)/5)*5;
    const name=choose(customerNames),style=choose(styles);
    const patience=Math.round(clamp(42+Math.random()*48-(style==='nervous'?12:0)-(style==='blunt'?8:0),25,92));
    const customer={name,style,patience,reserve,attempts:0,counter:null};
    return {...tpl,id:Date.now()+Math.floor(Math.random()*100000),market,asking,reserve,authentic,stolen,condition:choose(['Excellent','Good','Worn','Repair needed','Recently restored']),customer,notes:[]};
  }

  function startShift(){
    data.started=true;if(!data.customersLeft)data.customersLeft=3;
    $('#idle-actions').classList.add('hidden');$('#customer-figure').classList.remove('is-gone');
    setDialogue('The bell will sound for the next visitor. Take a breath, straighten the ledger, and be ready.','SHOP KEEPER');refresh();arrive();
  }
  function arrive(){
    if(!data.started){startShift();return}if(data.customersLeft<=0){toast('The shift is complete. Close up for the day.');return}if(data.active){toast('A customer is already at the counter.');return}
    const item=generateCustomer();item.customer.reserve=item.reserve*(data.reputation>=7?.96:1);data.active=item;data.offer=0;data.tested={};data.notes=[];data.customersLeft--;
    $('#customer-figure').classList.remove('is-gone');$('#customer-figure').style.animation='none';void $('#customer-figure').offsetWidth;$('#customer-figure').style.animation='customer-arrive .7s ease';
    setDialogue(`${item.customer.style==='nervous'?'I need to sell this quickly.':'Would you take a look at this '+item.category.toLowerCase()+' piece?'} I’m asking ${money(item.asking)}.`,item.customer.name.toUpperCase());
    refresh();
  }
  function nextCustomer(message){
    data.active=null;data.offer=0;data.tested={};data.notes=[];$('#customer-figure').classList.add('is-gone');
    if(message)setDialogue(message,'THE COUNTER');setTimeout(()=>{if(data.customersLeft>0){arrive()}else{refresh();toast('Last visitor gone · close the shop or open the next shift')}},700);refresh();
  }

  function inspect(kind){
    const i=data.active;if(!i){toast('Wait for a customer to arrive.');return}if(data.tested[kind]){toast('This clue is already in your field notes.');return}
    let cost=0;if(kind==='verify')cost=data.upgrades.lamp?4:8;if(kind==='history')cost=data.upgrades.registry?5:12;
    if(cost>data.cash){toast('Not enough capital for that check.');return}if(cost)data.cash-=cost;
    let title,result,text;
    if(kind==='look'){
      title='Visual examination';result=i.condition;text=i.condition==='Excellent'||i.condition==='Recently restored'?`The surfaces are unusually even. ${i.name} appears to be in ${i.condition.toLowerCase()} condition.`:`Wear is concentrated near the working parts. The piece is ${i.condition.toLowerCase()}, so allow for restoration costs.`;
    }else if(kind==='verify'){
      title='Authenticity check';if(i.authentic){const good=Math.random()<.84;result=good?'Likely genuine':'Unconfirmed';text=good?'The maker’s marks and materials align with a genuine example.':'Some measurements are close to the period, but a few details remain unclear.'}else{const found= data.upgrades.lamp&&Math.random()<.82||Math.random()<.58;result=found?'Counterfeit':'Unconfirmed';text=found?'UV testing exposes later adhesives and replaced finish under the visible patina.':'The finish resists a quick reading. No clean answer from this test.'}
    }else{
      title='Ownership trace';if(i.stolen){const found=data.upgrades.registry&&Math.random()<.9||Math.random()<.55;result=found?'Stolen':'Unconfirmed';text=found?'The serial mark appears in the Old Quay registry as a recent reported theft.':'The owner’s story leaves a gap, but no definitive match is on the cards.'}else{result='Clear';text='No seizure or theft notices match this item in the registry.'}
    }
    data.tested[kind]={title,result,text};if(!data.notes.includes(title))data.notes.push(title);updateCash();refresh();toast(`${title} complete`);
  }

  function offerDeal(){
    const i=data.active;if(!i)return;const c=i.customer,off=data.offer;if(off<=0){toast('Set an offer first.');return}
    c.attempts++;
    if(c.counter&&off>=c.counter){completePurchase(c.counter);return}
    const reserve=c.reserve*(c.patience<40?.94:1);
    if(off>=reserve){const threshold=reserve*(c.style==='shrewd'?1.08:1.04);if(off>=threshold||Math.random()>.3){completePurchase(off);return}}
    if(off>=reserve*.78&&c.attempts<3){
      const counter=Math.min(i.asking,Math.ceil(reserve*(1.06+Math.random()*.06)/5)*5);c.counter=counter;c.patience=Math.max(15,c.patience-16);
      setDialogue(`Could we call it ${money(counter)}? I can’t get much lower.`,c.name.toUpperCase());toast(`${c.name} countered at ${money(counter)} `);refresh();return;
    }
    c.patience=Math.max(0,c.patience-(c.style==='nervous'?34:24));
    setDialogue(off<i.reserve*.6?'That’s not close enough. I’ll try elsewhere.':'I’m not sure. You’ll have to do better than that.',c.name.toUpperCase());
    if(c.patience<=10||c.attempts>=3){data.reputation=Math.max(1,data.reputation-1);nextCustomer('The customer shakes their head and leaves by the foggy door.')}else toast('Offer declined · try again, or pass');refresh();
  }
  function completePurchase(cost){
    const i=data.active;if(!i)return;if(cost>data.cash){toast('You don’t have enough capital.');return}
    data.cash-=cost;
    if(i.stolen){data.cash=Math.max(0,data.cash-75);data.reputation=Math.max(1,data.reputation-2);setDialogue('A patrol officer seizes the item before the deal settles. You pay a $75 fine.','POLICE NOTICE');toast('Stolen goods · item seized · $75 fine');nextCustomer();return}
    const record={...i,cost,acquiredDay:data.day,notes:Object.values(data.tested).map(x=>x.result),sold:false};data.inventory.push(record);
    if(!i.authentic){record.market=Math.round(i.market*.12/5)*5;data.reputation=Math.max(1,data.reputation-1);setDialogue('A dealer spots the reproduction in your stock. The ledger is less flattering than the shine.','COUNTERFEIT FOUND');toast('Counterfeit purchased · reputation damaged')}
    else{data.reputation=Math.min(10,data.reputation+(cost<i.market*.75?1:0));setDialogue(`Deal done. ${i.customer.name} leaves, and ${i.name} is yours.`,`PURCHASE · ${money(cost)}`);toast(`Purchased ${i.name} for ${money(cost)}`)}
    nextCustomer();save();
  }
  function pass(){
    const i=data.active;if(!i){toast('There is no offer to pass on.');return}
    const knewRisk=data.tested.history?.result==='Stolen'||data.tested.verify?.result==='Counterfeit';
    if(knewRisk){data.reputation=Math.min(10,data.reputation+1);toast('Passed on a risky item · reputation +1')}else toast('Customer released without a deal');nextCustomer();
  }

  function sellItem(id){
    const i=data.inventory.find(x=>x.id===id);if(!i)return;
    let price=Math.round(i.market*(.85+Math.min(.22,data.reputation*.025))/5)*5;if(data.upgrades.display&&i.authentic)price=Math.round(price*1.10/5)*5;
    data.inventory=data.inventory.filter(x=>x.id!==id);data.cash+=price;data.salesToday+=price;data.reputation=Math.min(10,data.reputation+(i.authentic?1:0));save();toast(`${i.name} sold for ${money(price)} · ${money(price-i.cost)} profit`);openLedger();refresh();
  }

  function showModal(content){$('#modal-content').innerHTML=content;$('#modal-backdrop').classList.remove('hidden')}
  function closeModal(){ $('#modal-backdrop').classList.add('hidden') }
  function openLedger(){
    const rows=data.inventory.length?data.inventory.slice().reverse().map(i=>{const price=Math.round(i.market*(.85+Math.min(.22,data.reputation*.025))/5)*5;const displayPrice=data.upgrades.display&&i.authentic?Math.round(price*1.10/5)*5:price;return `<div class="inventory-card"><div class="stock-icon">${i.icon}</div><div><strong>${i.name}</strong><small>Cost ${money(i.cost)} · est. resale ${money(i.market)}</small></div><button class="btn btn-primary" data-sell="${i.id}">SELL ${money(displayPrice)}</button></div>`}).join(''):'<p class="modal-copy">The shelves are waiting. Buy genuine pieces, then sell them here.</p>';
    showModal(`<div class="modal-eyebrow">YOUR BOOK OF BUSINESS</div><h2>Stock & inventory</h2><p class="modal-copy">Sell pieces immediately for a fair dealer price.</p><div class="modal-grid"><div class="modal-stat"><small>PIECES IN STOCK</small><strong>${data.inventory.length}</strong></div><div class="modal-stat"><small>AVAILABLE CAPITAL</small><strong>${money(data.cash)}</strong></div></div>${rows}<div class="modal-actions"><button class="btn btn-quiet" id="ledger-close">BACK TO COUNTER</button></div>`);
    $$('[data-sell]').forEach(b=>b.onclick=()=>sellItem(Number(b.dataset.sell)));$('#ledger-close').onclick=closeModal;
  }
  const upgradeInfo=[
    {id:'lamp',icon:'⌕',name:'Jeweller’s loupe & UV lamp',cost:120,desc:'Verification costs $4 and improves counterfeit detection.'},
    {id:'registry',icon:'▤',name:'Quay ownership registry',cost:155,desc:'Trace costs $5 and improves stolen-goods detection.'},
    {id:'display',icon:'◇',name:'Velvet-lit display case',cost:190,desc:'Genuine sales earn 10% more and attract collectors.'}
  ];
  function openShop(){
    const cards=upgradeInfo.map(u=>`<div class="upgrade-card"><div class="upgrade-symbol">${u.icon}</div><div class="upgrade-copy"><strong>${u.name}${data.upgrades[u.id]?' · INSTALLED':''}</strong><small>${u.desc}</small></div><button class="btn ${data.upgrades[u.id]?'btn-quiet':'btn-primary'}" data-upgrade="${u.id}" ${data.upgrades[u.id]?'disabled':''}>${data.upgrades[u.id]?'OWNED':money(u.cost)}</button></div>`).join('');
    showModal(`<div class="modal-eyebrow">INVEST IN YOUR EYE</div><h2>Shop improvements</h2><div class="modal-grid"><div class="modal-stat"><small>CAPITAL</small><strong>${money(data.cash)}</strong></div><div class="modal-stat"><small>REPUTATION</small><strong>${data.reputation} / 10 ✧</strong></div></div>${cards}<div class="modal-actions"><button class="btn btn-quiet" id="shop-close">BACK TO COUNTER</button></div>`);$$('[data-upgrade]').forEach(b=>b.onclick=()=>buyUpgrade(b.dataset.upgrade));$('#shop-close').onclick=closeModal;
  }
  function buyUpgrade(id){const u=upgradeInfo.find(x=>x.id===id);if(!u||data.upgrades[id])return;if(data.cash<u.cost){toast('Not enough capital yet.');return}data.cash-=u.cost;data.upgrades[id]=true;save();updateCash();toast(`${u.name} installed`);openShop()}
  function openHelp(){showModal(`<div class="modal-eyebrow">THE OLD QUAY WAY</div><h2>A good eye pays.</h2><p class="modal-copy">Three visitors come through each shift. Examine and trace goods before buying. Stolen items bring fines and counterfeit pieces damage reputation.</p><div class="clue-row"><span>◉</span><div><b>EXAMINE</b> — free condition clues.</div></div><div class="clue-row"><span>⌕</span><div><b>VERIFY</b> — spend to investigate authenticity.</div></div><div class="clue-row"><span>▤</span><div><b>TRACE</b> — investigate ownership history.</div></div><div class="modal-actions"><button class="btn btn-primary" id="help-done">GOT IT</button></div>`);$('#help-done').onclick=closeModal}

  function closeDay(){
    if(data.active&&!confirm('A customer is still waiting. Close the shift and let them go?'))return;
    if(data.active){data.reputation=Math.max(1,data.reputation-1);data.active=null}
    data.started=false;data.customersLeft=3;data.day++;data.salesToday=0;$('#customer-figure').classList.add('is-gone');$('#idle-actions').classList.remove('hidden');$('#end-day-button').classList.remove('hidden');setDialogue('The bell is quiet. A new set of stories will arrive on the morning tide.','END OF SHIFT');save();refresh();toast('Shop closed · shift complete');
  }

  function refresh(){
    $('#cash-label').textContent=money(data.cash);$('#rep-label').textContent=data.reputation;$('#reputation-stat').innerHTML=data.reputation+' <i>✧</i>';$('#sales-today').textContent=money(data.salesToday);$('#inventory-count').textContent=data.inventory.length;
    $('#day-label').textContent='DAY '+String(data.day).padStart(2,'0');$('#shift-label').textContent=data.customersLeft+' VISITOR'+(data.customersLeft===1?'':'S')+' LEFT';
    const i=data.active;if(!i){$('#item-card').classList.add('hidden');$('#deal-area').classList.add('hidden');const shiftDone=data.started&&data.customersLeft<=0;$('#idle-actions').classList.toggle('hidden',data.started&&!shiftDone);$('#welcome-button').classList.toggle('hidden',shiftDone);$('#end-day-button').classList.toggle('hidden',!shiftDone);$('#patience-block').classList.add('hidden');$('#avatar').innerHTML='<span>?</span>';$('#customer-name').textContent=shiftDone?'Shift complete':data.started?'Between visitors':'A quiet morning';$('#customer-sub').textContent=shiftDone?'Close the books and welcome a new day.':data.started?'The next customer is on the way.':'The bell above the door waits to ring.';$('#phase-kicker').textContent=shiftDone?'END OF SHIFT':'THE FRONT COUNTER';$('#counter-status').textContent='CLEAR';$('#counter-summary').innerHTML='<div class="empty-silhouette">◈</div><p>Waiting for the door to open.</p>'}
    else{$('#item-card').classList.remove('hidden');$('#deal-area').classList.remove('hidden');$('#idle-actions').classList.add('hidden')}
    updateCounter();updateInventory();updateEvidence();updateCash();save();
  }
  function updateCounter(){
    const i=data.active;if(!i)return;$('#phase-kicker').textContent='INSPECT · NEGOTIATE · DECIDE';$('#idle-actions').classList.add('hidden');$('#patience-block').classList.remove('hidden');$('#customer-name').textContent=i.customer.name;$('#customer-sub').textContent=i.customer.style[0].toUpperCase()+i.customer.style.slice(1)+' seller · '+i.condition+' condition';$('#avatar').innerHTML='<span>'+i.customer.name.split(' ').map(x=>x[0]).join('')+'</span>';$('#patience-fill').style.width=i.customer.patience+'%';$('#patience-label').textContent=i.customer.patience+'%';
    $('#category-tag').textContent=i.category;$('#risk-tag').textContent=data.tested.verify?.result==='Counterfeit'||data.tested.history?.result==='Stolen'?'RISK IDENTIFIED':'UNVERIFIED';$('#item-name').textContent=i.name;$('#item-desc').textContent=i.desc;$('#asking-price').textContent=money(i.asking);$('#market-price').textContent=Object.keys(data.tested).length?'~'+money(i.market):'Unknown';$('#offer-price').textContent=money(data.offer);$('#slider-max').textContent=money(i.asking);$('#offer-slider').max=i.asking;$('#offer-slider').value=data.offer;
    $('#world-item').innerHTML=`<div class="prop-shape ${i.category.toLowerCase()}-prop"><span>${i.icon}</span></div>`;$('#item-art').innerHTML=`<div class="art-inner"><span>${i.icon}</span></div>`;
    $('#counter-status').textContent='OCCUPIED';$('#counter-summary').innerHTML=`<strong>${i.name}</strong><p>${i.category} · asking ${money(i.asking)}</p>`;
  }
  function updateEvidence(){if(!data.active)return;const entries=Object.values(data.tested);$('#evidence-count').textContent=entries.length+' / 3';$('#evidence-list').innerHTML=entries.length?entries.map(e=>`<p><b>${e.title}</b><span>${e.result}</span><small>${e.text}</small></p>`).join(''):'<p class="empty-evidence">No clues yet. Turn it over and take a closer look.</p>'}
  function updateInventory(){const el=$('#mini-inventory');if(!el)return;if(!data.inventory.length){el.innerHTML='<p class="muted-copy">Purchased pieces will appear here.</p>';return}el.innerHTML=data.inventory.slice(-4).reverse().map(i=>`<div class="mini-stock"><span>${i.icon}</span><div><strong>${i.name}</strong><small>Cost ${money(i.cost)}</small></div></div>`).join('')}
  function updateCash(){if($('#verify-cost'))$('#verify-cost').textContent=money(data.upgrades.lamp?4:8);if($('#trace-cost'))$('#trace-cost').textContent=money(data.upgrades.registry?5:12)}

  $('#welcome-button').onclick=startShift;$('#offer-slider').oninput=e=>{data.offer=Number(e.target.value);$('#offer-price').textContent=money(data.offer);$('#offer-caption').textContent=`Offer ${money(data.offer)} · move to adjust`;if(data.active?.customer.counter&&data.offer>=data.active.customer.counter)$('#offer-button').innerHTML='ACCEPT COUNTER <span>↗</span>';else $('#offer-button').innerHTML='MAKE AN OFFER <span>↗</span>'};
  $('#offer-button').onclick=offerDeal;$('#pass-button').onclick=pass;$$('.inspect-chip').forEach(b=>b.onclick=()=>inspect(b.dataset.test));
  $('#rotate-item').onclick=()=>{data.rotation+=90;$('#item-art').style.transform=`rotateY(${data.rotation}deg) rotateZ(${Math.sin(data.rotation/90)*5}deg)`;toast('Turned over · inspect the maker’s mark')};
  let dragging=false,lastX=0;$('#item-visual').onpointerdown=e=>{dragging=true;lastX=e.clientX;$('#item-visual').setPointerCapture(e.pointerId)};$('#item-visual').onpointermove=e=>{if(dragging){const dx=e.clientX-lastX;lastX=e.clientX;data.rotation+=dx*.6;$('#item-art').style.transform=`rotateY(${data.rotation}deg)`}};$('#item-visual').onpointerup=()=>dragging=false;
  $('#sound-toggle').onclick=ambience;$('#help-toggle').onclick=openHelp;$('#end-day-button').onclick=closeDay;$('#modal-close').onclick=closeModal;$('#modal-backdrop').onclick=e=>{if(e.target.id==='modal-backdrop')closeModal()};
  $$('.rail-button').forEach(b=>b.onclick=()=>{const p=b.dataset.panel;$$('.rail-button').forEach(x=>x.classList.toggle('active',x===b));if(p==='ledger')openLedger();else if(p==='shop')openShop();else closeModal()});$$('[data-panel="ledger"],.link-button[data-panel="ledger"]').forEach(b=>b.onclick=openLedger);
  $('#door-hotspot').onclick=()=>{if(!data.active&&data.started)arrive();else if(!data.started)startShift();else toast('A customer is already at the counter.')};$('#display-hotspot').onclick=()=>data.inventory.length?openLedger():toast('Your display case is waiting for its first piece.');
  document.onkeydown=e=>{if(e.key==='Escape')closeModal();if(e.key.toLowerCase()==='e'&&!data.active&&data.started)arrive();if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){const dx=e.key.toLower==='a'||e.key==='ArrowLeft'?1:e.key.toLower==='d'||e.key==='ArrowRight'?-1:0;const dy=e.key.toLower==='w'||e.key==='ArrowUp'?1:e.key.toLower==='s'||e.key==='ArrowDown'?-1:0;data.lookX=clamp(data.lookX+dx*4,-20,20);data.lookY=clamp(data.lookY+dy*3,-12,12);$('#world').style.setProperty('--look-x',data.lookX+'px');$('#world').style.setProperty('--look-y',data.lookY+'px')}};
  $('#world').onmousemove=e=>{if(e.buttons)return;const r=$('#world').getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;$('#world').style.setProperty('--mouse-x',(x*7).toFixed(1)+'px');$('#world').style.setProperty('--mouse-y',(y*4).toFixed(1)+'px')};

  function ambience(){if(!data.sound){data.sound=true;$('#sound-wave').classList.add('on');$('#sound-toggle').style.color='#d5b875';try{const A=window.AudioContext||window.webkitAudioContext;if(A){const ctx=new A(),master=ctx.createGain();master.gain.value=.025;master.connect(ctx.destination);const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=110;gain.gain.value=.13;osc.connect(gain);gain.connect(master);osc.start();const noise=ctx.createBufferSource(),buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buffer.getChannelData(0);for(let n=0;n<d.length;n++)d[n]=Math.random()*2-1;noise.buffer=buffer;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=380;const ng=ctx.createGain();ng.gain.value=.18;noise.connect(filter);filter.connect(ng);ng.connect(master);noise.start();data.audio={ctx,master}}}catch(e){}}else{data.sound=false;$('#sound-wave').classList.remove('on');$('#sound-toggle').style.color='';if(data.audio)data.audio.master.gain.setTargetAtTime(0,data.audio.ctx.currentTime,.08)}}

  $('#world-prompt').textContent='WASD move  ·  E greet next visitor  ·  click to interact';refresh();
})();