/* MrStableCoin, browser part. Put these in your page and load /mrs/mrs.js:
     <div data-mrs="connect"></div>    the Connect Wallet button
     <div data-mrs="gate"></div>       "Connect" or "Subscribe to unlock"; empty for paid visitors
     <div data-mrs="admin"></div>      Admin; only ever filled for the admin wallet
     data-mrs-show="guest | locked | paid | owner"   shows an element only to those visitors
   Fires "mrs:change" on document with detail = {connected, wallet, owner, active, paid_until, ...}.
   Colours: set --mrs-accent, --mrs-accent-ink, --mrs-bg, --mrs-card, --mrs-ink, --mrs-mute, --mrs-line on :root.
   Hiding things here is only for looks. The server decides what a visitor may load. */
(()=>{
const BASE=new URL(document.currentScript.src).pathname.replace(/mrs\.js.*$/,'');
const css=`[data-mrs],.mrs-d{--a:var(--mrs-accent,#1f7a5c);--ai:var(--mrs-accent-ink,#fff);--b:var(--mrs-bg,#fff);--c:var(--mrs-card,#f5f7f6);--i:var(--mrs-ink,#14201c);--m:var(--mrs-mute,#5c6b66);--l:var(--mrs-line,#d8e0dd);color:var(--i);font-size:13px;line-height:1.45}
[data-mrs-show]:not(.mrs-on){display:none!important}
[data-mrs] *,.mrs-d *{box-sizing:border-box;min-width:0}[data-mrs] [hidden],.mrs-d [hidden]{display:none!important}
.mrs-b{font:600 13px/1.2 inherit;font-family:inherit;min-height:34px;padding:7px 13px;border-radius:8px;border:1px solid var(--l);background:var(--c);color:var(--i);cursor:pointer}
.mrs-b:hover{border-color:var(--a)}.mrs-b:disabled{opacity:.5;cursor:default}.mrs-b.p{background:var(--a);border-color:var(--a);color:var(--ai)}.mrs-b.x{background:#b3261e;border-color:#b3261e;color:#fff}
.mrs-b:focus-visible,.mrs-cp:focus-visible{outline:2px solid var(--a);outline-offset:2px}
.mrs-w{position:relative;display:inline-block}.mrs-w>.mrs-b{border-radius:99px;min-height:38px;padding:8px 17px;white-space:nowrap}
.mrs-menu{position:absolute;right:0;top:46px;z-index:50;width:min(300px,84vw);background:var(--b);border:1px solid var(--l);border-radius:12px;padding:14px;display:grid;gap:9px;box-shadow:0 14px 34px rgba(0,0,0,.45);text-align:left}
.mrs-n{color:var(--m);font-size:12.5px;margin:0}.mrs-n a{color:var(--a)}.mrs-ad{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;overflow-wrap:anywhere;margin:0}
.mrs-e{color:#e5534b;font-size:12.5px;margin:0;min-height:1em}.mrs-e.ok{color:var(--m)}
.mrs-cp{width:22px;height:22px;padding:0;margin:-4px 2px;border:0;border-radius:5px;background:none;color:inherit;opacity:.7;cursor:pointer;vertical-align:middle;display:inline-flex;align-items:center;justify-content:center}.mrs-cp:hover{opacity:1}.mrs-cp svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.5}
.mrs-g{max-width:460px;margin:48px auto;padding:30px 24px;background:var(--c);border:1px solid var(--l);border-radius:16px;text-align:center;display:grid;gap:12px;justify-items:center}
.mrs-g h2,.mrs-d h2{margin:0;font-size:21px}.mrs-pr{font-size:42px;font-weight:750;line-height:1;font-variant-numeric:tabular-nums}.mrs-pr small{font-size:15px;font-weight:500;color:var(--m)}
.mrs-g .mrs-b.p{min-height:46px;padding:10px 26px;font-size:16px}.mrs-r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mrs-g .mrs-r,.mrs-d .mrs-r{justify-content:center}.mrs-on1{border-color:var(--a);box-shadow:0 0 0 1px var(--a) inset}
.mrs-g canvas,.mrs-d canvas{width:220px;height:220px;border-radius:10px;image-rendering:pixelated}
dialog.mrs-d{background:var(--b);border:1px solid var(--l);border-radius:16px;padding:0;width:min(460px,94vw)}dialog.mrs-d::backdrop{background:rgba(0,0,0,.6)}dialog.mrs-d .mrs-g{margin:0;border:0;background:none}
.mrs-s{border-top:1px solid var(--l);padding:14px 0}.mrs-s.shut{padding:6px 0}.mrs-h{display:flex;justify-content:space-between;align-items:center;gap:12px}.mrs-h h2{margin:0;font-size:16px}.mrs-bd{display:grid;gap:10px;margin-top:10px}.mrs-s.shut .mrs-bd{display:none}
.mrs-t{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:7px}.mrs-t div{background:var(--c);border:1px solid var(--l);border-radius:9px;padding:7px 10px}.mrs-t b{display:block;font-size:17px}.mrs-t span{font-size:11px;color:var(--m)}
.mrs-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:9px;align-items:end}.mrs-f label{display:grid;gap:3px;font-size:12px;color:var(--m)}.mrs-f .wide{grid-column:span 2}
.mrs-f input,.mrs-f select,.mrs-r input[type=text]{font:inherit;font-size:13px;width:100%;min-height:34px;padding:5px 9px;border-radius:8px;border:1px solid var(--l);background:var(--c);color:var(--i)}.mrs-r input[type=text]{width:220px}
.mrs-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:9px}.mrs-lock{background:var(--c);border:1px solid var(--l);border-radius:10px;padding:11px 13px;display:grid;gap:5px;align-content:start}.mrs-lock .mrs-r{margin-top:5px}.mrs-lock .mrs-r input[type=text]{flex:1 1 230px;width:auto;background:var(--b)}.mrs-lock .mrs-e:empty{display:none}
.mrs-k{display:flex;gap:7px;align-items:center;color:var(--i)}.mrs-sc{overflow-x:auto}.mrs-sc table{width:100%;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}.mrs-sc :is(th,td){text-align:left;padding:5px 7px;border-bottom:1px solid var(--l);white-space:nowrap}.mrs-sc th{font-size:11px;color:var(--m);font-weight:600}
.mrs-tag{font-size:11px;font-weight:700;border-radius:99px;padding:1px 8px;border:1px solid var(--l)}.mrs-tag.g{background:#1d6b3a;border-color:#1d6b3a;color:#fff}.mrs-tag.r{background:#b3261e;border-color:#b3261e;color:#fff}.mrs-s a{color:var(--a)}
@media(max-width:560px){.mrs-f .wide{grid-column:auto}.mrs-f input,.mrs-f select,.mrs-r input[type=text]{font-size:16px}}`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- small helpers ---------- */
const $$=s=>[...document.querySelectorAll(s)];
const h=(t,p,...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p||{})){if(a==='class')e.className=v;else if(a.startsWith('on')||a in e&&a!=='list')e[a]=v;else e.setAttribute(a,v)}e.append(...k.flat().filter(x=>x!=null&&x!==false));return e};
const short=a=>a?a.slice(0,6)+'…'+a.slice(-6):'';
const day=ms=>new Date(ms).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const usd=m=>(m/1e6).toFixed(2);
const btn=(t,f,c)=>h('button',{type:'button',class:'mrs-b'+(c?' '+c:''),onclick:f},t);
const svg=d=>{const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path');s.setAttribute('viewBox','0 0 16 16');s.setAttribute('aria-hidden','true');p.setAttribute('d',d);s.append(p);return s};
const copyIcon=get=>{const C='M6 5.5h7v8.5H6zM3.5 10.5H3V2h7v1',b=h('button',{type:'button',class:'mrs-cp',title:'Copy wallet address','aria-label':'Copy wallet address'},svg(C));
  b.onclick=async e=>{e.preventDefault();const t=typeof get==='function'?get():get;if(!t)return;try{await navigator.clipboard.writeText(t);b.replaceChildren(svg('M3 8.5l3.5 3.5L13 4.5'))}catch(x){b.replaceChildren('!')}setTimeout(()=>b.replaceChildren(svg(C)),1300)};return b};
const addr=a=>h('span',{title:a},short(a),copyIcon(a));
async function api(path,data){
  let r,j={};
  try{r=await fetch(BASE+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});j=await r.json()}catch(e){if(!r)throw Error('The site could not be reached. Check your connection.')}
  if(!r.ok)throw Object.assign(Error(j.error||'Something went wrong. Try again.'),{code:r.status});
  return j;
}
const store={get:k=>{try{return localStorage.getItem('mrs.'+k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem('mrs.'+k):localStorage.setItem('mrs.'+k,v)}catch(e){}}};

/* ---------- wallets (Wallet Standard: Phantom, Solflare, Backpack...) ---------- */
let me={},wallets=[],live=null,note='',bad=false,busy=false,menu=false;
const isSol=a=>/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a.address);
const reg={register:(...ws)=>{ws.forEach(w=>{const f=w.features||{};if(f['standard:connect']&&f['solana:signMessage']&&[...w.chains||[]].some(c=>c.startsWith('solana:'))&&!wallets.some(x=>x.name===w.name))wallets.push(w)});if(me.connected)follow();return()=>{}}};
addEventListener('wallet-standard:register-wallet',e=>{try{e.detail(reg)}catch(x){}});
const find=()=>dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:reg}));
async function open(w,silent){const r=await w.features['standard:connect'].connect(silent?{silent:true}:undefined);return [...(r&&r.accounts||w.accounts||[])].filter(isSol)}
/* The sign-in belongs to one account. If the person switches to another one in their wallet app, or disconnects there,
   this page signs out: at once while it is open, or when it is next opened. */
const followed=new WeakSet();let checked='';
async function follow(){
  const w=live?live.w:wallets.find(x=>x.name===store.get('wallet'))||(wallets.length===1?wallets[0]:null);if(!w||!me.connected)return;
  const ev=w.features['standard:events'];
  if(ev&&!followed.has(w)){followed.add(w);ev.on('change',p=>{if(p.accounts&&!busy&&me.connected&&(live?live.w===w:w.name===(store.get('wallet')||w.name)))moved([...p.accounts].filter(isSol))})}
  if(live||checked===me.wallet)return;checked=me.wallet;     // after a reload: ask quietly, once, which account is in use
  let a=[];try{a=await open(w,true)}catch(e){}if(a.length&&me.connected)moved(a);      // no answer (wallet locked) changes nothing
}
async function moved(accts){
  if(accts.some(a=>a.address===me.wallet))return;
  live=null;checked='';const m=await api('logout',{}).catch(()=>null);if(!m)return setTimeout(refresh,1000);
  apply(m);say(accts.length?'You switched to '+short(accts[0].address)+' in your wallet. Click Connect Wallet to use it here.':'Your wallet was disconnected. Click Connect Wallet to continue.');
}
const say=(t,b)=>{note=t||'';bad=!!b;drawConnect()};
const sign=async(w,acct,text)=>Array.from((await w.features['solana:signMessage'].signMessage({account:acct,message:new TextEncoder().encode(text)}))[0].signature,b=>b.toString(16).padStart(2,'0')).join('');
async function connect(w){
  if(busy)return;busy=true;menu=false;say('Approve the request in '+w.name+'.');
  try{
    const acct=(await open(w))[0];if(!acct)throw Error('That wallet shared no Solana address.');
    const c=await api('challenge',{wallet:acct.address});
    say('Approve the free sign-in message in '+w.name+'. It moves nothing.');
    const m=await api('login',{nonce:c.nonce,signature:await sign(w,acct,c.message)});
    live={w,acct};store.set('wallet',w.name);note='';apply(m);follow();
  }catch(e){say(e.code||/shared no|reached/.test(e.message)?e.message:'Not connected: the request was declined.',true)}
  busy=false;
}
/* After a page reload the sign-in is remembered, but the wallet app has to be woken up again to pay. */
async function wake(){
  if(live&&live.acct.address===me.wallet)return live;
  find();const w=wallets.find(x=>x.name===store.get('wallet'))||wallets[0];if(!w)throw Error('Your wallet app was not found in this browser. Use the phone code instead.');
  let a=[];try{a=await open(w,true)}catch(e){}if(!a.some(x=>x.address===me.wallet))a=await open(w);
  const acct=a.find(x=>x.address===me.wallet);if(!acct)throw Error('Switch '+w.name+' to '+short(me.wallet)+', then try again.');
  return live={w,acct};
}
async function disconnect(){menu=false;const m=await api('logout',{});try{const d=live&&live.w.features['standard:disconnect'];if(d)await d.disconnect()}catch(e){}live=null;store.set('wallet');apply(m)}
function drawConnect(){
  $$('[data-mrs=connect]').forEach(root=>{
    const b=btn(me.connected?short(me.wallet):busy?'Connecting…':'Connect Wallet',e=>{e.stopPropagation();if(!me.connected){find();if(wallets.length===1)return connect(wallets[0])}menu=!menu;note='';drawConnect()},me.connected?'':'p');
    b.setAttribute('aria-expanded',menu);
    const box=h('div',{class:'mrs-w'},b);
    if(menu||note){
      const M=h('div',{class:'mrs-menu',role:'status'});
      if(note)M.append(h('p',{class:'mrs-e'+(bad?'':' ok')},note));
      if(menu&&me.connected)M.append(h('p',{class:'mrs-ad'},me.wallet,copyIcon(me.wallet)),h('p',{class:'mrs-n'},me.owner?'Admin wallet':me.active?'Subscribed until '+day(me.paid_until):'No active subscription'),
        me.active&&!me.owner&&me.open?btn('Add another '+me.days+' days',()=>{menu=false;drawConnect();payDialog()}):'',btn('Disconnect',()=>disconnect().catch(e=>say(e.message,true))));
      else if(menu){wallets.forEach(w=>M.append(btn(w.name,()=>connect(w))));
        if(!wallets.length)M.append(h('p',{class:'mrs-n'},'No Solana wallet found in this browser. Install ',h('a',{href:'https://phantom.com/download',target:'_blank',rel:'noopener'},'Phantom'),', then reload this page.'))}
      M.onclick=e=>e.stopPropagation();box.append(M);
    }
    root.replaceChildren(box);
  });
}
document.addEventListener('click',()=>{if(menu||note&&!busy){menu=false;note='';drawConnect()}});

/* ---------- pay ---------- */
let coin='USDC';
function payPanel(done){
  if(!me.coins.includes(coin))coin=me.coins[0];
  const msg=h('p',{class:'mrs-e',role:'status'}),qr=h('div',{hidden:true}),coins=h('div',{class:'mrs-r'}),start=me.paid_until||0;let polling=0;
  const tell=(t,b)=>{msg.textContent=t;msg.classList.toggle('ok',!b)};
  const pay=btn('',async()=>{
    pay.disabled=true;let sent=false;
    try{
      tell('Opening your wallet…');const L=await wake(),send=L.w.features['solana:signAndSendTransaction'];
      if(!send)throw Error('This wallet can’t pay from a web page. Use the phone code instead.');
      const o=await api('pay',{token:coin});sent=true;tell('Approve '+o.amount.toFixed(2)+' '+o.token+' in your wallet.');
      await send.signAndSendTransaction({account:L.acct,transaction:Uint8Array.from(atob(o.tx),c=>c.charCodeAt(0)),chain:'solana:mainnet'});
      tell('Sent. Waiting for Solana to confirm…');poll(90);
    }catch(e){
      // A wallet can report a problem after it has already sent, so keep looking for a little while either way.
      if(sent&&!e.code){tell('Not completed. If your wallet shows the payment went through, wait a moment: it is picked up by itself.',true);poll(15)}else tell(e.message,true);
      pay.disabled=false;
    }
  },'p');
  const label=()=>{pay.textContent='Pay '+me.price.toFixed(2)+' '+coin;coins.replaceChildren(...(me.coins.length>1?me.coins.map(c=>btn(c,()=>{coin=c;qr.hidden=true;label()},c===coin?'mrs-on1':'')):[]))};label();
  async function poll(n){
    const id=++polling;
    for(let i=0;i<n&&id===polling&&msg.isConnected;i++){
      await new Promise(r=>setTimeout(r,2500));
      try{const m=await api('check',{});if((m.paid_until||0)>start){polling=0;tell('Paid. Thank you.');apply(m);if(done)done();return}}catch(e){if(e.code===401)return}
    }
    if(id===polling&&msg.isConnected&&n>20)tell('Not found yet. You can leave this page: the payment is still picked up when it arrives.');
  }
  const phone=btn('Pay from my phone',async()=>{
    if(!qr.hidden){qr.hidden=true;return}
    try{
      const o=await api('qr',{token:coin});
      if(!window.qrcode)await new Promise((ok,no)=>document.head.append(h('script',{src:BASE+'qrcode.js',onload:ok,onerror:()=>no(Error('The code could not load. Try again.'))})));
      const q=window.qrcode(0,'M');q.addData(o.url);q.make();const n=q.getModuleCount(),z=6,c=h('canvas',{role:'img','aria-label':'Payment code for a Solana wallet app'});c.width=c.height=(n+8)*z;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';
      for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))g.fillRect((k+4)*z,(r+4)*z,z,z);
      qr.replaceChildren(c,h('p',{class:'mrs-n'},'Scan with the wallet app on your phone. The subscription goes to '+short(me.wallet)+', whichever wallet pays.'));qr.hidden=false;tell('Waiting for the payment…');poll(240);
    }catch(e){tell(e.message,true)}
  });
  return [h('div',{class:'mrs-pr'},'$'+me.price.toFixed(2),h('small',{},' for '+me.days+' days')),...(me.open?[coins,pay,phone,qr,msg]:[h('p',{class:'mrs-n'},'Subscriptions are not open yet. Check back soon.')])];
}
function payDialog(){const d=h('dialog',{class:'mrs-d'});d.append(h('div',{class:'mrs-g'},h('h2',{},'Add '+me.days+' days'),...payPanel(()=>setTimeout(()=>d.close(),1200)),btn('Close',()=>d.close())));d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
let gateKey='';
function drawGate(){
  const key=JSON.stringify([me.wallet,me.active,me.price,me.days,me.coins,me.open]);if(key===gateKey)return;gateKey=key;
  $$('[data-mrs=gate]').forEach(root=>{
    if(me.active)return root.replaceChildren();
    if(!me.connected)return root.replaceChildren(h('div',{class:'mrs-g'},h('h2',{},root.dataset.title||me.name),h('p',{class:'mrs-n'},root.dataset.text||''),h('p',{class:'mrs-n'},'Connect your Solana wallet at the top right to start.')));
    root.replaceChildren(h('div',{class:'mrs-g'},h('h2',{},'Subscribe to unlock'),h('p',{class:'mrs-n'},me.paid_until?'Your subscription ended '+day(me.paid_until)+'. Renew to get back in.':root.dataset.text||''),...payPanel()));
  });
}

/* ---------- admin ---------- */
let D=null,filter='all',shut={};try{shut=JSON.parse(store.get('shut'))||{}}catch(e){}
const A={};
function section(k,title,...body){
  const t=btn('',()=>{shut[k]=!shut[k];store.set('shut',JSON.stringify(shut));draw()}),s=h('section',{class:'mrs-s'},h('div',{class:'mrs-h'},h('h2',{},title),t),h('div',{class:'mrs-bd'},...body));
  const draw=()=>{s.classList.toggle('shut',!!shut[k]);t.textContent=shut[k]?'Expand':'Collapse';t.setAttribute('aria-expanded',!shut[k]);t.setAttribute('aria-label',t.textContent+' '+title)};draw();return s;
}
const field=(k,label,p,wide)=>h('label',{class:wide?'wide':''},label,A[k]=h('input',p||{type:'text',autocomplete:'off',spellcheck:false}));
const act=(m,f)=>async()=>{const e=A[m];e.textContent='…';e.classList.add('ok');try{e.textContent=await f()||'';await loadAdmin()}catch(x){e.textContent=x.message;e.classList.remove('ok')}};
/* The receiving and admin wallets are sealed: each change is signed by the admin wallet, and the server checks that signature. */
function sealed(kind,title,help){
  const now=h('p',{class:'mrs-ad'}),state=h('p',{class:'mrs-n'}),msg=h('p',{class:'mrs-e',role:'status'}),inp=h('input',{type:'text',autocomplete:'off',spellcheck:false,placeholder:'New Solana address','aria-label':'New '+title.toLowerCase()}),box=h('div',{class:'mrs-r',hidden:true});
  const tell=(t,b)=>{msg.textContent=t;msg.classList.toggle('ok',!b)},chg=btn('Change',()=>{box.hidden=!box.hidden;tell('');if(!box.hidden)inp.focus()});
  const go=btn('Approve with admin wallet',async()=>{
    go.disabled=true;
    try{const p=await api('admin/propose',{kind,address:inp.value.trim()}),L=await wake();tell('Check the address in '+L.w.name+', then sign. It is free.');
      let sig;try{sig=await sign(L.w,L.acct,p.message)}catch(e){throw Error('Not signed. Nothing was changed.')}
      await api('admin/approve',{nonce:p.nonce,signature:sig});inp.value='';box.hidden=true;tell('Changed and sealed.');apply(await api('me'));
    }catch(e){tell(e.message,true)}go.disabled=false},'p');
  box.append(inp,go);
  A['set_'+kind]=(a,t,warn)=>{now.replaceChildren(...(a?[a,copyIcon(a)]:['Not set']));state.textContent=t;state.classList.toggle('mrs-e',!!warn);chg.textContent=a?'Change':'Add'};
  return h('div',{class:'mrs-lock'},h('div',{class:'mrs-h'},h('b',{},title),chg),now,state,h('p',{class:'mrs-n'},help),box,msg);
}
const line=m=>A[m]=h('span',{class:'mrs-e ok',role:'status'});
function buildAdmin(root){
  const num=(min,step)=>({type:'number',min,step});
  root.replaceChildren(
    section('admin',me.name+' Admin',A.tiles=h('div',{class:'mrs-t'}),A.todo=h('p',{class:'mrs-e'}),h('div',{class:'mrs-two'},sealed('wallet','Receiving wallet','All subscriptions are paid here. Only a signature from the admin wallet can change it.'),sealed('admin','Admin wallet','The only way into Admin. Changing it removes this wallet right away.')),
      h('div',{class:'mrs-f'},field('name','App name',{type:'text',maxLength:60}),field('price','Subscription price (USD)',num(0.01,0.01)),field('days','Subscription length (days)',num(1,1)),),
      h('div',{class:'mrs-r'},h('label',{class:'mrs-k'},A.usdc=h('input',{type:'checkbox'}),'Accept USDC'),h('label',{class:'mrs-k'},A.usdt=h('input',{type:'checkbox'}),'Accept USDT')),
      h('div',{class:'mrs-r'},btn('Save settings',act('m1',async()=>{
        const b={};['name','price','days'].forEach(k=>b[k]=A[k].value);b.usdc=A.usdc.checked;b.usdt=A.usdt.checked;await api('admin/settings',b);D=null;apply(await api('me'));return 'Saved.'}),'p'),line('m1')),A.ver=h('p',{class:'mrs-n'})),
    section('subs','Subscribers',A.filt=h('div',{class:'mrs-r'}),A.subs=h('div',{class:'mrs-sc'})),
    section('pays','Payments',A.pays=h('div',{class:'mrs-sc'}),A.state=h('p',{class:'mrs-n'}),h('div',{class:'mrs-r'},btn('Check Solana now',act('m2',async()=>{const r=await api('admin/check',{});return r.error?'Problem: '+r.error:r.new+' new payment(s).'})),line('m2')),
      h('b',{},'Delete history'),h('p',{class:'mrs-n'},'Deletes every payment and subscriber, so everyone loses access. Settings stay and a backup is saved first. Payments still on their way are not counted afterwards.'),
      h('div',{class:'mrs-r'},A.del=h('input',{type:'text',placeholder:'Type DELETE to confirm','aria-label':'Type DELETE to confirm',autocomplete:'off',oninput:()=>A.delb.disabled=A.del.value.trim()!=='DELETE'}),A.delb=btn('Delete all history',act('m3',async()=>{const r=await api('admin/clear',{confirm:A.del.value.trim()});A.del.value='';A.delb.disabled=true;return 'Deleted '+r.payments+' payment(s) and '+r.subs+' subscriber(s). Backup: '+r.backup}),'x'),line('m3')),
      h('b',{},'Record a payment by hand'),h('div',{class:'mrs-f'},field('rw','Wallet to credit',null,1),h('label',{},'Coin',A.rt=h('select',{},h('option',{},'USDC'),h('option',{},'USDT'))),field('ra','Amount (USD)',num(0.01,0.01)),field('rx','Transaction ID (optional)'),field('rd','Date paid',{type:'date'})),
      h('div',{class:'mrs-r'},btn('Record payment',act('m4',async()=>{const d=A.rd.value;await api('admin/record',{wallet:A.rw.value,token:A.rt.value,amount:A.ra.value,tx:A.rx.value,at:d?new Date(d+'T12:00:00').getTime():0});['rw','ra','rx','rd'].forEach(k=>A[k].value='');return 'Recorded.'})),line('m4'))));
  A.delb.disabled=true;
  const l=A.rw.parentNode;l.replaceChildren(h('span',{},l.firstChild,copyIcon(()=>A.rw.value)),A.rw);
}
const table=(heads,rows,none)=>h('table',{},h('thead',{},h('tr',{},...heads.map(x=>h('th',{},x)))),h('tbody',{},...(rows.length?rows.map(r=>h('tr',{},...r.map(x=>h('td',{},x)))):[h('tr',{},h('td',{colSpan:heads.length},none))])));
function drawAdmin(fresh){
  const now=Date.now(),on=s=>s.paid_until>now,c=D.config,tot=t=>(D.totals.find(x=>x.token===t)||{micro:0}).micro;
  if(fresh){['name','price','days'].forEach(k=>A[k].value=c[k]);A.usdc.checked=c.usdc;A.usdt.checked=c.usdt}
  A.todo.textContent=!c.sealed?'Payments are stopped. A saved wallet address was changed without your admin wallet’s signature. Find out how, then approve the right address below.':c.wallet?'':'Add your receiving wallet below. Nobody can subscribe until you do.';A.todo.hidden=c.sealed&&!!c.wallet;
  A.set_wallet(c.wallet,c.wallet?'Sealed: signed by the admin wallet on '+day(c.approved)+'.':!c.sealed?'The saved address has no valid signature and is not used.':'',!c.sealed);A.set_admin(c.admin,'');
  A.tiles.replaceChildren(...[[D.subs.filter(on).length,'Paid up'],[D.subs.filter(s=>!on(s)).length,'Ended'],['$'+usd(tot('USDC')),'USDC received'],['$'+usd(tot('USDT')),'USDT received'],[D.waiting,'Open checkouts']].map(([v,k])=>h('div',{},h('b',{},String(v)),h('span',{},k))));
  A.filt.replaceChildren(...[['all','All'],['on','Paid up'],['off','Ended']].map(([k,t])=>btn(t,()=>{filter=k;drawAdmin()},filter===k?'mrs-on1':'')));
  const left=s=>{if(!s.paid_until)return '–';const d=Math.ceil(Math.abs(s.paid_until-now)/864e5),n=d+' day'+(d===1?'':'s');return h('span',{},h('b',{},day(s.paid_until)),on(s)?' ('+n+' left)':' (ended '+n+' ago)')};
  A.subs.replaceChildren(table(['Wallet','Status','Paid until','Total paid'],D.subs.filter(s=>filter==='all'||(filter==='on')===on(s)).map(s=>[addr(s.wallet),h('span',{class:'mrs-tag '+(on(s)?'g':'r')},on(s)?'Paid up':'Ended'),left(s),'$'+usd(s.total)]),D.subs.length?'Nobody matches this filter.':'No subscribers yet.'));
  A.pays.replaceChildren(table(['Date','Wallet','Amount','Added','Transaction'],D.payments.map(p=>[day(p.at),addr(p.wallet),usd(p.micro)+' '+p.token,p.periods?p.periods+' period'+(p.periods===1?'':'s'):'Too little',p.manual?'By hand':h('a',{href:'https://solscan.io/tx/'+encodeURIComponent(p.tx),target:'_blank',rel:'noopener'},p.tx.slice(0,8)+'…')]),'No payments yet.'));
  A.state.textContent=D.status.last?'Last checked '+new Date(D.status.last).toLocaleTimeString()+(D.status.error?'. Problem: '+D.status.error:'. No problems.'):'Not checked yet.';
  A.ver.textContent='MrStableCoin '+D.version;
}
async function loadAdmin(){
  const root=$$('[data-mrs=admin]')[0];if(!root)return;
  if(!me.owner){root.replaceChildren();D=null;return}
  const d=await api('admin/data',{}),fresh=!D;if(!me.owner)return;D=d;if(!root.firstChild)buildAdmin(root);drawAdmin(fresh);
}
function apply(m){
  me=m;const st=[!m.connected&&'guest',!m.active&&'locked',m.active&&'paid',m.owner&&'owner'];
  $$('[data-mrs-show]').forEach(e=>e.classList.toggle('mrs-on',st.includes(e.dataset.mrsShow)));
  drawConnect();drawGate();loadAdmin().catch(()=>{});
  document.dispatchEvent(new CustomEvent('mrs:change',{detail:m}));
}
const refresh=()=>api('me').then(m=>{if(JSON.stringify(m)!==JSON.stringify(me)&&!busy)apply(m);else if(me.owner)loadAdmin().catch(()=>{})});
window.MrStableCoin={refresh,get me(){return me}};
find();refresh().then(follow).catch(e=>say(e.message,true));setInterval(()=>refresh().catch(()=>{}),30000);
})();
