/* MrStableCoin 2, other networks: SUI (Slush), Ethereum, Arbitrum and HyperEVM (MetaMask, Rabby, Backpack, Phantom), and
   Solana from a Ledger (untested, only when the app switches it on). Served after the core page script as part of /mrs/mrs.js.
   Adds a network choice to Connect Wallet, a Pay panel and renewing for each network, and in Admin a sealed receiving
   wallet card per network plus a network label on every wallet. A network shows only once the app switches it on and the
   owner has approved its receiving wallet in Admin. Talks only to its own site (relative URLs under mrs/). */
(function(){
'use strict';
var SUI=/^0x[0-9a-f]{64}$/,SOL=/^[1-9A-HJ-NP-Za-km-z]{32,44}$/,CHAIN='sui:mainnet';
function post(p,b){return fetch('mrs/'+p,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})})
  .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw Error(j.error||'Something went wrong. Try again.');return j})})}
function me(){return (window.MrStableCoin&&window.MrStableCoin.me)||{}}
function isSui(a){return SUI.test(String(a||''))}
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(t,f,c){var b=mk('button','mrs-b'+(c?' '+c:''),t);b.type='button';b.onclick=f;return b}
function day(ms){return new Date(ms).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
function refresh(){return window.MrStableCoin&&window.MrStableCoin.refresh?window.MrStableCoin.refresh():Promise.resolve()}
var no=function(e){return /reject|declin|cancel|denied|closed/i.test(String(e&&e.message||e))};

/* ---------- wallets (Wallet Standard): Slush for Sui; Solana wallets only for the admin's approval signature */
var suiW=[],solW=[];
var reg={register:function(){[].forEach.call(arguments,function(w){var f=w&&w.features||{},ch=[].slice.call(w&&w.chains||[]).map(String);
  if(f['standard:connect']&&f['sui:signPersonalMessage']&&ch.some(function(c){return c.indexOf('sui:')===0})&&/slush/i.test(w.name)&&!suiW.some(function(x){return x.name===w.name}))suiW.push(w);
  if(f['standard:connect']&&f['solana:signMessage']&&!solW.some(function(x){return x.name===w.name}))solW.push(w)});return function(){}}};
addEventListener('wallet-standard:register-wallet',function(e){try{e.detail(reg)}catch(x){}});
function find(){dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:reg}))}
find();
function slush(){find();return suiW[0]||null}
var live=null;
function norm(a){a=String(a||'').trim().toLowerCase();var m=/^0x([0-9a-f]{1,64})$/.exec(a);return m?'0x'+m[1].padStart(64,'0'):''}
/* every Sui account the wallet has shared with this site: the connect answer and the wallet's own list together */
function accounts(w,silent){return Promise.resolve(w.features['standard:connect'].connect(silent?{silent:true}:undefined)).then(function(r){
  var seen={},out=[];[].slice.call(r&&r.accounts||[]).concat([].slice.call(w.accounts||[])).forEach(function(a){var n=norm(a&&a.address);if(n&&!seen[n]){seen[n]=1;out.push(a)}});return out})}
/* Slush, switched to this address (asked quietly first) */
function wake(addr){
  if(live&&norm(live.acct.address)===addr)return Promise.resolve(live);
  var w=slush();if(!w)return Promise.reject(Error('Slush was not found in this browser. Install it from slush.app, then reload this page.'));
  return accounts(w,true).catch(function(){return []}).then(function(a){if(a.some(function(x){return norm(x.address)===addr}))return a;
    /* Slush answers a repeat connect with the accounts it already shared, without asking: let go of the site once so it
       asks again and the right account can be picked */
    var d=w.features['standard:disconnect'];return accounts(w).then(function(b){if(b.some(function(x){return norm(x.address)===addr})||!d)return b;
      return Promise.resolve(d.disconnect()).catch(function(){}).then(function(){return accounts(w)})})}).then(function(a){
    var acct=a.filter(function(x){return norm(x.address)===addr})[0];
    if(!acct)throw Error('Slush did not share '+addr.slice(0,6)+'…'+addr.slice(-6)+'. When Slush asks which account to connect, pick that one, then try again.');
    return live={w:w,acct:acct}})}
function personal(L,text){return L.w.features['sui:signPersonalMessage'].signPersonalMessage({account:L.acct,message:new TextEncoder().encode(text)}).then(function(s){return s.signature})}

/* ---------- sign in with Slush */
var busy=false;
/* sign in with one chosen Slush account */
function login(tell,w,acct){
  busy=true;var L={w:w,acct:acct},addr=norm(acct.address);tell('Sign the message in Slush with '+addr.slice(0,6)+'…'+addr.slice(-4)+'. It is free.');
  return post('sui/challenge',{wallet:addr}).then(function(c){
    return personal(L,c.message).catch(function(){throw Error('Not signed. You are not signed in.')}).then(function(sig){return post('sui/login',{nonce:c.nonce,signature:sig})})
  }).then(function(){live=L;try{localStorage.removeItem('mrs.wallet')}catch(x){}return refresh()}).then(function(){busy=false},function(e){busy=false;throw e})}
/* Slush gives the site only the accounts it already shared, without asking again.
   So the person sees which account(s) Slush shared and picks one, or asks Slush for another one. */
function pickAccount(M,tell,done){
  var w=slush();if(!w){tell('Slush was not found in this browser. Install it from slush.app, then reload this page.',true);return}
  var draw=function(a){msg2.textContent='';
    M.replaceChildren(mk('p','mrs-n',a.length?'Sign in with this Slush account:':'Slush did not share an account.'));
    a.forEach(function(x){var n=norm(x.address);var b=bt(n.slice(0,6)+'…'+n.slice(-6),function(){login(tell,w,x).then(done).catch(function(e){tell(e.message,true)})},'p');b.title=n;M.append(b)});
    var d=w.features['standard:disconnect'];
    M.append(bt('Use another Slush account',function(){tell('In Slush, pick the account you want.');
      Promise.resolve(d?d.disconnect():0).catch(function(){}).then(function(){return accounts(w)}).then(function(b){tell('');draw(b)},function(){tell('Slush did not connect. Try again.',true)})}),msg2);
  },msg2=mk('p','mrs-e ok');
  tell=function(t,bad){msg2.textContent=t||'';msg2.className='mrs-e'+(bad?'':' ok')};
  tell('Opening Slush…');M.replaceChildren(msg2);
  accounts(w).then(draw,function(){draw([])})}

/* Connect Wallet: when Slush is in this browser and Sui payments are open, ask which network first.
   The Solana choice hands the click back to the kit, which then works exactly as before. */
var pass=false;
/* Admin warns plainly when a receiving wallet fails its check (payments on that network are off) */
var WFAIL={};function wfail(k,bad){WFAIL[k]=!!bad;var root=document.querySelector('[data-mrs=admin]');if(!root)return;var L=Object.keys(WFAIL).filter(function(x){return WFAIL[x]});
  var b=root.querySelector('.mrs-wfail');if(!L.length){if(b)b.remove();return}
  if(!b){b=mk('p','mrs-wfail');b.setAttribute('role','alert');b.style.cssText=WARNCSS+';margin:0 0 10px';root.insertBefore(b,root.firstChild)}
  b.textContent='\u26A0 Receiving wallet check failed: '+L.join(', ')+'. New payments on '+(L.length>1?'these networks':'that network')+' are off until you approve the wallet again in its card below. Subscribers can still sign in.'}
var WARNCSS='padding:8px 10px;border:1px solid #ff5a5a;border-radius:8px;color:#ff8080;font-weight:600;background:rgba(255,90,90,.08)';
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('[data-mrs=connect] .mrs-w > button');if(!b)return;
  var m=me();if(pass){pass=false;return}
  if(m.connected||!((m.sui&&(m.sui.open||m.sui.signin))||(m.evm&&(m.evm.open||evmIn().length))))return;
  e.stopPropagation();e.preventDefault();chooser(b);
},true);
function chooser(b){
  var box=b.parentNode,old=box.querySelector('.mrs-suich');if(old){old.remove();return}
  var M=mk('div','mrs-menu mrs-suich'),msg=mk('p','mrs-e ok');M.setAttribute('role','status');
  var tell=function(t,bad){msg.textContent=t||'';msg.className='mrs-e'+(bad?'':' ok')};
  /* first the network, then that network's wallets */
  M.append(mk('p','mrs-n','Choose a network. Each network is its own subscription: pay with the same wallet each time.'),
    lbt('sol','Solana',function(){M.remove();pass=true;b.click()}),
    lbt('sui','SUI',function(){M.replaceChildren(mk('p','mrs-n','SUI wallet'));var w=slush();
      if(w)M.append(bt('Slush',function(){pickAccount(M,tell,function(){M.remove()})}));
      else{var q=mk('p','mrs-n','No SUI wallet found in this browser. Install ');var a=mk('a',null,'Slush');a.href='https://slush.app';a.target='_blank';a.rel='noopener';q.append(a,', then reload this page.');M.append(q)}
      M.append(msg)}),
    lbt('eth','Ethereum',function(){evmMenu(M,tell,msg,'eth')}),
    lbt('arb','Arbitrum',function(){evmMenu(M,tell,msg,'arb')}),
    lbt('hyper','HyperEVM',function(){evmMenu(M,tell,msg,'hyper')}),msg);
  /* a network whose payments are closed (or whose receiving wallet fails its check) keeps its sign-in
     button while someone holds paid time from it, so a wallet problem never locks out a subscriber */
  var mm=me();if(!(mm.sui&&(mm.sui.open||mm.sui.signin)))[].forEach.call(M.querySelectorAll('button'),function(x){if(/^\s*SUI$/.test(x.textContent))x.remove()});
  if(!(evmHas('arb')||evmIn().indexOf('arb')>=0))[].forEach.call(M.querySelectorAll('button'),function(x){if(/^\s*Arbitrum$/.test(x.textContent))x.remove()});
  if(!(evmHas('hyper')||evmIn().indexOf('hyper')>=0))[].forEach.call(M.querySelectorAll('button'),function(x){if(/^\s*HyperEVM$/.test(x.textContent))x.remove()});
  if(!(evmHas('eth')||evmIn().indexOf('eth')>=0))[].forEach.call(M.querySelectorAll('button'),function(x){if(/^\s*Ethereum$/.test(x.textContent))x.remove()});
  M.onclick=function(e){e.stopPropagation()};box.append(M);
  setTimeout(function(){document.addEventListener('click',function off(){document.removeEventListener('click',off);if(!busy)M.remove()})},0)}

/* ---------- Solana with a Ledger (UNTESTED with a real device; only when the app lists "ledger"). A Ledger can't sign the kit's plain sign-in message, so it signs a sign-in transaction
   instead: it only carries the sign-in text, and it is never sent (the server checks it and hands out the normal session;
   see ledger.py). Two ways: plugged into this computer (USB, Ledger's own library shipped with the app, Chrome, Brave or
   Edge on a computer), or a Ledger added to Phantom. Paying is the normal Solana Pay button either way. */
function b64u(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function u64(u){var t='';for(var i=0;i<u.length;i++)t+=String.fromCharCode(u[i]);return btoa(t)}
var B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
function b58(u){var d=[],z=0,o='',i,j,c;while(z<u.length&&!u[z])z++;
  for(i=0;i<u.length;i++){c=u[i];for(j=0;j<d.length;j++){c+=d[j]*256;d[j]=c%58;c=c/58|0}while(c){d.push(c%58);c=c/58|0}}
  for(i=0;i<z;i++)o+='1';for(j=d.length-1;j>=0;j--)o+=B58[d[j]];return o}
function b58d(s){var d=[];for(var i=0;i<s.length;i++){var c=B58.indexOf(s[i]);if(c<0)throw Error('bad');for(var j=0;j<d.length;j++){c+=d[j]*58;d[j]=c&255;c>>=8}while(c){d.push(c&255);c>>=8}}
  for(i=0;i<s.length&&s[i]==='1';i++)d.push(0);return Uint8Array.from(d.reverse())}
var HID=!!(navigator.hid&&window.isSecureContext),ledP=null;
function ledLib(){return ledP||(ledP=new Promise(function(ok,bad){var s=document.createElement('script');s.src='mrs/ledger-lib.js';
  s.onload=function(){window.MrsLedgerLib?ok(window.MrsLedgerLib):bad(Error('The Ledger part did not load. Reload the page.'))};s.onerror=function(){ledP=null;bad(Error('The Ledger part did not load. Reload the page.'))};document.head.append(s)}))}
function ledErr(e){var m=String(e&&(e.message||e.statusText||e.name)||e||''),c=e&&e.statusCode;
  if(c===0x6985||/denied|reject|cancel/i.test(m))return 'Not signed on the Ledger.';
  if(c===0x6808||/blind/i.test(m))return 'The Ledger asked for blind signing. On the Ledger, open the Solana app, Settings, turn on "Allow blind signing", sign, then turn it off again.';
  if(c===0x6e00||c===0x6d00||c===0x6a83||c===0x6e01||/CLA_NOT_SUPPORTED|INS_NOT_SUPPORTED|app.*not.*open|locked/i.test(m)||c===0x5515)return 'Unlock the Ledger and open its Solana app, then try again.';
  if(/No device selected|NotFoundError|requestDevice/i.test(m))return 'No Ledger was picked. Plug it in, unlock it, and pick it in the browser’s list.';
  if(/busy|already open|claimed|InvalidStateError/i.test(m))return 'Another app is using the Ledger (Ledger Live or a wallet). Close it, then try again.';
  return m||'The Ledger did not answer. Unplug it, plug it in again, and try again.'}
function saved(){try{var x=JSON.parse(localStorage.getItem('mrs.ledger')||'null');return x&&SOL.test(x.address)&&x.path?x:null}catch(e){return null}}
var PATHS=["44'/501'/0'","44'/501'/1'","44'/501'/2'","44'/501'/3'","44'/501'/4'","44'/501'","44'/501'/0'/0'","44'/501'/1'/0'","44'/501'/2'/0'","44'/501'/3'/0'","44'/501'/4'/0'"];
function ledgerMenu(M){
  var msg=mk('p','mrs-e ok');msg.setAttribute('role','status');var tell=function(t,bad){msg.textContent=t||'';msg.className='mrs-e'+(bad?'':' ok')};
  M.replaceChildren(mk('p','mrs-n','Ledger'));
  if(HID){ledLib().catch(function(){});
    M.append(bt('Plugged into this computer',function(){ledgerUsb(M,tell)}))}
  else M.append(mk('p','mrs-n','Plugging a Ledger in works in Chrome, Brave or Edge on a computer, not in this browser.'));
  find();var ws=solW.filter(function(w){return w.features['solana:signTransaction']&&w.name!=='Ledger'});
  ws.forEach(function(w){M.append(bt('In '+w.name,function(){ledgerInWallet(w,tell).then(function(){M.remove()},function(e){busy=false;tell(e.message,true)})}))});
  M.append(mk('p','mrs-n','Unlock the Ledger and open its Solana app first.'),msg)}
/* straight from the device: read its addresses, the person picks one */
function ledgerUsb(M,tell){
  if(busy)return;busy=true;tell('Pick your Ledger in the browser’s list…');
  ledLib().then(function(L){var out=[],k=0;
    function next(){if(k>=PATHS.length)return Promise.resolve(out);var p=PATHS[k++];
      return L.address(p).then(function(a){var s=b58(a);if(!out.some(function(o){return o.address===s}))out.push({address:s,path:p});tell('Reading addresses from the Ledger… '+out.length);return next()})}
    return next()}).then(function(list){busy=false;tell('');
    M.replaceChildren(mk('p','mrs-n','Sign in with this Ledger address:'));
    list.forEach(function(o){var b=bt(o.address.slice(0,4)+'…'+o.address.slice(-4)+'  ('+o.path+')',function(){ledgerUsbLogin(o,tell).then(function(){M.remove()},function(e){busy=false;tell(ledErr(e),true)})});b.title=o.address;M.append(b)});
    var msg=mk('p','mrs-e ok');msg.setAttribute('role','status');M.append(mk('p','mrs-n','Not there? Open the Solana app on the Ledger and try again.'),msg);
    tell=function(t,bad){msg.textContent=t||'';msg.className='mrs-e'+(bad?'':' ok')}},function(e){busy=false;tell(ledErr(e),true)})}
function ledgerUsbLogin(o,tell){
  busy=true;tell('Getting the sign-in ready…');
  return post('ledger/challenge',{wallet:o.address}).then(function(c){var tx=b64u(c.tx),msg=tx.slice(65);
    tell('Approve the sign-in on the Ledger. It is a transaction that is never sent and moves nothing.');
    return ledLib().then(function(L){return L.sign(o.path,msg)}).then(function(sig){var full=new Uint8Array(tx.length);full.set(tx);full.set(sig,1);
      return post('ledger/login',{nonce:c.nonce,tx:u64(full)})})
  }).then(function(){try{localStorage.setItem('mrs.ledger',JSON.stringify(o));localStorage.setItem('mrs.wallet','Ledger')}catch(x){}return refresh()}).then(function(){busy=false})}
/* a Ledger inside a wallet app (Phantom): the app passes the transaction to the Ledger */
function ledgerInWallet(w,tell){
  busy=true;tell('In '+w.name+', switch to your Ledger account, then approve the connection.');
  return Promise.resolve(w.features['standard:connect'].connect()).then(function(r){
    var acct=[].slice.call(r&&r.accounts||w.accounts||[]).filter(function(a){return SOL.test(String(a&&a.address))})[0];
    if(!acct)throw Error(w.name+' shared no Solana account.');
    return post('ledger/challenge',{wallet:acct.address}).then(function(c){
      tell('Approve the sign-in in '+w.name+', then on the Ledger. It is a transaction that is never sent and moves nothing.');
      return Promise.resolve(w.features['solana:signTransaction'].signTransaction({account:acct,transaction:b64u(c.tx),chain:'solana:mainnet'})).catch(function(e){
        throw Error(no(e)?'Not signed. You are not signed in.':'The Ledger did not sign. Unlock it, open its Solana app, and try again.')
      }).then(function(o){o=[].concat(o)[0];var t=o&&(o.signedTransaction||o);return post('ledger/login',{nonce:c.nonce,tx:u64(t)})})})
  }).then(function(){try{localStorage.setItem('mrs.wallet',w.name);localStorage.removeItem('mrs.ledger')}catch(x){}return refresh()}).then(function(){busy=false})}
/* The kit pays through a wallet it knows: a "Ledger" wallet for it, which signs on the device and hands the signed transfer
   to mrs/ledger/send. Its own sign-in button is hidden from the kit's list (signing in goes through the chooser above). */
function ledgerWallet(){if(!HID||ledgerWallet.done)return;ledgerWallet.done=1;(function(){
  var cbs=[];var acct=function(){var o=saved();return o?{address:o.address,publicKey:b58d(o.address),chains:['solana:mainnet'],features:['solana:signAndSendTransaction','solana:signTransaction']}:null};
  var signTx=function(tx){var o=saved();if(!o)return Promise.reject(Error('Sign in with the Ledger again (Connect Wallet, Ledger).'));
    if(tx[0]!==1)return Promise.reject(Error('This payment needs more than one signature.'));
    return ledLib().then(function(L){return L.sign(o.path,tx.slice(65))}).then(function(sig){var full=new Uint8Array(tx.length);full.set(tx);full.set(sig,1);return full},function(e){throw Error(ledErr(e))})};
  var W={version:'1.0.0',name:'Ledger',icon:'data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M5 5h5v1.6H6.6V10H5zm9 0h5v5h-1.6V6.6H14zM5 14h1.6v3.4H10V19H5zm12.4 0H19v5h-5v-1.6h3.4zM10 9h1.6v5.4H15V16h-5z"/></svg>'),
    chains:['solana:mainnet'],get accounts(){var a=acct();return a?[a]:[]},features:{
    'standard:connect':{version:'1.0.0',connect:function(){var a=acct();if(!a)return Promise.reject(Error('Sign in with the Ledger first (Connect Wallet, Ledger).'));return Promise.resolve({accounts:[a]})}},
    'standard:disconnect':{version:'1.0.0',disconnect:function(){try{localStorage.removeItem('mrs.ledger')}catch(x){}return Promise.resolve()}},
    'standard:events':{version:'1.0.0',on:function(n,cb){cbs.push(cb);return function(){cbs=cbs.filter(function(x){return x!==cb})}}},
    'solana:signMessage':{version:'1.0.0',signMessage:function(){return Promise.reject(Error('A Ledger signs in with Connect Wallet, Ledger.'))}},
    'solana:signTransaction':{version:'1.0.0',supportedTransactionVersions:['legacy',0],signTransaction:function(){var r=[].slice.call(arguments);
      return Promise.all(r.map(function(x){return signTx(x.transaction).then(function(t){return {signedTransaction:t}})}))}},
    'solana:signAndSendTransaction':{version:'1.0.0',supportedTransactionVersions:['legacy',0],signAndSendTransaction:function(x){
      return signTx(x.transaction).then(function(t){return post('ledger/send',{tx:u64(t)})}).then(function(j){return [{signature:b58d(j.signature)}]})}}}};
  var give=function(api){try{api.register(W)}catch(x){}};
  addEventListener('wallet-standard:app-ready',function(e){give(e.detail)});
  try{dispatchEvent(new CustomEvent('wallet-standard:register-wallet',{detail:give}))}catch(x){}
})()}

/* network logos, drawn here (the page loads nothing from other sites) */
var LOGO={sol:'<svg viewBox="0 0 128 100" width="16" height="13" aria-hidden="true"><defs><linearGradient id="mrsSolG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9945FF"/><stop offset="1" stop-color="#14F195"/></linearGradient></defs><g fill="url(#mrsSolG)"><path d="M22 0h106l-22 22H0z"/><path d="M0 39h106l22 22H22z"/><path d="M22 78h106l-22 22H0z"/></g></svg>',
  ledger:'<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M2 2h7v2.2H4.2V9H2zm13 0h7v7h-2.2V4.2H15zM2 15h2.2v4.8H9V22H2zm17.8 0H22v7h-7v-2.2h4.8zM9 8h2.4v7.6H16V18H9z"/></svg>',
  hyper:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#0f1a1f"/><path fill="#97fce4" d="M7 6.5h2.6v4.2h4.8V6.5H17v11h-2.6v-4.4H9.6v4.4H7z"/></svg>',
  eth:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#627EEA"/><path fill="#fff" fill-opacity=".6" d="M12 3.5v6.3l5.3 2.4z"/><path fill="#fff" d="M12 3.5 6.7 12.2l5.3-2.4z"/><path fill="#fff" fill-opacity=".6" d="M12 16.3v4.2l5.3-7.4z"/><path fill="#fff" d="M12 20.5v-4.2l-5.3-3.2z"/><path fill="#fff" fill-opacity=".2" d="m12 15.3 5.3-3.1L12 9.8z"/><path fill="#fff" fill-opacity=".6" d="m6.7 12.2 5.3 3.1V9.8z"/></svg>',
  arb:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="#213147" d="M12 1 2.5 6.5v11L12 23l9.5-5.5v-11z"/><path fill="#12AAFF" d="m13.6 7.6-1-.6-4.9 13.4 1.7 1zM15.3 10l1.6.9-3.9 10.8-1.7-1z"/><path fill="#fff" d="M9.3 7.2 7 8.5l-1.4 3.9-.1 5.2 2 1.2z"/></svg>',
  sui:'<svg viewBox="0 0 24 30" width="12" height="15" aria-hidden="true"><path fill="#4DA2FF" d="M12 1S3 11.5 3 19a9 9 0 0 0 18 0C21 11.5 12 1 12 1z"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M7 20.5c1.6-1.6 3.4-1.6 5 0s3.4 1.6 5 0"/></svg>'};
function lbt(k,t,f){var b=bt('',f);b.innerHTML=LOGO[k];b.append(document.createTextNode(' '+t));b.style.display='inline-flex';b.style.alignItems='center';b.style.justifyContent='center';b.style.gap='7px';return b}

/* ---------- pay on Sui */
var libP=null;
function lib(){return libP||(libP=new Promise(function(ok,bad){var s=document.createElement('script');s.src='mrs/sui-lib.js';
  s.onload=function(){window.MrsSuiLib?ok(window.MrsSuiLib):bad(Error('The Sui payment code did not load. Reload and try again.'))};
  s.onerror=function(){libP=null;bad(Error('The Sui payment code did not load. Reload and try again.'))};document.head.appendChild(s)}))}
/* the Sui library reaches Sui only through this site (the page may talk to itself only) */
function gqlFetch(u,init){return fetch('mrs/sui/gql',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:init&&init.body})}
/* Paid extras (extras.js) pay on Sui through this: o = {amount, micro, coin, to} from mrs/addon/pay. Resolves to what
   mrs/addon/paid needs: {bytes, signature} (sent to Sui by the server) or {digest} (sent by the wallet). */
window.mrsSuiSend=function(o,tell){var addr=norm(me().wallet),L;tell('Opening Slush…');
  return wake(addr).then(function(x){L=x;return lib()}).then(function(S){tell('Preparing '+o.amount.toFixed(2)+' USDC…');
    var client=new S.SuiGraphQLClient({url:location.origin+'/mrs/sui/gql',network:'mainnet',fetch:gqlFetch});
    var tx=new S.Transaction();tx.setSender(addr);
    tx.moveCall({target:'0x2::balance::send_funds',typeArguments:[o.coin],arguments:[tx.balance({type:o.coin,balance:BigInt(o.micro)}),tx.pure.address(o.to)]});
    return tx.build({client:client}).then(function(){return tx},function(e){
      throw Error(/insufficient|balance|not enough|InsufficientCoinBalance/i.test(String(e&&e.message))?'This wallet does not hold '+o.amount.toFixed(2)+' USDC on Sui.':'The payment could not be prepared. Nothing was sent. Try again.')})
  }).then(function(tx){tell('Approve '+o.amount.toFixed(2)+' USDC in Slush. No SUI is needed for fees.');var f=L.w.features;
    if(f['sui:signTransaction'])return f['sui:signTransaction'].signTransaction({transaction:tx,account:L.acct,chain:CHAIN}).then(function(s){return {bytes:s.bytes,signature:s.signature}});
    if(f['sui:signAndExecuteTransaction'])return f['sui:signAndExecuteTransaction'].signAndExecuteTransaction({transaction:tx,account:L.acct,chain:CHAIN}).then(function(r){return {digest:r.digest}});
    throw Error('This wallet can’t pay from a web page.')})};
function pay(tell){
  var m=me(),addr=norm(m.wallet),start=m.paid_until||0,L,o,sent=false;
  tell('Opening Slush…');
  return wake(addr).then(function(x){L=x;return Promise.all([lib(),post('sui/pay',{})])}).then(function(r){
    var S=r[0];o=r[1];tell('Preparing '+o.amount.toFixed(2)+' USDC…');
    var client=new S.SuiGraphQLClient({url:location.origin+'/mrs/sui/gql',network:'mainnet',fetch:gqlFetch});
    var tx=new S.Transaction();tx.setSender(addr);
    tx.moveCall({target:'0x2::balance::send_funds',typeArguments:[o.coin],arguments:[tx.balance({type:o.coin,balance:BigInt(o.micro)}),tx.pure.address(o.to)]});
    return tx.build({client:client}).then(function(){return tx},function(e){
      throw Error(/insufficient|balance|not enough|InsufficientCoinBalance/i.test(String(e&&e.message))?'This wallet does not hold '+o.amount.toFixed(2)+' USDC on Sui.':'The payment could not be prepared. Nothing was sent. Try again.')})
  }).then(function(tx){
    tell('Approve '+o.amount.toFixed(2)+' USDC in Slush. No SUI is needed for fees.');var f=L.w.features;
    if(f['sui:signTransaction'])return f['sui:signTransaction'].signTransaction({transaction:tx,account:L.acct,chain:CHAIN}).then(function(s){
      sent=true;tell('Sending. Waiting for Sui to confirm…');return post('sui/paid',{bytes:s.bytes,signature:s.signature})});
    if(f['sui:signAndExecuteTransaction'])return f['sui:signAndExecuteTransaction'].signAndExecuteTransaction({transaction:tx,account:L.acct,chain:CHAIN}).then(function(r){
      sent=true;tell('Sent. Waiting for Sui to confirm…');return post('sui/paid',{digest:r.digest})});
    throw Error('This wallet can’t pay from a web page.');
  }).then(function(){return refresh()}).then(function(){
    var n=me();if((n.paid_until||0)>start){tell('Paid. Thank you! Access until '+day(n.paid_until)+'.');return true}
    tell('Sent. Sui has not confirmed it yet: access opens on its own within a minute or two.');
    var i=0,t=setInterval(function(){refresh().then(function(){if((me().paid_until||0)>start||++i>12)clearInterval(t)})},10000);return true
  }).catch(function(e){
    if(!sent&&no(e))throw Error('Not approved. Nothing was paid.');
    throw e})}
function panel(done){
  var m=me(),wrap=mk('div','mrs-sui'),msg=mk('p','mrs-e ok');msg.setAttribute('role','status');
  wrap.style.cssText='display:grid;gap:12px;justify-items:center';
  var tell=function(t,bad){msg.textContent=t||'';msg.className='mrs-e'+(bad?'':' ok')};
  if(!m.sui||!m.sui.pay){wrap.append(mk('p','mrs-n','Sui payments are not open yet.'));return wrap}
  var pr=mk('div','mrs-pr',(+m.price).toFixed(2)+' '),sm=mk('small',null,'USDC on SUI / '+m.days+' days');pr.append(sm);
  var b=bt('Pay '+(+m.price).toFixed(2)+' USDC on SUI (Slush)',function(){b.disabled=true;pay(tell).then(function(){if(done)done()}).catch(function(e){tell(e.message,true)}).then(function(){b.disabled=false})},'p');
  var warn=mk('p',null,'\u26A0 Pay in USDC on Sui only. Other coins sent to this address are not counted.');warn.setAttribute('data-sol-warn','1');warn.setAttribute('role','note');   // takes the place of the Solana warning line
  warn.style.cssText='margin:4px 0;padding:6px 9px;border:1px solid var(--mrs-accent,#FFD23F);border-radius:8px;color:var(--mrs-accent,#FFD23F);font-size:12.5px;font-weight:600;line-height:1.3';
  wrap.append(pr,warn,b,msg,mk('p','mrs-n','From this wallet only: '+String(m.wallet).slice(0,6)+'…'+String(m.wallet).slice(-6)+'. Days add on top of time you have left.'));
  return wrap}
function dialog(){var m=me(),d=mk('dialog','mrs-d'),g=mk('div','mrs-g');g.append(mk('h2',null,'Add '+m.days+' days'),panel(function(){setTimeout(function(){d.close()},1500)}),bt('Close',function(){d.close()}));
  d.append(g);d.onclose=function(){d.remove()};document.body.append(d);d.showModal()}

/* ---------- keep the kit's screens right for Sui wallets */
function fixGate(){
  var m=me(),open=m.sui&&m.sui.open;
  [].forEach.call(document.querySelectorAll('[data-mrs=gate]'),function(root){
    if(m.connected&&isSui(m.wallet)&&!m.active){
      if(root.querySelector('.mrs-sui'))return;
      var g=mk('div','mrs-g');g.append(mk('h2',null,'Subscribe to unlock'),mk('p','mrs-n',m.paid_until?'Your subscription ended '+day(m.paid_until)+'. Renew to get back in.':root.dataset.text||''),panel());
      root.replaceChildren(g);return}
    if(!open)return;
    [].forEach.call(root.querySelectorAll('p'),function(p){
      if(p.textContent==='Connect your Solana wallet at the top right to start.')p.textContent='Connect a stablecoin wallet to start.';   
      else if(p.textContent.indexOf('stablecoins on Solana.')>=0)p.textContent=p.textContent.replace('stablecoins on Solana.','stablecoins.')})})}
function fixConnect(){
  var m=me();
  [].forEach.call(document.querySelectorAll('[data-mrs=connect] .mrs-menu:not(.mrs-suich)'),function(M){
    if(!m.connected)[].forEach.call(M.querySelectorAll('button'),function(b){if(!/backpack/i.test(b.textContent))evmHold(b)});  /* free the site from the last Arbitrum wallet first */
    if(!m.connected){[].forEach.call(M.querySelectorAll('button:not(.mrs-lx)'),function(b){if(b.textContent.trim()==='Ledger')b.remove()});  /* the kit's own Ledger entry: Ledger signs in through ours */
      /* Ledger is a wallet choice under Solana */
      if(m.ledger&&!M.querySelector('.mrs-lx')&&M.querySelector('button')){var lx=lbt('ledger','Ledger',function(e){e.stopPropagation();var box=M.parentNode;M.remove();
          var N=mk('div','mrs-menu mrs-suich');N.onclick=function(ev){ev.stopPropagation()};box.append(N);ledgerMenu(N);
          setTimeout(function(){document.addEventListener('click',function off(){document.removeEventListener('click',off);if(!busy)N.remove()})},0)});
        lx.classList.add('mrs-lx');var bs=[].filter.call(M.querySelectorAll('button'),function(b){return !/Disconnect|phone code/i.test(b.textContent)});var last=bs[bs.length-1];
        if(last&&last.nextSibling)M.insertBefore(lx,last.nextSibling);else M.append(lx)}}
    if(M.querySelector('.mrs-sx'))return;
    if(m.connected&&isSui(m.wallet)){
      var n=mk('p','mrs-n mrs-sx','SUI (Slush)');M.insertBefore(n,M.querySelector('button.mrs-b'));
      if(m.active&&!m.owner&&m.sui&&m.sui.pay){var dis=[].filter.call(M.querySelectorAll('button.mrs-b'),function(b){return b.textContent==='Disconnect'})[0];
        var add=bt('Add another '+m.days+' days',function(e){e.stopPropagation();document.body.click();dialog()});add.classList.add('mrs-sx');M.insertBefore(add,dis||null)}}
    else if(!m.connected&&m.sui&&m.sui.open&&!slush()&&/No Solana wallet/.test(M.textContent)){
      var p=mk('p','mrs-n mrs-sx','Paying on Sui? Install ');var a=mk('a',null,'Slush');a.href='https://slush.app';a.target='_blank';a.rel='noopener';p.append(a,', then reload this page.');M.append(p)}})}

/* ---------- Admin: the Sui receiving wallet, and which network each wallet is on */
var A=null,aLoad=0;
function adminCard(root){
  var two=root.querySelector('.mrs-two');if(!two)return;
  if(A&&A.card.isConnected){if(Date.now()-aLoad>60000)adminLoad();return}
  var c=mk('div','mrs-suiadm');c.style.cssText='margin:10px 0;padding:12px 14px;border:1px solid var(--l,rgba(255,255,255,.2));border-radius:12px;display:grid;gap:7px';
  A={card:c,now:mk('p','mrs-ad'),st:mk('p','mrs-n'),msg:mk('p','mrs-e ok'),inp:mk('input'),box:mk('div','mrs-r')};
  A.inp.type='text';A.inp.placeholder='New Sui address (0x…)';A.inp.autocomplete='off';A.inp.spellcheck=false;A.inp.setAttribute('aria-label','New Sui receiving wallet');
  A.inp.style.cssText='flex:1;min-width:220px';A.box.hidden=true;A.msg.setAttribute('role','status');
  var tell=function(t,bad){A.msg.textContent=t||'';A.msg.className='mrs-e'+(bad?'':' ok')};
  var go=bt('Approve with both wallets',function(){go.disabled=true;approve(tell).then(function(){A.box.hidden=true;A.inp.value='';adminLoad()}).catch(function(e){tell(e.message,true)}).then(function(){go.disabled=false})},'p');
  A.off=bt('Turn off Sui payments',function(){if(A.off.dataset.sure!=='1'){A.off.dataset.sure='1';A.off.textContent='Click again to turn off';return}
    A.off.dataset.sure='';A.off.textContent='Turn off Sui payments';post('admin/sui-clear',{}).then(function(){tell('Sui payments are off. Sui subscribers keep the time they paid for.');adminLoad()}).catch(function(e){tell(e.message,true)})},'x');
  A.box.append(A.inp,go);
  var h=mk('b',null,'SUI (Slush) receiving wallet: USDC on SUI');
  c.append(h,mk('p','mrs-n','Sui subscriptions are paid here, from Slush. Approve asks for exactly two free signatures: first your main admin wallet (Solana), then Slush (the new Sui wallet). The admin signature stops anyone else who gets into Admin from redirecting payments. Use a desktop browser with both installed.'),
    A.now,A.st,(function(){var r=mk('div','mrs-r');r.append(bt('Change',function(){A.box.hidden=!A.box.hidden;tell('');if(!A.box.hidden)A.inp.focus()}),A.off);return r})(),A.box,A.msg);
  two.parentNode.insertBefore(c,two.nextSibling);adminLoad()}
function adminLoad(){aLoad=Date.now();post('admin/sui',{}).then(function(j){if(!A)return;A.admin=j.admin;
  A.now.textContent=j.wallet||'Not set: Sui payments are off.';A.off.hidden=!j.saved;
  A.st.style.cssText=j.saved&&!j.wallet?WARNCSS:'';wfail('Sui',j.saved&&!j.wallet);A.st.textContent=j.saved&&!j.wallet?'The saved Sui address has no valid signatures, so it is not used. Approve the right address again.':
    j.wallet?(j.status&&j.status.last?'Watching: last checked '+new Date(j.status.last).toLocaleTimeString()+(j.status.error?'. Problem: '+j.status.error:'. No problems.'):'Watching: not checked yet.'):'';
}).catch(function(){})}
function solAdmin(addr){find();
  /* only the wallet this Admin signed in with (as the kit remembers it), else Phantom: never try other extensions */
  var nm='';try{nm=localStorage.getItem('mrs.wallet')||''}catch(x){}
  var w=solW.filter(function(x){return nm&&x.name===nm})[0]||solW.filter(function(x){return /phantom/i.test(x.name)})[0];
  var sh=function(a){return a.slice(0,4)+'…'+a.slice(-4)};
  if(!w)return Promise.reject(Error('The admin wallet\u2019s app was not found in this browser. Open Admin in the browser that holds the main admin wallet ('+sh(addr)+').'));
  return Promise.resolve(w.features['standard:connect'].connect()).catch(function(){throw Error(w.name+' did not connect. Nothing was changed.')}).then(function(r){
    var all=[].slice.call(r&&r.accounts||w.accounts||[]),a=all.filter(function(x){return x.address===addr})[0];
    if(!a)throw Error(w.name+' is on '+(all[0]?sh(all[0].address):'another account')+'. Switch it to the main admin wallet '+sh(addr)+', then try again. Nothing was changed.');
    return {w:w,acct:a}})}
function approve(tell){
  var addr=norm(A.inp.value),p,admSig;
  if(!isSui(addr))return Promise.reject(Error('That is not a Sui wallet address (0x and 64 letters or numbers).'));
  var adm=A.admin||'';if(adm&&me().wallet!==adm)return Promise.reject(Error('Sign in to Admin with the main admin wallet '+adm.slice(0,4)+'…'+adm.slice(-4)+' first. Switching accounts mid-way signs this page out. Nothing was changed.'));
  return post('admin/sui-propose',{address:addr}).then(function(x){p=x;tell('Step 1 of 2: check the address in your admin wallet, then sign. It is free.');return solAdmin(A.admin||me().wallet)})
  .then(function(S){return S.w.features['solana:signMessage'].signMessage({account:S.acct,message:new TextEncoder().encode(p.text)}).catch(function(){throw Error('Not signed. Nothing was changed.')})})
  .then(function(r){admSig=[].map.call(r[0].signature,function(b){return b.toString(16).padStart(2,'0')}).join('');
    tell('Step 2 of 2: sign in Slush with the Sui wallet '+addr.slice(0,6)+'…'+addr.slice(-4)+'. It is free.');live=null;return wake(addr)})
  .then(function(L){return personal(L,p.proof).catch(function(){throw Error('Not signed in Slush. Nothing was changed.')})})
  .then(function(sig){return post('admin/sui-approve',{address:addr,n:p.n,at:p.at,admin_sig:admSig,sui_sig:sig})})
  .then(function(){tell('Saved. Sui payments now go to this wallet.');return refresh()})}
function labels(root){
  [].forEach.call(root.querySelectorAll('td [title], td[title]'),function(e){
    var a=e.getAttribute('title'),k=isSui(a)?'Sui':isEvm(a)?'Arbitrum':SOL.test(a)?'Solana':'';if(!k)return;
    var trx=e.closest('tr'),lx=trx&&trx.querySelector('a[href^="https://solscan.io/tx/"],a[href^="https://arbiscan.io/tx/"],a[href^="https://hyperevmscan.io/tx/"],a[href^="https://etherscan.io/tx/"]'),pid=lx?decodeURIComponent(lx.href.split('/tx/')[1]||''):'';
    if(/^https:\/\/hyperevmscan/.test(lx&&lx.href||''))pid='hyper:'+pid;else if(/^https:\/\/etherscan/.test(lx&&lx.href||''))pid='eth:'+pid;else if(/^https:\/\/arbiscan/.test(lx&&lx.href||''))pid='arb:'+pid;
    /* the network comes from the payment (its id), never from the 0x address, which is the same on every EVM network */
    if(k==='Arbitrum'){var pn=((typeof EVMPAID==='object'&&EVMPAID)||{})[String(a).toLowerCase()]||[];k=/^hyper:/.test(pid)?'HyperEVM':/^eth:/.test(pid)?'Ethereum':/^arb:/.test(pid)?'Arbitrum':pn.length?pn.join(' + '):'EVM'}
    var nx=e.nextSibling;if(nx&&nx.classList&&nx.classList.contains('mrs-net')){if(nx.textContent===k)return;nx.remove()}
    var t=mk('span','mrs-tag mrs-net',k);t.style.cssText='margin-left:6px;font-size:10.5px;padding:1px 6px;border-radius:8px;border:1px solid '+(k==='Sui'?'#4da2ff':k==='Arbitrum'?'#28a0f0':k==='Solana'?'#9945ff':'#50d2c1')+';color:'+(k==='Sui'?'#4da2ff':k==='Arbitrum'?'#28a0f0':k==='Solana'?'#b98cff':'#50d2c1');
    e.parentNode.insertBefore(t,e.nextSibling);
    if(k==='Sui'){var tr=e.closest('tr'),l=tr&&tr.querySelector('a[href^="https://solscan.io/tx/"]');
      if(l)l.href='https://suiscan.xyz/mainnet/tx/'+encodeURIComponent(decodeURIComponent(l.href.split('/tx/')[1]))}
    if(/^(arb|hyper|eth):/.test(pid)&&lx&&/solscan/.test(lx.href)){var hsh=pid.replace(/^(arb|hyper|eth):/,'');lx.href=(/^hyper:/.test(pid)?'https://hyperevmscan.io/tx/':/^eth:/.test(pid)?'https://etherscan.io/tx/':'https://arbiscan.io/tx/')+encodeURIComponent(hsh)}});
  var m=me();if(m.sui&&m.sui.open)[].forEach.call(root.querySelectorAll('input[placeholder="Solana wallet address"],input[placeholder="Solana or Sui wallet address"]'),function(i){i.placeholder=m.evm&&m.evm.open?'Solana, Sui or EVM (0x) wallet address':'Solana or Sui wallet address'})}
function fixAdmin(){var root=document.querySelector('[data-mrs=admin]');if(!root||!me().owner||!root.childElementCount)return;adminCard(root);labels(root)}

/* ---------- USDC on EVM networks. Wallets are found through EIP-6963 (each wallet announces itself). Sign in = a free
   personal_sign message checked by the server (evm.py); paying = a plain USDC transfer from that wallet, which the server
   looks up on the network before crediting it.
   Arbitrum: Rabby, MetaMask, Backpack (Phantom has no Arbitrum). Ethereum: MetaMask and Phantom. HyperEVM: Phantom, Rabby,
   MetaMask, Backpack. The network is picked on the first screen and remembered (mrs.evmnet). */
var EVMRE=/^0x[0-9a-f]{40}$/;function isEvm(a){return EVMRE.test(String(a||'').toLowerCase())}
var EVMW={rabby:/^io\.rabby/,metamask:/^io\.metamask/,backpack:/^app\.backpack/,phantom:/^app\.phantom/},evmP=[];
function evmNets(){return ((me().evm||{}).nets)||[]}
function evmHas(id){return evmNets().some(function(n){return n.id===id})}
function evmIn(){return ((me().evm||{}).signin)||[]}   /* networks whose sign-in stays: open ones and those paid-up wallets used */
addEventListener('eip6963:announceProvider',function(e){var d=e.detail||{};if(!d.info||!d.provider)return;var r=String(d.info.rdns||'');
  if(evmP.some(function(x){return x.info.rdns===r}))return;evmP.push(d)});
function evmFind(net){try{dispatchEvent(new Event('eip6963:requestProvider'))}catch(e){}return evmP.filter(function(d){var r=String(d.info.rdns||'');if(net==='eth')return EVMW.metamask.test(r)||EVMW.phantom.test(r);return EVMW.rabby.test(r)||EVMW.metamask.test(r)||EVMW.backpack.test(r)||((net==='hyper'||net==='any')&&EVMW.phantom.test(r))})}
evmFind();
function evmSaved(){var r='';try{r=localStorage.getItem('mrs.evm')||''}catch(e){}evmFind('any');var d=evmP.filter(function(x){return x.info.rdns===r})[0];
  return d||(r?null:evmFind()[0]||null)}  /* the wallet the person signed in with, never a different one that happens to be installed */
function evmAmt(o){return (o.micro/1e6).toFixed(6)}   /* the exact amount, tag included */
function hex(s){return '0x'+[].map.call(new TextEncoder().encode(s),function(b){return b.toString(16).padStart(2,'0')}).join('')}
function evmErr(e){var c=e&&e.code;if(c===4001||no(e))return 'Not approved in the wallet. Nothing happened.';return String(e&&e.message||e||'The wallet did not answer.').slice(0,200)}
function evmMenu(M,tell,msg,net){net=net||'arb';var NN=(evmNets().filter(function(n){return n.id===net})[0]||{name:({arb:'Arbitrum',hyper:'HyperEVM',eth:'Ethereum'})[net]||'Arbitrum'}).name;
  M.replaceChildren(mk('p','mrs-n',NN+' wallet'));var ws=evmFind(net);
  if(net==='hyper')ws.sort(function(a,b){return EVMW.phantom.test(b.info.rdns)-EVMW.phantom.test(a.info.rdns)});
  if(net==='eth')ws.sort(function(a,b){return EVMW.phantom.test(a.info.rdns)-EVMW.phantom.test(b.info.rdns)});
  ws.forEach(function(d){var b=bt('',function(){evmLogin(d,tell,net).then(function(){M.remove()},function(e){busy=false;tell(e.message||evmErr(e),true)})});
    var i=document.createElement('img');i.src=d.info.icon;i.alt='';i.width=16;i.height=16;b.append(i,document.createTextNode(' '+d.info.name));b.style.display='inline-flex';b.style.alignItems='center';b.style.justifyContent='center';b.style.gap='7px';M.append(b)});
  if(!ws.length){var q=mk('p','mrs-n','No '+NN+' wallet found in this browser. Install ');var L=net==='hyper'?[['Phantom','https://phantom.com/download'],['Rabby','https://rabby.io'],['MetaMask','https://metamask.io']]:net==='eth'?[['MetaMask','https://metamask.io'],['Phantom','https://phantom.com/download']]:[['Rabby','https://rabby.io'],['MetaMask','https://metamask.io'],['Backpack','https://backpack.app']];
    L.forEach(function(x,i){var a=mk('a',null,x[0]);a.href=x[1];a.target='_blank';a.rel='noopener';q.append(a,i<2?(i?' or ':', '):'')});q.append(', then reload this page.');M.append(q)}
  if(net==='arb'){var ph=[evmHas('eth')&&'Ethereum',evmHas('hyper')&&'HyperEVM'].filter(Boolean);M.append(mk('p','mrs-n','Phantom does not support Arbitrum'+(ph.length?': Phantom users choose '+ph.join(' or ')+'.':'.')))}
  if(net==='eth'){var fn=mk('p','mrs-n',ETHFEE+(evmHas('arb')?' Arbitrum is the cheaper choice.':''));M.append(fn)}
  M.append(msg)}
function evmLogin(d,tell,net){
  busy=true;var P=d.provider,addr;tell('Approve the connection in '+d.info.name+'.');
  return P.request({method:'eth_requestAccounts'}).then(function(a){addr=String((a||[])[0]||'').toLowerCase();if(!isEvm(addr))throw Error(d.info.name+' shared no account.');
    return post('evm/challenge',{wallet:addr})}).then(function(c){tell('Sign the message in '+d.info.name+' with '+addr.slice(0,6)+'…'+addr.slice(-4)+'. It is free.');
    return P.request({method:'personal_sign',params:[hex(c.message),addr]}).catch(function(e){throw Error(evmErr(e))}).then(function(sig){return post('evm/login',{nonce:c.nonce,signature:sig})})})
  .then(function(){try{localStorage.setItem('mrs.evm',d.info.rdns);localStorage.setItem('mrs.evmused',d.info.rdns);if(net)localStorage.setItem('mrs.evmnet',net);localStorage.removeItem('mrs.wallet')}catch(x){}return refresh()}).then(function(){busy=false})}
/* After an EVM sign-in with Backpack, Backpack stays connected to the site and answers Phantom's requests,
   so Phantom only opened after disconnecting the site in Backpack by hand. On Disconnect, and before a Solana wallet is picked,
   the page asks that wallet app to drop this site (each wallet supports a different way; all are tried, none can do harm). */
/* is Backpack connected to this site? asked silently (no window opens): its Ethereum side, its Solana side, or window.backpack */
function bpLinked(){evmFind();find();var jobs=[];
  evmP.filter(function(d){return /^app\.backpack/.test(d.info.rdns)}).forEach(function(d){jobs.push(Promise.race([d.provider.request({method:'eth_accounts'}),new Promise(function(ok){setTimeout(function(){ok([])},800)})]).then(function(a){return !!(a&&a.length)},function(){return false}))});
  var sw=solW.filter(function(w){return /backpack/i.test(w.name)}).some(function(w){return w.accounts&&w.accounts.length});
  var B=window.backpack,bw=!!(B&&(B.isConnected===true||(B.solana&&B.solana.isConnected===true)||(B.publicKey&&String(B.publicKey))));
  return Promise.all(jobs).then(function(x){return sw||bw||x.some(Boolean)})}
function evmRelease(force){var r='';try{r=localStorage.getItem('mrs.evmused')||localStorage.getItem('mrs.evm')||''}catch(x){}
  if(force&&!r)r='app.backpack';
  if(!r)return Promise.resolve();
  var d=evmP.filter(function(x){return x.info.rdns===r})[0],jobs=[];
  if(d&&d.provider&&d.provider.request){
    jobs.push(d.provider.request({method:'wallet_revokePermissions',params:[{eth_accounts:{}}]}).catch(function(){}));
    if(typeof d.provider.disconnect==='function')jobs.push(Promise.resolve().then(function(){return d.provider.disconnect()}).catch(function(){}))}
  if(/backpack/.test(r)){find();solW.filter(function(w){return /backpack/i.test(w.name)}).forEach(function(w){var f=w.features['standard:disconnect'];if(f)jobs.push(Promise.resolve().then(function(){return f.disconnect()}).catch(function(){}))});
    var B=window.backpack;if(B){[B,B.solana,B.ethereum].forEach(function(o){if(o&&typeof o.disconnect==='function')jobs.push(Promise.resolve().then(function(){return o.disconnect()}).catch(function(){}))})}}
  return Promise.race([Promise.all(jobs),new Promise(function(ok){setTimeout(ok,2500)})]).then(function(){try{localStorage.removeItem('mrs.evmused')}catch(x){}})}
/* hold a click until evmRelease() is done, then let it through */
function evmHold(b){if(!b||b.dataset.evh)return;b.dataset.evh='1';b.addEventListener('click',function(e){
  if(b.dataset.evgo==='1'){b.dataset.evgo='';return}
  var r='';try{r=localStorage.getItem('mrs.evmused')||''}catch(x){}
  e.stopImmediatePropagation();e.preventDefault();b.disabled=true;
  var go=function(){b.disabled=false;b.dataset.evgo='1';b.click()};
  /* the marker can be missing (Admin approval, an older page), so also ask Backpack itself */
  (r||isEvm(me().wallet)?Promise.resolve(true):bpLinked()).then(function(yes){return yes?evmRelease(true):null}).catch(function(){}).then(go,go)},true)}
function evmNet(){var n=evmNets(),k='';try{k=localStorage.getItem('mrs.evmnet')||''}catch(e){}
  if(!k)k=(me().evm||{}).last||'';   /* else the network this wallet last paid on */
  var d=evmSaved();if(d&&EVMW.phantom.test(d.info.rdns)&&k!=='hyper'&&k!=='eth')k=evmHas('eth')?'eth':'hyper';   /* Phantom pays on Ethereum or HyperEVM, never Arbitrum */
  return n.filter(function(x){return x.id===k})[0]||n[0]||null}
var ETHFEE='The network fee is paid separately in ETH and can jump when Ethereum is busy.';
function evmSwitch(P,N){var id='0x'+N.chain.toString(16);
  return P.request({method:'eth_chainId'}).then(function(c){if(String(c).toLowerCase()===id)return;
    return P.request({method:'wallet_switchEthereumChain',params:[{chainId:id}]}).catch(function(e){
      if(e&&(e.code===4902||/unrecognized|not added|unknown chain/i.test(String(e.message))))return P.request({method:'wallet_addEthereumChain',params:[Object.assign({chainId:id},N.add)]});throw e})})}
function evmPay(tell){
  var m=me(),addr=String(m.wallet).toLowerCase(),start=m.paid_until||0,N=evmNet(),d=evmSaved(),o,sent=false;
  if(!N)return Promise.reject(Error('Arbitrum payments are not open yet.'));
  if(!d)return Promise.reject(Error('Your wallet app was not found in this browser. Open this page where Rabby, MetaMask or Backpack holds '+addr.slice(0,6)+'…'+addr.slice(-4)+'.'));
  var P=d.provider;tell('Opening '+d.info.name+'…');
  return P.request({method:'eth_requestAccounts'}).then(function(a){
    if(![].some.call(a||[],function(x){return String(x).toLowerCase()===addr}))throw Error('Switch '+d.info.name+' to '+addr.slice(0,6)+'…'+addr.slice(-4)+', then try again.');
    tell('Switching '+d.info.name+' to '+N.name+'…');return evmSwitch(P,N)}).then(function(){return post('evm/pay',{net:N.id})}).then(function(x){o=x;
    return Promise.all([P.request({method:'eth_call',params:[{to:o.usdc,data:'0x70a08231'+addr.slice(2).padStart(64,'0')},'latest']}),P.request({method:'eth_getBalance',params:[addr,'latest']})])})
  .then(function(r){var have=parseInt(r[0],16)||0,gas=BigInt(r[1]||'0x0');
    if(have<o.micro)throw Error('This wallet holds '+(have/1e6).toFixed(2)+' USDC on '+o.name+'. The subscription costs '+evmAmt(o)+'.');
    if(gas===0n)throw Error('This wallet needs a little '+N.gas+' on '+o.name+' to pay the network fee'+(N.id==='eth'?'. It is paid separately and can jump when Ethereum is busy.':' (a few cents).'));
    tell('Approve '+evmAmt(o)+' USDC on '+o.name+' in '+d.info.name+'. The last digits mark this payment as yours.');
    var data='0xa9059cbb'+o.to.slice(2).padStart(64,'0')+o.micro.toString(16).padStart(64,'0');
    return P.request({method:'eth_sendTransaction',params:[{from:addr,to:o.usdc,data:data,value:'0x0'}]})})
  .then(function(tx){sent=true;tell('Sent. Waiting for '+o.name+' to confirm…');return post('evm/paid',{net:N.id,tx:tx})})
  .then(function(){return refresh()}).then(function(){
    var n=me();if((n.paid_until||0)>start){tell('Paid. Thank you! Access until '+day(n.paid_until)+'.');return true}
    tell('Sent. '+o.name+' has not confirmed it yet: access opens on its own within a minute or two.');
    var i=0,t=setInterval(function(){refresh().then(function(){if((me().paid_until||0)>start||++i>12)clearInterval(t)})},10000);return true})
  .catch(function(e){if(!sent&&(e&&e.code===4001||no(e)))throw Error('Not approved. Nothing was paid.');throw Error(e&&e.message?e.message:evmErr(e))})}
function evmPanel(done){
  var m=me(),N=evmNet(),wrap=mk('div','mrs-evm'),msg=mk('p','mrs-e ok');msg.setAttribute('role','status');wrap.style.cssText='display:grid;gap:12px;justify-items:center';
  var tell=function(t,bad){msg.textContent=t||'';msg.className='mrs-e'+(bad?'':' ok')};
  if(!N||!(m.evm&&m.evm.pay)){wrap.append(mk('p','mrs-n',(N?N.name:'EVM')+' payments are not open yet.'));return wrap}
  var d=evmSaved(),pr=mk('div','mrs-pr',(+m.price).toFixed(2)+' '),sm=mk('small',null,'USDC on '+N.name+' / '+m.days+' days');pr.append(sm);
  var b=bt('Pay '+(+m.price).toFixed(2)+' USDC on '+N.name+(d?' ('+d.info.name+')':''),function(){b.disabled=true;evmPay(tell).then(function(){if(done)done()}).catch(function(e){tell(e.message,true)}).then(function(){b.disabled=false})},'p');
  var warn=mk('p',null,'\u26A0 Pay in USDC on '+N.name+' only. Other coins or networks sent to this address are not counted.');warn.setAttribute('data-sol-warn','1');warn.setAttribute('role','note');
  warn.style.cssText='margin:4px 0;padding:6px 9px;border:1px solid var(--mrs-accent,#FFD23F);border-radius:8px;color:var(--mrs-accent,#FFD23F);font-size:12.5px;font-weight:600;line-height:1.3';
  wrap.append(pr,warn);
  if(N.id==='eth'){var fe=mk('p',null,ETHFEE+(evmHas('arb')?' Arbitrum is the cheaper choice: sign in with an Arbitrum wallet to pay there.':''));fe.setAttribute('role','note');fe.style.cssText='margin:0;font-size:12.5px;line-height:1.35;opacity:.85;max-width:440px;text-align:center';wrap.append(fe)}
  wrap.append(b,msg,mk('p','mrs-n','From this wallet only: '+String(m.wallet).slice(0,6)+'…'+String(m.wallet).slice(-4)+'. You need a little '+N.gas+' on '+N.name+' for the fee. Days add on top of time you have left.'));return wrap}
function evmDialog(){var m=me(),d=mk('dialog','mrs-d'),g=mk('div','mrs-g');g.append(mk('h2',null,'Add '+m.days+' days'),evmPanel(function(){setTimeout(function(){d.close()},1500)}),bt('Close',function(){d.close()}));
  d.append(g);d.onclose=function(){d.remove()};document.body.append(d);d.showModal()}
function evmGate(){var m=me();
  [].forEach.call(document.querySelectorAll('[data-mrs=gate]'),function(root){
    if(m.connected&&isEvm(m.wallet)&&!m.active){if(root.querySelector('.mrs-evm'))return;
      var g=mk('div','mrs-g');g.append(mk('h2',null,'Subscribe to unlock'),mk('p','mrs-n',m.paid_until?'Your subscription ended '+day(m.paid_until)+'. Renew to get back in.':root.dataset.text||''),evmPanel());root.replaceChildren(g);return}
    if(!(m.evm&&m.evm.open))return;
    [].forEach.call(root.querySelectorAll('p'),function(p){
      if(/^Connect (your Solana wallet|Solana \(Phantom\) or SUI \(Slush\)) at the top right to start\.$/.test(p.textContent))p.textContent=(function(){var L=['Solana (Phantom)','SUI (Slush)'];if(evmHas('eth'))L.push('Ethereum (MetaMask, Phantom)');if(evmHas('arb'))L.push('Arbitrum (Rabby, MetaMask, Backpack)');if(evmHas('hyper'))L.push('HyperEVM (Phantom)');
        return 'Connect '+L.slice(0,-1).join(', ')+' or '+L[L.length-1]+' at the top right to start.'})();
      else if(p.textContent.indexOf('stablecoins on Solana or Sui.')>=0)p.textContent=p.textContent.replace('stablecoins on Solana or Sui.','stablecoins on Solana, Sui'+(evmHas('eth')?', Ethereum':'')+' or Arbitrum.');
      else if(p.textContent.indexOf('stablecoins on Solana.')>=0)p.textContent=p.textContent.replace('stablecoins on Solana.','stablecoins on Solana, Sui'+(evmHas('eth')?', Ethereum':'')+' or Arbitrum.')})})}
function evmConnect(){var m=me();if(!m.connected||!isEvm(m.wallet))return;
  [].forEach.call(document.querySelectorAll('[data-mrs=connect] .mrs-menu:not(.mrs-suich)'),function(M){if(M.querySelector('.mrs-ex'))return;
    var d=evmSaved(),NN=evmNet(),n=mk('p','mrs-n mrs-ex',(NN?NN.name:'Arbitrum')+(d?' ('+d.info.name+')':''));M.insertBefore(n,M.querySelector('button.mrs-b'));
    evmHold([].filter.call(M.querySelectorAll('button.mrs-b'),function(b){return b.textContent==='Disconnect'})[0]);
    if(m.active&&!m.owner&&m.evm&&m.evm.pay){var dis=[].filter.call(M.querySelectorAll('button.mrs-b'),function(b){return b.textContent==='Disconnect'})[0];
      var add=bt('Add another '+m.days+' days',function(e){e.stopPropagation();document.body.click();evmDialog()});add.classList.add('mrs-ex');M.insertBefore(add,dis||null)}})}
/* the wallet app switched to another account: sign out here too */
(function(){var hooked=null;setInterval(function(){var m=me();if(!m.connected||!isEvm(m.wallet))return;var d=evmSaved();if(!d||hooked===d)return;hooked=d;
  try{d.provider.on&&d.provider.on('accountsChanged',function(a){var w=String((a||[])[0]||'').toLowerCase(),cur=String(me().wallet||'').toLowerCase();
    if(isEvm(cur)&&w!==cur)post('logout',{}).catch(function(){}).then(function(){location.reload()})})}catch(e){}},2000)})();
/* Admin: one receiving wallet per EVM network. Each card is sealed by the main admin wallet (Solana) and the new wallet itself, and changing one
   network never touches another. */
var EAS={},eaLoad=0,EAADM='';
(function(){var f=window.fetch;if(!f||f.__mrsHold)return;var g=function(u,o){if(window.mrsHold&&Date.now()-window.mrsHold<900000&&/mrs\/logout(\?|$)/.test(String(u&&u.url||u)))return Promise.reject(Error('held'));return f.apply(this,arguments)};g.__mrsHold=1;window.fetch=g})();
var EANAME={arb:'Arbitrum',hyper:'HyperEVM',eth:'Ethereum'};
var EAWHO={arb:'Rabby, MetaMask or Backpack',hyper:'Phantom, Rabby, MetaMask or Backpack',eth:'MetaMask or Phantom'};
function evmAdminFix(){var root=document.querySelector('[data-mrs=admin]');if(!root||!me().owner||!root.childElementCount)return;var two=root.querySelector('.mrs-two');if(!two)return;
  if(EAS.arb&&EAS.arb.card.isConnected){if(Date.now()-eaLoad>60000)evmAdminLoad();return}
  EAS={};evmAdminCard('arb',root,two);evmAdminLoad()}
function evmAdminCard(net,root,two){var NN=EANAME[net]||net;
  var c=mk('div','mrs-evmadm');c.dataset.net=net;c.style.cssText='margin:10px 0;padding:12px 14px;border:1px solid var(--l,rgba(255,255,255,.2));border-radius:12px;display:grid;gap:7px';
  var EA={net:net,card:c,now:mk('p','mrs-ad'),st:mk('p','mrs-n'),msg:mk('p','mrs-e ok'),inp:mk('input'),box:mk('div','mrs-r')};EAS[net]=EA;
  EA.inp.type='text';EA.inp.placeholder='New '+NN+' address (0x…, 40 characters)';EA.inp.autocomplete='off';EA.inp.spellcheck=false;EA.inp.setAttribute('aria-label','New '+NN+' receiving wallet');EA.inp.style.cssText='flex:1;min-width:220px';
  EA.box.hidden=true;EA.msg.setAttribute('role','status');var tell=function(t,bad){EA.msg.textContent=t||'';EA.msg.className='mrs-e'+(bad?'':' ok')};
  var go=bt('Approve with both wallets',function(){go.disabled=true;evmApprove(EA,tell).then(function(){EA.box.hidden=true;EA.inp.value='';evmAdminLoad()}).catch(function(e){tell(e.message||evmErr(e),true)}).then(function(){go.disabled=false})},'p');
  EA.off=bt('Turn off '+NN+' payments',function(){if(EA.off.dataset.sure!=='1'){EA.off.dataset.sure='1';EA.off.textContent='Click again to turn off';return}
    EA.off.dataset.sure='';EA.off.textContent='Turn off '+NN+' payments';post('admin/evm-clear',{net:net}).then(function(){tell(NN+' payments are off. '+NN+' subscribers keep the time they paid for.');evmAdminLoad()}).catch(function(e){tell(e.message,true)})},'x');
  EA.pick=mk('select');EA.pick.setAttribute('aria-label','Wallet that holds the new address');EA.pick.style.cssText='min-width:150px';
  EA.fill=function(){var cur=EA.pick.value,ws=evmFind(net);EA.pick.textContent='';ws.forEach(function(d){var o=mk('option',null,'Sign in '+d.info.name);o.value=d.info.rdns;EA.pick.append(o)});
    if(!ws.length){var o=mk('option',null,'No '+EAWHO[net]+' found');o.value='';EA.pick.append(o)}
    var pref=cur;if(!pref)try{pref=localStorage.getItem('mrs.evm')||''}catch(e){}if([].some.call(EA.pick.options,function(o){return o.value===pref}))EA.pick.value=pref;
    else{var bp=[].filter.call(EA.pick.options,function(o){return (net==='hyper'||net==='eth'?/phantom/:/backpack/).test(o.value)})[0];if(bp)EA.pick.value=bp.value}};
  EA.box.append(EA.inp,EA.pick,go);
  c.append(mk('b',null,NN+' receiving wallet: USDC on '+NN),mk('p','mrs-n',NN+' subscriptions are paid to this address, from '+EAWHO[net]+'. It is separate from the other networks: changing it changes '+NN+' only. Approve asks for two free signatures: first your main admin wallet (Solana), then the new wallet in the app you pick.'),
    EA.now,EA.st,(function(){var r=mk('div','mrs-r');r.append(bt('Change',function(){EA.box.hidden=!EA.box.hidden;tell('');if(!EA.box.hidden){EA.fill();EA.inp.focus()}}),EA.off);return r})(),EA.box,EA.msg);
  var after=root.querySelector('.mrs-evmadm:last-of-type')||root.querySelector('.mrs-suiadm')||two;
  var all=root.querySelectorAll('.mrs-evmadm');if(all.length)after=all[all.length-1];after.parentNode.insertBefore(c,after.nextSibling);return EA}
var EVMPAID={};
function evmAdminLoad(){eaLoad=Date.now();post('admin/evm',{}).then(function(j){if(!EAS.arb)return;EAADM=j.admin;
  EVMPAID=j.paid||{};var root=document.querySelector('[data-mrs=admin]');try{if(root)labels(root)}catch(x){}
  var W=j.wallets||{arb:{name:'Arbitrum',wallet:j.wallet,saved:j.saved}};
  Object.keys(W).forEach(function(net){var EA=EAS[net];if(!EA){var two=root&&root.querySelector('.mrs-two');if(!two)return;EA=evmAdminCard(net,root,two)}
    var x=W[net]||{},NN=EANAME[net]||net;
    EA.now.textContent=x.wallet||('Not set: '+NN+' payments are off.');EA.off.hidden=!x.saved;
    EA.st.style.cssText=x.saved&&!x.wallet?WARNCSS:'';wfail(NN,x.saved&&!x.wallet);EA.st.textContent=x.saved&&!x.wallet?'The saved address has no valid signatures for '+NN+', so it is not used. Approve the right address again.':
      x.wallet?(j.status&&j.status.last?'Watching '+NN+': last checked '+new Date(j.status.last).toLocaleTimeString()+(j.status.error&&j.status.error.indexOf(NN)===0?'. Problem: '+j.status.error:'. No problems.'):'Watching: not checked yet.'):''})}).catch(function(){})}
function evmApprove(EA,tell){window.mrsHold=Date.now();return evmApprove0(EA,tell).then(function(x){window.mrsHold=0;
  tell('Saved. '+(EANAME[EA.net]||EA.net)+' payments now go to this wallet. If you switched accounts in Phantom, switch back to the admin wallet now to stay in Admin.');return x},function(e){window.mrsHold=0;throw e})}
function evmApprove0(EA,tell){var net=EA.net,NN=EANAME[net]||net;
  var addr=String(EA.inp.value||'').trim().toLowerCase(),p,admSig;
  if(!isEvm(addr))return Promise.reject(Error('That is not an EVM wallet address (0x and 40 letters or numbers).'));
  var adm=EAADM||'';if(adm&&me().wallet!==adm)return Promise.reject(Error('Sign in to Admin with the main admin wallet '+adm.slice(0,4)+'…'+adm.slice(-4)+' first. Nothing was changed.'));
  var all=evmFind(net);if(!all.length)return Promise.reject(Error('No '+EAWHO[net]+' in this browser. Nothing was changed.'));
  /* sign step 2 only in the wallet picked in the card, never whichever wallet answers first */
  var ws=all.filter(function(d){return d.info.rdns===(EA.pick&&EA.pick.value)});if(!ws.length)ws=[all[0]];
  return post('admin/evm-propose',{address:addr,net:net}).then(function(x){p=x;tell('Step 1 of 2: check the address in your admin wallet, then sign. It is free.');return solAdmin(EAADM||me().wallet)})
  .then(function(S){return S.w.features['solana:signMessage'].signMessage({account:S.acct,message:new TextEncoder().encode(p.text)}).catch(function(){throw Error('Not signed. Nothing was changed.')})})
  .then(function(r){admSig=[].map.call(r[0].signature,function(b){return b.toString(16).padStart(2,'0')}).join('');
    /* step 2 in the wallet picked in the card. One Phantom can hold both the admin wallet and the new 0x wallet
       in different accounts. Then step 2 waits: the first signature is kept while the account is switched, and switching
       does not sign Admin out (mrsHold), until Continue. */
    var d=ws[0],sh=addr.slice(0,6)+'…'+addr.slice(-4),t0=Date.now();
    var ask=function(){tell('Step 2 of 2: in '+d.info.name+', choose the account '+sh+' and sign. It is free.');
      return d.provider.request({method:'eth_requestAccounts'}).then(function(a){
        if([].some.call(a||[],function(x){return String(x).toLowerCase()===addr})){try{localStorage.setItem('mrs.evmused',d.info.rdns)}catch(x){}
          return d.provider.request({method:'personal_sign',params:[hex(p.proof),addr]}).catch(function(e){throw Error(evmErr(e))})}
        return wait('Step 1 is signed and kept. '+d.info.name+' is on '+(a&&a[0]?String(a[0]).slice(0,6)+'…'+String(a[0]).slice(-4):'another account')+'. In '+d.info.name+', switch to the account that holds '+sh+', then click Continue.')},
        function(e){if(e&&e.code===4001)throw Error('Not signed. Nothing was changed.');return wait('Step 1 is signed and kept. In '+d.info.name+', switch to the account that holds '+sh+', then click Continue.')})};
    var wait=function(msg){if(Date.now()-t0>780000)throw Error('That took too long. Start again. Nothing was changed.');
      return new Promise(function(ok,no){tell(msg);var r=mk('div','mrs-r mrs-wait');
        var c=bt('Continue',function(){r.remove();ok(ask())},'p'),x=bt('Cancel',function(){r.remove();no(Error('Cancelled. Nothing was changed.'))});
        r.append(c,x);EA.msg.after(r)})};
    return ask()})
  .then(function(sig){return post('admin/evm-approve',{address:addr,net:net,n:p.n,at:p.at,admin_sig:admSig,evm_sig:sig})})
  .then(function(){tell('Saved. '+NN+' payments now go to this wallet.');return refresh()})}

/* The public splash names the networks people can subscribe on,
   with the same logos as Connect Wallet. A network shows only once it is open here (Sui/Arbitrum: receiving wallet approved). */
function splashNets(){var m=me();if(m.connected)return;
  var nets=[['sol','Solana']];if(m.sui&&m.sui.open)nets.push(['sui','SUI']);if(m.evm&&m.evm.open&&evmHas('eth'))nets.push(['eth','Ethereum']);if(m.evm&&m.evm.open&&evmHas('arb'))nets.push(['arb','Arbitrum']);if(m.evm&&m.evm.open&&evmHas('hyper'))nets.push(['hyper','HyperEVM']);
  var key=nets.map(function(n){return n[0]}).join(',');
  [].forEach.call(document.querySelectorAll('[data-mrs=gate]'),function(root){var g=root.querySelector('.mrs-g')||root;if(!g.childElementCount)return;
    var cur=g.querySelector('.mrs-nets');if(cur&&cur.dataset.k===key)return;if(cur)cur.remove();
    var box=mk('div','mrs-nets');box.dataset.k=key;box.style.cssText='display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:center;margin:4px 0 2px;font-size:13px';
    box.append(mk('span','mrs-n','Subscribe with stablecoins on'));
    nets.forEach(function(n){var c=mk('span');c.innerHTML=LOGO[n[0]];c.append(document.createTextNode(' '+n[1]));c.style.cssText='display:inline-flex;align-items:center;gap:6px;font-weight:600';box.append(c)});
    var t=g.querySelector('p');try{if(t&&getComputedStyle(t).textAlign!=='center')box.style.justifyContent='flex-start'}catch(e){}if(t&&t.nextSibling)g.insertBefore(box,t.nextSibling);else g.append(box)})}

/* A wallet emoji left of the connected address: the wallet app's own emoji when it shares one (a Wallet Standard account label that starts with an emoji), else the one
   picked here from the wallet menu (saved with the wallet on the server, mrs/emoji/set). */
var EMOS=['😀','😎','🚀','🔥','💎','🐂','🐻','🦄','🐸','👽','🤖','⚡','🌙','🍀','🎯','👑'];
function emoWallet(){var w=String(me().wallet||''),r='';if(!w)return '';try{find();solW.concat(suiW).forEach(function(x){[].forEach.call(x.accounts||[],function(a){
  if(r||a.address!==w||!a.label)return;var m=/^\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)/u.exec(String(a.label));if(m)r=m[1]})})}catch(e){}return r}
function emoFix(){var m=me(),e=m.connected?(emoWallet()||m.emoji||''):'';
  [].forEach.call(document.querySelectorAll('[data-mrs=connect] .mrs-w > button'),function(b){var cur=b.querySelector('.mrs-emo');
    if(!e){if(cur)cur.remove();return}if(cur&&cur.textContent===e&&cur===b.firstChild)return;if(cur)cur.remove();
    cur=mk('span','mrs-emo',e);cur.setAttribute('aria-hidden','true');cur.style.cssText='margin-right:6px;font-size:1.05em;line-height:1;display:inline-block';b.insertBefore(cur,b.firstChild)});
  if(!m.connected)return;
  /* Disconnect sits right under the address and its line; renew, network and emoji come after it */
  [].forEach.call(document.querySelectorAll('[data-mrs=connect] .mrs-menu:not(.mrs-suich)'),function(M){var ad=M.querySelector('.mrs-ad'),lab=ad&&ad.nextElementSibling,
      dis=[].filter.call(M.querySelectorAll('button.mrs-b'),function(b){return b.textContent==='Disconnect'})[0];
    if(lab&&dis&&lab!==dis&&lab.nextElementSibling!==dis)lab.after(dis)});
  [].forEach.call(document.querySelectorAll('[data-mrs=connect] .mrs-menu:not(.mrs-suich)'),function(M){if(M.querySelector('.mrs-emorow'))return;
    var row=mk('div','mrs-emorow');row.style.cssText='display:grid;gap:6px;margin:4px 0 6px';var we=emoWallet();
    if(we){row.append(mk('p','mrs-n','Emoji from your wallet: '+we));}
    else{row.append(mk('p','mrs-n','Your emoji'));var g=mk('div');g.style.cssText='display:grid;grid-template-columns:repeat(8,1fr);gap:4px';
      (m.emojis&&m.emojis.length?m.emojis:EMOS).concat(['\u2715']).forEach(function(x){var k=bt(x,function(ev){ev.stopPropagation();var v=x==='\u2715'?'':x;post('emoji/set',{emoji:v}).then(function(){return refresh()}).then(function(){var R=M.querySelector('.mrs-emorow');if(R)R.remove();emoFix()}).catch(function(){})});
        k.title=x==='\u2715'?'No emoji':'Use '+x;k.setAttribute('aria-label',k.title);k.style.cssText='min-width:0;padding:4px 0;font-size:16px;line-height:1.2'+(x===m.emoji?';outline:2px solid var(--mrs-accent,#FFD23F)':'');g.append(k)});
      if(!m.emoji)g.lastChild.style.outline='2px solid var(--mrs-accent,#FFD23F)';row.append(g)}
    row.style.marginTop='8px';M.append(row)})}
/* ---------- run after each kit redraw */
var queued=false;
/* Admin > Subscribers gets a Revoke button at the end of each paid-up row (two taps). Revoked rows show Undo. */
var SUBREV=null,subRevAt=0,subRevBusy=0;
function subRevLoad(){subRevAt=Date.now();return post('admin/data',{}).then(function(j){SUBREV={rev:j.revoked||{},adm:[j.config&&j.config.admin,j.admin2].filter(Boolean)};subRevFix(true)}).catch(function(){})}
function subRevFix(force){var root=document.querySelector('[data-mrs=admin]');if(!root||!me().owner||!root.childElementCount)return;
  if(!SUBREV||Date.now()-subRevAt>60000){if(!subRevBusy){subRevBusy=1;subRevLoad().then(function(){subRevBusy=0})}if(!SUBREV)return}
  [].forEach.call(root.querySelectorAll('table'),function(T){var hd=T.querySelector('tr');if(!hd||!/Paid until/.test(hd.textContent)||!/Total paid/.test(hd.textContent))return;
    if(!hd.querySelector('.mrs-rvh')){var th=document.createElement(hd.firstElementChild&&hd.firstElementChild.tagName==='TH'?'th':'td');th.className='mrs-rvh';hd.append(th)}
    [].forEach.call(T.querySelectorAll('tr'),function(tr){if(tr===hd)return;var e=tr.querySelector('td [title], td[title]'),w=e&&e.getAttribute('title');if(!w)return;
      var cell=tr.querySelector('td.mrs-rv');if(cell&&cell.dataset.w===w&&cell.dataset.k===(SUBREV.rev[w]?'u':'r')&&!force)return;
      if(!cell){cell=document.createElement('td');cell.className='mrs-rv';cell.style.whiteSpace='nowrap';tr.append(cell)}
      var on=tr.querySelector('.mrs-tag.g:not(.mrs-rvt)');
      if(on&&SUBREV.rev[w]){delete SUBREV.rev[w];subRevAt=0}   /* paid again since: a normal subscriber, the server drops the revoke too */
      cell.dataset.w=w;cell.textContent='';
      if(SUBREV.rev[w]){var st=tr.querySelector('.mrs-tag.r');if(st)st.textContent='Revoked';cell.dataset.k='u';var u=bt('Undo revoke',function(){u.disabled=true;post('admin/sub-unrevoke',{wallet:w}).then(function(){delete SUBREV.rev[w];return refresh()}).then(function(){subRevLoad()}).catch(function(x){u.disabled=false;alert(x.message)})});
        cell.append(u);return}
      cell.dataset.k='r';if(!on||SUBREV.adm.indexOf(w)>=0||w===me().wallet)return;
      var b=bt('Revoke',function(){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Sure? Ends access now';setTimeout(function(){if(b.isConnected){b.dataset.sure='';b.textContent='Revoke'}},5000);return}
        b.disabled=true;b.textContent='Revoking…';post('admin/sub-revoke',{wallet:w}).then(function(){SUBREV.rev[w]={at:Date.now()};return refresh()}).then(function(){subRevLoad()}).catch(function(x){b.disabled=false;b.dataset.sure='';b.textContent='Revoke';alert(x.message)})},'x');
      b.title='End this subscriber\u2019s access now. No refund is sent; Undo gives the time back.';cell.append(b)})})}
function fix(){if(me().ledger)ledgerWallet();if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;try{fixGate()}catch(e){}try{fixConnect()}catch(e){}try{fixAdmin()}catch(e){}try{subRevFix()}catch(e){}try{evmGate()}catch(e){}try{evmConnect()}catch(e){}try{evmAdminFix()}catch(e){}try{splashNets()}catch(e){}try{emoFix()}catch(e){}})}
document.addEventListener('mrs:change',fix);
var mo=new MutationObserver(fix);
[].forEach.call(document.querySelectorAll('[data-mrs=gate],[data-mrs=connect],[data-mrs=admin]'),function(r){mo.observe(r,{childList:true,subtree:true})});
fix();
})();
/* Disconnect, switch account in the wallet app, Connect Wallet used to give "That signature is not from this wallet"
   until the page was reloaded. The wallet app keeps telling this page the old account until a reload, while it signs with the
   new one, so the server rightly refuses. A Disconnect now ends with a fresh page, and if a sign-in is still refused for that
   reason the page reloads once by itself, so the next Connect Wallet asks the wallet app afresh. The server's check is unchanged. */
(function(){var f=window.fetch;if(!f||f.__mrsRecon)return;var dc=0;
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('button');if(b&&b.textContent.trim()==='Disconnect'&&b.closest('[data-mrs="connect"]'))dc=Date.now()},true);
  function again(){try{var t=+sessionStorage.getItem('mrs.recon')||0;if(Date.now()-t<60000)return;sessionStorage.setItem('mrs.recon',String(Date.now()))}catch(x){return}setTimeout(function(){location.reload()},400)}
  var g=function(u,o){var url=String(u&&u.url||u),p=f.apply(this,arguments);
    if(/mrs\/logout(\?|$)/.test(url)&&dc&&Date.now()-dc<8000){dc=0;p.then(function(r){if(r&&r.ok)setTimeout(function(){location.reload()},600)},function(){})}
    else if(/mrs\/([a-z]+\/)?login(\?|$)/.test(url))p.then(function(r){if(r&&r.status===401)r.clone().json().then(function(j){if(j&&/not from this wallet/i.test(String(j.error||'')))again()},function(){})},function(){});
    return p};g.__mrsRecon=1;g.__mrsHold=f.__mrsHold;window.fetch=g})();
