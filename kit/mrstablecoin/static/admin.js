/* MrStableCoin 2, Admin extras (served as part of /mrs/mrs.js): Gift a subscription, Wallet search, a warning line on every
   Solana pay panel, and the second admin wallet under the Admin wallet card. Owner only: the server refuses everyone else
   and the panels stay hidden for them. */
/* Gift subscriptions: a panel in the Admin's Payments section. */
(function(){
  function post(a,b){return fetch('mrs/admin/'+a,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.error||'Refused');return j})})}
  function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function day(ms){try{return new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
  var box=null,msg=null,list=null,last=0;
  function load(){last=Date.now();post('gifts').then(function(j){box.hidden=false;list.textContent='';var g=j.gifts||[];if(!g.length){var ng=mk('p','mono','No gifts yet.');ng.style.cssText='margin:0;padding:0;font-size:11px;opacity:.75';list.appendChild(ng);return}
    var t=mk('table');t.style.cssText='width:100%;border-collapse:collapse;font-size:11px;margin:0';var hr=mk('tr');['Given','Wallet','Days','Note','Access until',''].forEach(function(h){var th=mk('th',null,h);th.style.cssText='text-align:left;padding:2px 5px;border-bottom:1px solid rgba(255,255,255,.15)';hr.appendChild(th)});t.appendChild(hr);
    g.forEach(function(x){var tr=mk('tr');[day(x.at),String(x.wallet).slice(0,6)+'\u2026'+String(x.wallet).slice(-4),String(x.days),x.note||'',x.revoked?'Revoked '+day(x.revoked):day(x.now_until)].forEach(function(v,i){var td=mk('td',i===1?'mono':null,v);td.style.cssText='padding:2px 5px;border-bottom:1px solid rgba(255,255,255,.08)';if(i===1)td.title=x.wallet;tr.appendChild(td)});
      var td=mk('td');if(!x.revoked){var b=mk('button',null,'Revoke');b.type='button';b.style.cssText='min-height:20px;height:20px;margin:0;font-size:11px;padding:0 8px;border-radius:8px;border:1px solid #ff8a8a;background:transparent;color:#ff8a8a;cursor:pointer';
        b.addEventListener('click',function(){b.disabled=true;post('revoke-gift',{id:x.id}).then(function(){msg.hidden=false;msg.textContent='Gift revoked: '+x.days+' days taken off.';load()}).catch(function(e){b.disabled=false;msg.hidden=false;msg.textContent=e.message})});td.appendChild(b)}tr.appendChild(td);t.appendChild(tr)});
    list.appendChild(t)}).catch(function(){if(box)box.hidden=true})}
  function build(anchor){if(box)return;box=mk('section');box.hidden=true;box.style.cssText='margin:8px 0;padding:8px 10px;border:1px solid var(--mrs-line,rgba(255,210,63,.45));border-radius:10px;display:flex;flex-direction:column;gap:5px';
    var gh=mk('h3',null,'Gift a subscription');gh.style.cssText='margin:0;padding:0;font-size:13px;line-height:1.2';box.appendChild(gh);var gp=mk('p',null,'Free access for promotion. Days add on top of time the wallet already has. Logged, not revenue, revocable.');gp.style.cssText='margin:0;padding:0;font-size:11px;line-height:1.3;opacity:.75';box.appendChild(gp);
    var f=mk('form');f.style.cssText='display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:0;font-size:12px';
    var w=mk('input');w.placeholder='Wallet address (any network)';w.required=true;w.setAttribute('aria-label','Wallet address');w.style.cssText='flex:1 1 300px;min-height:26px;height:26px;margin:0;font-size:12px;padding:0 8px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit;font-family:monospace';
    var d=mk('input');d.type='number';d.min='1';d.max='366';d.value='30';d.setAttribute('aria-label','Days');d.style.cssText='width:60px;min-height:26px;height:26px;margin:0;font-size:12px;padding:0 6px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit';
    var n=mk('input');n.placeholder='Note (optional)';n.maxLength=80;n.setAttribute('aria-label','Note');n.style.cssText='flex:1 1 140px;min-height:26px;height:26px;margin:0;font-size:12px;padding:0 8px;border-radius:8px;border:1px solid rgba(255,255,255,.2);background:transparent;color:inherit';
    var s=mk('button',null,'Gift days');s.type='submit';s.style.cssText='min-height:26px;height:26px;margin:0;font-size:12px;padding:0 10px;border-radius:8px;border:0;background:var(--mrs-accent,#FFD23F);color:var(--mrs-accent-ink,#160A30);font-weight:700;cursor:pointer';
    [w,d,mk('span',null,'days'),n,s].forEach(function(x){f.appendChild(x)});box.appendChild(f);msg=mk('p','mono','');msg.hidden=true;msg.style.cssText='margin:0;padding:0;font-size:11px;line-height:1.3';box.appendChild(msg);list=mk('div');box.appendChild(list);
    f.addEventListener('submit',function(ev){ev.preventDefault();s.disabled=true;msg.hidden=false;msg.textContent='Saving\u2026';post('gift',{wallet:w.value.trim(),days:+d.value||30,note:n.value}).then(function(j){msg.hidden=false;msg.textContent='Gifted '+j.days+' days. Access until '+day(j.paid_until)+'.';w.value='';n.value='';load()}).catch(function(e){msg.hidden=false;msg.textContent=e.message}).then(function(){s.disabled=false})});
    place(anchor);load()}
  /* The panel sits inside the Admin's own collapsing Payments section, so Collapse hides it too; if that section is not there it goes under the Admin as before. */
  function place(anchor){var bd=null;[].forEach.call(anchor.querySelectorAll('section.mrs-s'),function(s){var h2=s.querySelector('.mrs-h h2');if(h2&&h2.textContent.trim()==='Payments')bd=s.querySelector('.mrs-bd')});
    if(bd){if(box.parentNode!==bd)bd.appendChild(box)}else if(!box.isConnected)anchor.parentNode.insertBefore(box,anchor.nextSibling)}
  function tick(){var a=document.querySelector('[data-mrs="admin"]');if(a&&a.offsetParent!==null&&a.childElementCount){build(a);if(box)place(a);if(box&&box.hidden&&Date.now()-last>30000)load()}}
  setInterval(tick,3000);setTimeout(tick,1500)})();
/* Pay panel warning: SOL sent to the receiving address can't be counted, so every Solana pay panel says so under the price. */
(function(){var TXT='Pay in USDC or USDT only. SOL sent to this address is not counted.';
  function tick(){[].forEach.call(document.querySelectorAll('.mrs-pr'),function(p){var n=p.nextElementSibling;if(n&&n.getAttribute('data-sol-warn'))return;if(!p.parentNode.querySelector('button'))return;
    var w=document.createElement('p');w.setAttribute('data-sol-warn','1');w.setAttribute('role','note');w.textContent='\u26A0 '+TXT;w.style.cssText='margin:4px 0;padding:6px 9px;border:1px solid var(--mrs-accent,#FFD23F);border-radius:8px;color:var(--mrs-accent,#FFD23F);font-size:12.5px;font-weight:600;line-height:1.3';p.parentNode.insertBefore(w,p.nextSibling)})}
  setInterval(tick,1500);setTimeout(tick,600)})();
/* Wallet search: a box in Admin > Subscribers. Paste a wallet (or part of one) to see at once whether
   it has paid or been gifted here, until when, and its payments and gifts. Owner only: it reads the Admin's own data, which
   the server gives to the admin wallet alone. */
(function(){var box=null,inp=null,out=null,D=null,G=null,at=0;
  function post(a){return fetch('mrs/admin/'+a,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j&&j.error||'Refused');return j})})}
  function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function day(ms){try{return new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
  function load(){at=Date.now();return Promise.all([post('data'),post('gifts').catch(function(){return {gifts:[]}})]).then(function(r){D=r[0];G=r[1].gifts||[]})}
  function show(){var q=inp.value.trim();out.textContent='';
    var sec=box.closest('section'),rows=sec?sec.querySelectorAll('tbody tr'):[];[].forEach.call(rows,function(tr){var t=tr.querySelector('span[title]');tr.style.display=!q||!t||t.title.indexOf(q)>=0?'':'none'});
    if(q.length<4)return;var p=mk('p',null,'Checking\u2026');out.appendChild(p);
    (D&&Date.now()-at<20000?Promise.resolve():load()).then(function(){out.textContent='';
      var subs=(D.subs||[]).filter(function(x){return String(x.wallet).indexOf(q)>=0}),pays=(D.payments||[]).filter(function(x){return String(x.wallet).indexOf(q)>=0}),gifts=(G||[]).filter(function(x){return String(x.wallet).indexOf(q)>=0&&!x.revoked});
      if(!subs.length){var n=mk('p',null,'\u2716 Not subscribed here: this wallet has never paid or been gifted in this app.');n.style.cssText='margin:0;color:#FF8A8A;font-weight:700';out.appendChild(n);return}
      subs.slice(0,5).forEach(function(x){var on=x.paid_until>Date.now(),l=mk('p',null,(on?'\u2714 Paid up until ':'\u2716 Ended on ')+day(x.paid_until)+' \u00B7 '+x.wallet);l.style.cssText='margin:0;font-weight:700;word-break:break-all;color:'+(on?'#3FCF5E':'#FF8A8A');out.appendChild(l);
        var mine=pays.filter(function(y){return y.wallet===x.wallet}),gf=gifts.filter(function(y){return y.wallet===x.wallet});
        var d=mk('p',null,(mine.length?mine.length+' payment'+(mine.length===1?'':'s')+', last '+day(mine[0].at)+' ('+(mine[0].micro/1e6).toFixed(2)+' '+mine[0].token+')':'No payments')+' \u00B7 '+(gf.length?gf.length+' gift'+(gf.length===1?'':'s')+', last '+day(gf[0].at)+' ('+gf[0].days+' days)':'no gifts'));d.style.cssText='margin:0;font-size:11.5px;opacity:.85';out.appendChild(d)})
    }).catch(function(e){out.textContent='';out.appendChild(mk('p',null,'Could not check: '+e.message))})}
  function tick(){var a=document.querySelector('[data-mrs="admin"]');if(!a||a.offsetParent===null)return;var bd=null;[].forEach.call(a.querySelectorAll('section.mrs-s'),function(s){var h2=s.querySelector('.mrs-h h2');if(h2&&h2.textContent.trim()==='Subscribers')bd=s.querySelector('.mrs-bd')});if(!bd)return;
    if(!box){box=mk('div');box.style.cssText='display:flex;flex-direction:column;gap:4px;margin:0 0 8px';var l=mk('label',null,'Wallet search');l.style.cssText='font-size:12px;font-weight:700';inp=mk('input');inp.type='search';inp.placeholder='Paste a wallet address';inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('aria-label','Wallet search');inp.style.cssText='min-height:30px;padding:0 9px;font-size:12.5px;border-radius:8px;border:1px solid var(--mrs-line,rgba(255,210,63,.5));background:transparent;color:inherit;font-family:ui-monospace,Menlo,monospace';out=mk('div');out.setAttribute('role','status');out.style.cssText='display:flex;flex-direction:column;gap:2px;font-size:12.5px';l.appendChild(mk('br'));l.appendChild(inp);box.appendChild(l);box.appendChild(out);var t=0;inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(show,250)})}
    if(box.parentNode!==bd)bd.insertBefore(box,bd.firstChild);else if(inp.value.trim())[].forEach.call(bd.querySelectorAll('tbody tr'),function(tr){var s=tr.querySelector('span[title]');if(s&&s.title.indexOf(inp.value.trim())<0)tr.style.display='none'})}
  setInterval(tick,2000);setTimeout(tick,1200)})();

/* Second admin wallet: the Admin wallet card names only the first wallet, so the second one,
   set on the server, is listed under it. Owner only: the address comes from mrs/admin/data, which the server refuses to others. */
(function(){var got=null,busy=false;
  function tick(){var a=document.querySelector('[data-mrs="admin"]');if(!a||a.offsetParent===null)return;var two=a.querySelector('.mrs-two');var card=two&&two.children[1];if(!card||card.querySelector('[data-admin2]'))return;
    if(got===null){if(busy)return;busy=true;fetch('mrs/admin/data',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():{}}).then(function(j){got=(j&&j.admin2)||''}).catch(function(){got=''}).then(function(){busy=false;tick()});return}
    if(!got)return;var box=document.createElement('div');box.setAttribute('data-admin2','');box.style.cssText='margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.12)';
    var t=document.createElement('p');t.className='mrs-n';t.textContent='Second admin wallet';var w=document.createElement('p');w.className='mrs-ad';w.textContent=got;w.style.wordBreak='break-all';
    var n=document.createElement('p');n.className='mrs-n';n.textContent='Also opens Admin. Set in the app\u2019s code, so Change above does not touch it. Only the first wallet can approve a receiving wallet.';
    box.appendChild(t);box.appendChild(w);box.appendChild(n);card.appendChild(box)}
  setInterval(tick,2000);setTimeout(tick,1200)})();
