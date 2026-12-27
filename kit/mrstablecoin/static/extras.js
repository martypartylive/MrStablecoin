/* MrStableCoin 2, Paid extras (served as part of /mrs/mrs.js). A part of the app tied to a paid extra in Admin shows a lock
   and its price; a click opens the price and a Pay button for the visitor's network, and paying unlocks it (for its days, or
   for good when it is one-time). The server refuses the extra's data without an unlock (extra_guard), so this page script is
   only the shop window. Admin > Paid extras: name, price, length (days, or 0 for one-time), whether it needs a subscription,
   what it is tied to, and the wallets that have each extra, with Revoke, sortable by wallet, extra or end date.
   Colours follow the --mrs-* variables. */
(function(){
  var me=null,busy=false,box=null,adm=null,admD=null,sortK='wallet',sortUp=true,flt='';
  var st=document.createElement('style');st.textContent='[data-addon-lock]::after{content:" \\1F512";font-size:.85em}'+
    '.ad-back{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}'+
    '.ad-box{position:relative;max-width:420px;width:100%;background:var(--mrs-card,#15102a);color:var(--mrs-ink,#eee);border:1px solid var(--mrs-accent,#f2c230);border-radius:12px;padding:18px 18px 14px;display:flex;flex-direction:column;gap:10px;font:14px/1.45 -apple-system,Inter,Roboto,sans-serif}'+
    '.ad-t{font-size:18px;color:var(--mrs-accent,#f2c230);padding-right:24px}.ad-p,.ad-s,.ad-m{margin:0}.ad-s{color:var(--mrs-mute,#aaa);font-size:12.5px}.ad-m{min-height:1.2em;color:#9fdf9f;font-size:13px}.ad-m.bad{color:#ff9a9a}'+
    '.ad-r{display:flex;flex-direction:column;gap:7px}.ad-box button,.ad-adm button{background:var(--mrs-accent,#f2c230);color:var(--mrs-accent-ink,#111);border:0;border-radius:8px;padding:8px 12px;font:600 13px -apple-system,Inter,Roboto,sans-serif;cursor:pointer}.ad-box button:disabled,.ad-adm button:disabled{opacity:.5;cursor:default}'+
    '.ad-x{position:absolute;top:8px;right:8px;background:none!important;color:#ccc!important;font-size:20px!important;padding:2px 8px!important}'+
    '.ad-adm .ad-form{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.ad-adm input,.ad-adm select{background:var(--mrs-bg,#0d0a1c);color:var(--mrs-ink,#eee);border:1px solid var(--mrs-line,#444);border-radius:6px;padding:6px 8px;font:13px -apple-system,Inter,Roboto,sans-serif}'+
    '.ad-adm .ad-tab{width:100%;border-collapse:collapse;font-size:12.5px}.ad-adm .ad-tab th,.ad-adm .ad-tab td{text-align:left;padding:5px 6px;border-bottom:1px solid var(--mrs-line,#333);vertical-align:middle}.ad-adm .ad-tab td button{margin-right:4px;padding:4px 8px}'+
    '.ad-adm .ad-sort{cursor:pointer;user-select:none}.ad-adm .ad-w{cursor:pointer;word-break:break-all}.ad-adm .ad-note{margin:0;color:var(--mrs-mute,#aaa);font-size:12px}.ad-adm .ad-flt{width:100%;max-width:340px}'+
    '';document.head.appendChild(st);
  function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=String(x);return e}
  function api(p,b){return fetch('mrs/'+p,{method:b?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:b?{'Content-Type':'application/json'}:{},body:b?JSON.stringify(b):undefined})
    .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok){var e=new Error(j.error||('Error '+r.status));e.status=r.status;throw e}return j})})}
  function money(n){return (Math.round(n*100)/100).toFixed(2)}
  function when(a){return a.days===0?'one-time, yours for good':'for '+a.days+' days'}
  function untilTxt(u){return u>2e14?'Yours for good':'Unlocked until '+day(u)}
  function day(ms){try{return new Date(ms).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
  function load(){return api('me').then(function(m){me=m;paint();admTick();return m}).catch(function(){})}
  function list(){return (me&&me.addons)||[]}
  function find(el){var L=list();for(var i=0;i<L.length;i++){var a=L[i];for(var j=0;j<(a.sel||[]).length;j++){try{if(el.closest(a.sel[j]))return {a:a,el:el.closest(a.sel[j])}}catch(e){}}}return null}
  function paint(){
    [].forEach.call(document.querySelectorAll('[data-addon-lock]'),function(e){e.removeAttribute('data-addon-lock');e.removeAttribute('title')});
    list().forEach(function(a){if(a.unlocked)return;(a.sel||[]).forEach(function(s){try{[].forEach.call(document.querySelectorAll(s),function(e){e.setAttribute('data-addon-lock','');e.title=a.name+': '+money(a.price)+' '+when(a)})}catch(x){}})})}
  /* a click on a locked part opens the price instead */
  /* a tap on a locked part asks the server again first, so a new gift or payment opens it at once; so does coming back to the tab */
  window.addEventListener('click',function(ev){var f=ev.target&&ev.target.closest?find(ev.target):null;if(!f||f.a.unlocked)return;ev.preventDefault();ev.stopImmediatePropagation();
    var el=f.el||ev.target,id=f.a.id;load().then(function(){var n=list().filter(function(x){return x.id===id})[0];if(!n||n.unlocked){try{el.click()}catch(x){}}else open(n)})},true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)load()});window.addEventListener('focus',function(){load()});

  /* ---------- the price box */
  function close(){if(box){box.remove();box=null}}
  function open(a){close();box=E('div','ad-back');box.addEventListener('click',function(e){if(e.target===box)close()});
    var c=E('div','ad-box');c.setAttribute('role','dialog');c.setAttribute('aria-label',a.name);box.appendChild(c);
    var x=E('button','ad-x','\u00d7');x.type='button';x.setAttribute('aria-label','Close');x.addEventListener('click',close);c.appendChild(x);
    c.appendChild(E('b','ad-t',a.name));c.appendChild(E('p','ad-p',money(a.price)+' paid with stablecoins, '+when(a)+(a.alone?'.':', on top of your subscription.')));
    if(a.until&&a.until<Date.now()&&a.days)c.appendChild(E('p','ad-s','Your last unlock ended '+day(a.until)+'.'));
    var msg=E('p','ad-m');msg.setAttribute('role','status');var row=E('div','ad-r');c.appendChild(row);c.appendChild(msg);
    function tell(t,bad){msg.textContent=t;msg.classList.toggle('bad',!!bad)}
    if(!me||!me.connected){tell('Connect your wallet first.',true)}
    else if(!me.active&&!a.alone){tell('This comes on top of the subscription. Subscribe first.',true)}
    else if(/^0x[0-9a-f]{40}$/i.test(me.wallet||'')){((me.evm&&me.evm.nets)||[]).forEach(function(n){var b=E('button',null,'Pay '+money(a.price)+' USDC on '+n.name);b.type='button';b.addEventListener('click',function(){payEvm(a,n.id,tell,row)});row.appendChild(b)});
      if(!row.childElementCount)tell('Payments from this wallet are not open yet.',true)}
    else if(/^0x[0-9a-f]{64}$/i.test(me.wallet||'')){if(me.sui&&me.sui.open&&window.mrsSuiSend){var b=E('button',null,'Pay '+money(a.price)+' USDC on Sui');b.type='button';b.addEventListener('click',function(){paySui(a,tell,row)});row.appendChild(b)}else tell('Sui payments are not open yet.',true)}
    else{((me.coins)||['USDC']).forEach(function(t){var b=E('button',null,'Pay '+money(a.price)+' '+t+' on Solana');b.type='button';b.addEventListener('click',function(){paySol(a,t,tell,row)});row.appendChild(b)})}
    document.body.appendChild(box);var f=row.querySelector('button');if(f)f.focus()}
  function lock(row,on){[].forEach.call(row.querySelectorAll('button'),function(b){b.disabled=on})}
  function done(a,tell){load().then(function(){var n=list().filter(function(x){return x.id===a.id})[0];if(n&&n.unlocked){tell(untilTxt(n.until)+'. Thank you.');setTimeout(close,2500);return true}return false})}
  function poll(a,tell,row,n){var i=0;(function go(){api('addon/check',{addon:a.id,net:'sol'}).then(function(m){me=m;paint();var x=list().filter(function(y){return y.id===a.id})[0];
      if(x&&x.unlocked){tell(untilTxt(x.until)+'. Thank you.');setTimeout(close,2500);return}
      if(++i<n)setTimeout(go,3000);else{tell('Not confirmed yet. If your wallet shows it went through, it unlocks by itself within a few minutes.',true);lock(row,false)}}).catch(function(e){if(++i<n)setTimeout(go,3000);else{tell(e.message,true);lock(row,false)}})})()}

  /* Solana: the server builds the transfer (the core's own builder), the wallet signs and sends it */
  function solWallet(){return new Promise(function(res){var got=[];try{window.dispatchEvent(new CustomEvent('wallet-standard:app-ready',{detail:{register:function(w){got.push(w);return function(){}}}}))}catch(e){}
    setTimeout(function(){res(got.filter(function(w){return w.features&&w.features['solana:signAndSendTransaction']&&w.features['standard:connect']}))},150)})}
  function paySol(a,token,tell,row){if(busy)return;busy=true;lock(row,true);var sent=false;tell('Opening your wallet\u2026');
    solWallet().then(function(ws){var w=ws.filter(function(w){return (w.accounts||[]).some(function(x){return x.address===me.wallet})})[0]||ws[0];if(!w)throw new Error('No Solana wallet found in this browser.');
      return w.features['standard:connect'].connect({silent:true}).catch(function(){return w.features['standard:connect'].connect()}).then(function(){var acct=(w.accounts||[]).filter(function(x){return x.address===me.wallet})[0];
        if(!acct)throw new Error('Switch your wallet to '+me.wallet.slice(0,4)+'\u2026'+me.wallet.slice(-4)+', the wallet you signed in with.');
        return api('addon/pay',{addon:a.id,net:'sol',token:token}).then(function(o){sent=true;tell('Approve '+money(o.amount)+' '+o.token+' in your wallet.');
          return w.features['solana:signAndSendTransaction'].signAndSendTransaction({account:acct,transaction:Uint8Array.from(atob(o.tx),function(c){return c.charCodeAt(0)}),chain:'solana:mainnet'})})})})
    .then(function(){tell('Sent. Waiting for Solana to confirm\u2026');poll(a,tell,row,30)})
    .catch(function(e){if(sent&&!e.code){tell('Not completed. If your wallet shows the payment went through, wait a moment: it is picked up by itself.',true);poll(a,tell,row,10)}else{tell(e.message||String(e),true);lock(row,false)}})
    .then(function(){busy=false})}

  /* Sui: USDC with Slush, the exact amount (price plus a small tag) from the signed-in wallet; built and signed by the page's Sui code */
  function paySui(a,tell,row){if(busy)return;busy=true;lock(row,true);var sent=false;
    api('addon/pay',{addon:a.id,net:'sui'}).then(function(o){return window.mrsSuiSend(o,tell)}).then(function(r){sent=true;tell('Sending. Waiting for Sui to confirm\u2026');
      return api('addon/paid',Object.assign({addon:a.id,net:'sui'},r))}).then(function(m){me=m;paint();var x=list().filter(function(y){return y.id===a.id})[0];
      if(x&&x.unlocked){tell(untilTxt(x.until)+'. Thank you.');setTimeout(close,2500)}else{tell('Not confirmed yet. If your wallet shows it went through, it unlocks by itself within a few minutes.',true);lock(row,false)}})
    .catch(function(e){tell(sent?'Not confirmed yet. If your wallet shows the payment went through, it unlocks by itself within a few minutes.':(e.message||String(e)),true);lock(row,false)})
    .then(function(){busy=false})}

  /* EVM networks: USDC transfer of the exact amount from the signed-in wallet; the server reads it on the network */
  function evmProv(addr){var ps=[];function add(p){if(p&&ps.indexOf(p)<0)ps.push(p)}
    try{window.addEventListener('eip6963:announceProvider',function(e){add(e.detail&&e.detail.provider)});window.dispatchEvent(new Event('eip6963:requestProvider'))}catch(e){}
    add(window.backpack&&window.backpack.ethereum);add(window.phantom&&window.phantom.ethereum);add(window.rabby);add(window.ethereum);
    return new Promise(function(r){setTimeout(r,200)}).then(function(){var i=0;return (function next(){if(i>=ps.length)throw new Error('No wallet in this browser has '+addr.slice(0,6)+'\u2026'+addr.slice(-4)+'. Open the wallet you signed in with.');var p=ps[i++];
      return p.request({method:'eth_accounts'}).then(function(acc){return (acc||[]).map(function(x){return String(x).toLowerCase()}).indexOf(addr)>=0?p:next()},function(){return next()})})()})}
  function payEvm(a,net,tell,row){if(busy)return;busy=true;lock(row,true);var o=null,P=null;tell('Opening your wallet\u2026');
    api('addon/pay',{addon:a.id,net:net}).then(function(r){o=r;return evmProv(me.wallet)}).then(function(p){P=p;var hex='0x'+o.chain.toString(16);
      return P.request({method:'wallet_switchEthereumChain',params:[{chainId:hex}]}).catch(function(e){if(e&&e.code===4902)return P.request({method:'wallet_addEthereumChain',params:[Object.assign({chainId:hex},o.add)]});throw e})})
    .then(function(){var pad=function(h){return ('0'.repeat(64)+h).slice(-64)};var data='0xa9059cbb'+pad(o.to.slice(2))+pad(o.micro.toString(16));
      tell('Approve '+o.amount.toFixed(6).replace(/0+$/,'').replace(/\.$/,'')+' USDC on '+o.name+' in your wallet. The last digits tag your payment.');
      return P.request({method:'eth_sendTransaction',params:[{from:me.wallet,to:o.usdc,data:data,value:'0x0'}]})})
    .then(function(tx){tell('Sent. Waiting for '+o.name+' to confirm\u2026');return api('addon/paid',{addon:a.id,net:net,tx:tx})})
    .then(function(m){me=m;paint();var x=list().filter(function(y){return y.id===a.id})[0];if(x&&x.unlocked){tell(untilTxt(x.until)+'. Thank you.');setTimeout(close,2500)}else{tell('Sent. It unlocks by itself once the network confirms it, usually within a minute.');setTimeout(function(){load()},30000);lock(row,false)}})
    .catch(function(e){tell((e&&e.message)||String(e),true);lock(row,false)}).then(function(){busy=false})}

  /* ---------- Admin > Paid extras (after the Subscribers section) */
  function admTick(){var A=document.querySelector('[data-mrs="admin"]');if(!me||!me.owner||!A||!A.childElementCount||A.offsetParent===null)return;
    if(adm&&A.contains(adm))return;var subs=[].filter.call(A.querySelectorAll('section.mrs-s'),function(s){var h=s.querySelector('.mrs-h h2');return h&&/^Subscribers/.test(h.textContent.trim())})[0];
    adm=E('section','mrs-s ad-adm');var hd=E('div','mrs-h');hd.appendChild(E('h2',null,'Paid extras'));adm.appendChild(hd);var bd=E('div','mrs-bd');adm.appendChild(bd);
    if(subs&&subs.parentNode)subs.parentNode.insertBefore(adm,subs.nextSibling);else A.appendChild(adm);admLoad()}
  function admLoad(){api('admin/addons',{}).then(function(d){admD=d;admDraw()}).catch(function(e){if(adm)adm.querySelector('.mrs-bd').textContent=e.message})}
  function admPost(p,b,m){return api('admin/'+p,b).then(function(){admLoad();load()}).catch(function(e){var x=m||(adm&&adm.querySelector('.ad-am'));if(x)x.textContent=e.message;admLoad()})}
  function admDraw(){if(!adm||!admD)return;var bd=adm.querySelector('.mrs-bd');bd.textContent='';var F=admD.features||[],P=admD.points||[],nm={};F.forEach(function(f){nm[f.id]=f.name});
    bd.appendChild(E('p','ad-m ad-am'));bd.appendChild(E('p','ad-note','Name an extra, its price and how long a payment lasts (days, or 0 for one-time, kept for good). It locks nothing until it is tied to a part of the app. Wallets that pay, or that you give it to, show in the list below.'));
    var form=E('div','ad-form'),n=E('input');n.placeholder='Extra name';n.maxLength=60;var c=E('input');c.placeholder='Price';c.inputMode='decimal';var dd=E('input');dd.value='30';dd.size=4;dd.inputMode='numeric';dd.title='Days (0 = one-time, kept for good)';dd.setAttribute('aria-label',dd.title);var al=E('label',null,' No subscription needed');var ac=E('input');ac.type='checkbox';al.insertBefore(ac,al.firstChild);var t=E('select');
    function ties(sel,cur){sel.appendChild(new Option('Not tied yet',''));P.forEach(function(p){var o=new Option('Tied to '+p.name,p.id);if(F.some(function(f){return f.tie===p.id&&f.tie!==cur}))o.disabled=true;sel.appendChild(o)});sel.value=cur||''}
    ties(t,'');var add=E('button',null,'Add extra');add.type='button';var fm=E('p','ad-m');add.addEventListener('click',function(){admPost('addons-save',{name:n.value,price:c.value,days:dd.value,alone:ac.checked,tie:t.value},fm)});
    form.appendChild(n);form.appendChild(c);form.appendChild(dd);form.appendChild(E('span',null,'days'));form.appendChild(al);form.appendChild(t);form.appendChild(add);bd.appendChild(form);bd.appendChild(fm);
    if(F.length){var tb=E('table','ad-tab'),hr=E('tr');['Extra','Price','Days (0 = once)','No sub needed','Tied to','Wallets now',''].forEach(function(h){hr.appendChild(E('th',null,h))});tb.appendChild(hr);
      F.forEach(function(f){var r=E('tr'),cnt=(admD.enabled||[]).filter(function(e){return e.addon===f.id}).length;var i1=E('input');i1.value=f.name;i1.maxLength=60;var i2=E('input');i2.value=money(f.price);i2.inputMode='decimal';i2.size=7;var i3=E('input');i3.value=String(f.days);i3.size=4;i3.inputMode='numeric';var i4=E('input');i4.type='checkbox';i4.checked=!!f.alone;var s=E('select');ties(s,f.tie);
        [i1,i2,i3,i4,s].forEach(function(x){var td=E('td');td.appendChild(x);r.appendChild(td)});r.appendChild(E('td',null,String(cnt)));var td=E('td'),sv=E('button',null,'Save');sv.type='button';sv.addEventListener('click',function(){admPost('addons-save',{id:f.id,name:i1.value,price:i2.value,days:i3.value,alone:i4.checked,tie:s.value})});
        var dl=E('button',null,'Delete');dl.type='button';var da=0;dl.addEventListener('click',function(){if(!da){da=setTimeout(function(){da=0;dl.textContent='Delete'},4000);dl.textContent='Sure? Tap again';return}clearTimeout(da);admPost('addons-delete',{id:f.id})});td.appendChild(sv);td.appendChild(dl);r.appendChild(td);tb.appendChild(r)});bd.appendChild(tb)}
    /* give a wallet an extra (also how to test without paying) */
    if(F.length){var g=E('div','ad-form'),gw=E('input');gw.placeholder='Wallet address';var gf=E('select');F.forEach(function(f){gf.appendChild(new Option(f.name,f.id))});var gd=E('input');gd.value='30';gd.size=4;gd.inputMode='numeric';gd.title='Days';
      var gb=E('button',null,'Give days');gb.type='button';var gm=E('p','ad-m');gb.addEventListener('click',function(){admPost('addons-give',{wallet:gw.value,id:gf.value,days:gd.value},gm)});[gw,gf,gd,gb].forEach(function(x){g.appendChild(x)});bd.appendChild(g);bd.appendChild(gm)}
    /* wallets with extras, sortable, with Revoke per line */
    var L=(admD.enabled||[]).map(function(e){return {wallet:e.wallet,addon:e.addon,name:nm[e.addon]||e.addon,until:e.until}});
    var fi=E('input','ad-flt');fi.placeholder='Filter by wallet or extra';fi.value=flt;fi.addEventListener('input',function(){flt=fi.value;rows()});bd.appendChild(fi);
    var tb2=E('table','ad-tab'),h2=E('tr');[['wallet','Wallet'],['name','Extra'],['until','Until']].forEach(function(k){var th=E('th','ad-sort',k[1]+(sortK===k[0]?(sortUp?' \u25b2':' \u25bc'):''));th.tabIndex=0;th.setAttribute('role','button');
      var go=function(){if(sortK===k[0])sortUp=!sortUp;else{sortK=k[0];sortUp=true}admDraw()};th.addEventListener('click',go);th.addEventListener('keydown',function(e){if(e.key==='Enter')go()});h2.appendChild(th)});h2.appendChild(E('th',null,''));tb2.appendChild(h2);bd.appendChild(tb2);
    var em=E('p','ad-note');bd.appendChild(em);
    function rows(){[].slice.call(tb2.querySelectorAll('tr')).slice(1).forEach(function(r){r.remove()});var q=flt.trim().toLowerCase();
      var R=L.filter(function(x){return !q||x.wallet.toLowerCase().indexOf(q)>=0||x.name.toLowerCase().indexOf(q)>=0}).sort(function(a,b){var u=a[sortK],v=b[sortK];var o=u<v?-1:u>v?1:0;if(!o)o=sortK==='wallet'?(a.name<b.name?-1:1):(a.wallet<b.wallet?-1:1);return sortUp?o:-o});
      R.forEach(function(x){var r=E('tr'),w=E('td','ad-w',x.wallet);w.title='Click to see all extras for this wallet';w.addEventListener('click',function(){flt=x.wallet;fi.value=flt;rows()});r.appendChild(w);
        var fn=E('td','ad-w',x.name);fn.title='Click to see all wallets with this extra';fn.addEventListener('click',function(){flt=x.name;fi.value=flt;rows()});r.appendChild(fn);r.appendChild(E('td',null,x.until>2e14?'For good':day(x.until)));
        var td=E('td'),rv=E('button',null,'Revoke');rv.type='button';var armed=0;rv.addEventListener('click',function(){if(!armed){armed=setTimeout(function(){armed=0;rv.textContent='Revoke'},4000);rv.textContent='Sure? Tap again';return}clearTimeout(armed);rv.disabled=true;admPost('addons-revoke',{wallet:x.wallet,id:x.addon})});td.appendChild(rv);r.appendChild(td);tb2.appendChild(r)});
      em.textContent=L.length?(R.length+' of '+L.length+' shown. Revoke ends it now; nothing is refunded.'):'No wallet has a paid extra yet.'}
    rows()}

  load();setInterval(function(){if(!document.hidden)load()},30000);setInterval(function(){admTick();paint()},1500);
})();

