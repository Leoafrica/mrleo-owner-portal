(() => {
  const SUPABASE_URL = 'https://boroytbohktoelzsaefh.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJvcm95dGJvaGt0b2VsenNhZWZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MjI0NTIsImV4cCI6MjExMTk5ODQ1Mn0.qHpdilygVCoOmXaRyAk61sK9JGjlRofgsfJL2xQGpFg';
  const API_URL = SUPABASE_URL + '/functions/v1/owner-portal-api';
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const $ = id => document.getElementById(id);
  const loginView = $('login-view'), dashboardView = $('dashboard-view');
  const setError = (id, message) => { $(id).textContent = message || ''; };
  const showLogin = () => { loginView.hidden = false; dashboardView.hidden = true; };
  const showDashboard = () => { loginView.hidden = true; dashboardView.hidden = false; };

  const countryAliases = {
    'nigeria':'NG','united states':'US','usa':'US','united kingdom':'GB','uk':'GB',
    'ghana':'GH','kenya':'KE','south africa':'ZA','india':'IN','canada':'CA',
    'australia':'AU','germany':'DE','france':'FR','spain':'ES','italy':'IT',
    'netherlands':'NL','philippines':'PH','indonesia':'ID','pakistan':'PK',
    'bangladesh':'BD','turkey':'TR','brazil':'BR','mexico':'MX','china':'CN',
    'japan':'JP','singapore':'SG','united arab emirates':'AE','uae':'AE',
    'egypt':'EG','cameroon':'CM','ivory coast':'CI','cote d’ivoire':'CI',
    "cote d'ivoire":'CI','tanzania':'TZ','uganda':'UG','rwanda':'RW',
    'senegal':'SN','morocco':'MA','ethiopia':'ET'
  };
  function countryFlag(code, name) {
    let value = String(code || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(value)) value = countryAliases[String(name || '').trim().toLowerCase()] || '';
    if (!/^[A-Z]{2}$/.test(value)) return '<span class="flag-fallback" aria-label="Flag unavailable">🌐</span>';
    const lower = value.toLowerCase();
    return '<img class="country-flag-image" src="https://flagcdn.com/w80/'+lower+'.png" alt="'+escapeText(String(name || value))+' flag" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;flag-fallback&quot;>🌐</span>\'">';
  }
  const appLogos = {
    facebook:['facebook','0866FF'], whatsapp:['whatsapp','25D366'],
    tiktok:['tiktok','111111'], telegram:['telegram','26A5E4'],
    instagram:['instagram','E4405F'], wechat:['wechat','07C160'],
    google:['google','4285F4'], youtube:['youtube','FF0033'],
    twitter:['x','111111'], x:['x','111111'], snapchat:['snapchat','F5C400'],
    discord:['discord','5865F2'], signal:['signal','3A76F0'],
    viber:['viber','7360F2'], line:['line','06C755'],
    messenger:['messenger','0866FF'], spotify:['spotify','1DB954'],
    netflix:['netflix','E50914']
  };
  const appAliases = {'facebook messenger':'messenger','twitter / x':'x','x (twitter)':'x','tik tok':'tiktok'};
  function appShortLabel(name) {
    const words = String(name || 'App').trim().split(/\\s+/).filter(Boolean);
    const label = words.length > 1 ? words.slice(0,2).map(word => word.charAt(0)).join('') : (words[0] || 'App').slice(0,2);
    return escapeText(label.toUpperCase());
  }
  function appLogo(name) {
    const key = String(name || '').trim().toLowerCase();
    const normalized = appAliases[key] || key;
    const entry = appLogos[normalized];
    const shortLabel = appShortLabel(name);
    if (!entry) return '<span class="app-logo-text" aria-label="'+escapeText(String(name || 'App'))+'">'+shortLabel+'</span>';
    const [slug,color] = entry;
    return '<span class="app-logo-wrap"><img class="app-logo" src="https://cdn.simpleicons.org/'+slug+'/'+color+'" alt="'+escapeText(String(name || 'App'))+' logo" loading="lazy" onerror="this.parentElement.classList.add(\'icon-failed\')"><span class="app-logo-fallback" aria-hidden="true">'+shortLabel+'</span></span>';
  }
  function renderAnalytics(analytics = {}) {
    const countries = analytics.countries || [];
    const apps = analytics.apps || [];
    $('country-performance').innerHTML = countries.length ? countries.slice(0,10).map((item,i) =>
      '<div class="analytics-item country-analytics-item"><span class="country-flag" aria-hidden="true">'+countryFlag(item.country_code,item.country_name)+'</span><div class="analytics-copy"><b>'+(i+1)+'. '+escapeText(item.country_name)+'</b><span>'+Number(item.uses_30d||0)+' activity events · '+Number(item.apps||0)+' apps</span></div></div>'
    ).join('') : '<div class="muted">No country activity recorded yet.</div>';
    $('app-performance').innerHTML = apps.length ? apps.slice(0,10).map((item,i) =>
      '<div class="analytics-item app-analytics-item">'+appLogo(item.app)+'<div class="analytics-copy"><b>'+(i+1)+'. '+escapeText(item.app)+'</b><span>'+Number(item.uses_30d||0)+' activity events</span></div></div>'
    ).join('') : '<div class="muted">No app activity recorded yet.</div>';
    const controls = analytics.countryControls || countries;
    $('country-controls').innerHTML = controls.length ? controls.map(item =>
      '<div class="country-control-row"><div class="country-control-identity"><span class="country-flag" aria-hidden="true">'+countryFlag(item.country_code,item.country_name)+'</span><div><b>'+escapeText(item.country_name)+'</b><span>'+Number(item.range_count||0)+' ranges · '+Number(item.uses_30d||0)+' recent events</span></div></div><button class="country-toggle '+(item.enabled?'enabled':'disabled')+'" data-country="'+escapeText(item.country_code)+'" data-name="'+escapeText(item.country_name)+'" data-enabled="'+String(item.enabled)+'">'+(item.enabled?'Accepting':'Stopped')+'</button></div>'
    ).join('') : '<div class="muted">No country ranges were returned by the provider.</div>';
  }
  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }

  async function loadDashboard(session) {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: 'Bearer ' + session.access_token },
      body: JSON.stringify({ action: 'overview' })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.error || 'Unable to load owner dashboard.');
    $('owner-name').textContent = data.owner.name || 'Owner';
    $('owner-email').textContent = data.owner.email || '';
    const stats = data.stats || {};
    $('users-count').textContent = stats.registeredUsers ?? 0;
    $('numbers-count').textContent = stats.assignedNumbers ?? 0;
    $('transactions-count').textContent = stats.walletTransactions ?? 0;
    $('withdrawals-count').textContent = stats.pendingWithdrawals ?? 0;
    $('admins-count').textContent = stats.administrators ?? 0;
    $('keys-count').textContent = stats.activeApiKeys ?? 0;
    renderAnalytics(data.analytics || {});
    try { await loadSubadmins(); } catch(error) { $('subadmin-status').textContent=error.message || 'Unable to load subadmin accounts.'; }
    try { await loadAgents(); } catch(error) { $('agent-status').textContent=error.message || 'Unable to load agent accounts.'; }
    try { await loadAssignmentOptions(); } catch(error) { $('assignment-status').textContent=error.message || 'Unable to load assignment options.'; }
    showOwnerPage('dashboard-home');
  }
  async function loadSubadmins() {
    const {data:{session}} = await client.auth.getSession();
    if (!session) throw new Error('Your session has expired. Please sign in again.');
    const response = await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'listSubadmins'})});
    const data = await response.json().catch(()=>({}));
    if(!response.ok || !data.ok) throw new Error(data.error || 'Unable to load subadmins.');
    const rows = data.subadmins || [];
    $('subadmin-count').textContent = String(rows.length);
    $('subadmin-list').innerHTML = rows.length ? rows.map(item =>
      '<div class="subadmin-row"><div><b>'+escapeText(item.email)+'</b><span>Subadmin · Added '+(item.created_at ? new Date(item.created_at).toLocaleDateString() : 'date unavailable')+'</span></div><button type="button" class="remove-subadmin" data-email="'+escapeText(item.email)+'">Remove access</button></div>'
    ).join('') : '<div class="empty-state">No subadmin accounts have been added.</div>';
  }
  async function loadAssignmentOptions() {
    const data = await ownerAction({action:'listAgentCustomers'});
    const customers = data.customers || [];
    const agents = (data.agents || []).filter(item => item.status === 'active');
    $('assignment-customer').innerHTML = '<option value="">Select a customer</option>' + customers.map(item =>
      '<option value="'+escapeText(item.id)+'" data-agent="'+escapeText(item.agent_id||'')+'">'+escapeText(item.full_name||'Customer')+' · '+escapeText(item.email||'')+'</option>'
    ).join('');
    $('assignment-agent').innerHTML = '<option value="">Select an active agent</option>' + agents.map(item =>
      '<option value="'+escapeText(item.id)+'">'+escapeText(item.full_name)+' · '+escapeText(item.email)+'</option>'
    ).join('');
  }
  $('reassign-customer-button').addEventListener('click', async () => {
    const user_id=$('assignment-customer').value, agent_id=$('assignment-agent').value;
    if(!user_id || !agent_id) { $('assignment-status').textContent='Select both a customer and an active agent.'; return; }
    const button=$('reassign-customer-button'); button.disabled=true; $('assignment-status').textContent='Updating customer assignment…';
    try {
      await ownerAction({action:'reassignCustomer',user_id,agent_id});
      $('assignment-status').textContent='Customer successfully reassigned.';
      await loadAssignmentOptions();
    } catch(error) { $('assignment-status').textContent=error.message || 'Unable to reassign customer.'; }
    finally { button.disabled=false; }
  });
  async function loadAgents() {
    const data = await ownerAction({action:'listAgents'});
    const rows = data.agents || [];
    $('agent-count').textContent = String(rows.length);
    $('agents-count').textContent = String(rows.length);
    $('agent-list').innerHTML = rows.length ? rows.map(item =>
      '<div class="subadmin-row agent-row"><div><b>'+escapeText(item.full_name)+'</b><span>'+escapeText(item.email)+' · '+Number(item.customer_count||0)+' customers · '+(item.auth_user_id?'Portal activated':'Not activated')+'</span></div><button type="button" class="remove-subadmin agent-status-toggle" data-agent-id="'+escapeText(item.id)+'" data-status="'+escapeText(item.status)+'">'+(item.status==='active'?'Suspend':'Activate')+'</button></div>'
    ).join('') : '<div class="empty-state">No agents have been registered yet.</div>';
  }
  async function ownerAction(payload) {
    const {data:{session}} = await client.auth.getSession();
    if(!session) throw new Error('Your session has expired. Please sign in again.');
    const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify(payload)});
    const data=await response.json().catch(()=>({}));
    if(!response.ok || !data.ok) throw new Error(data.error || 'The action could not be completed.');
    return data;
  }
  let activeSessionUserId = null;
  async function enter(session) {
    if (!session?.user?.id || activeSessionUserId === session.user.id) return;
    activeSessionUserId = session.user.id;
    setError('login-error', '');
    showDashboard();
    try { await loadDashboard(session); }
    catch (error) {
      activeSessionUserId = null;
      showLogin();
      setError('login-error', error.message || 'Access denied.');
      if (/owner access/i.test(error.message || '')) await client.auth.signOut();
    }
  }
  $('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('login-button'); button.disabled = true; button.textContent = 'Signing in…';
    setError('login-error', '');
    try {
      const { data, error } = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
      if (error) throw error;
      await enter(data.session);
    } catch (error) { setError('login-error', error.message || 'Sign-in failed.'); }
    finally { button.disabled = false; button.textContent = 'Sign in securely'; }
  });
  $('google-button').addEventListener('click', async () => {
    setError('login-error', '');
    const { error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
    if (error) setError('login-error', error.message);
  });
  $('agent-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button=$('add-agent-button');
    const full_name=$('agent-name').value.trim();
    const email=$('agent-email').value.trim().toLowerCase();
    button.disabled=true; $('agent-status').textContent='Registering agent…';
    try {
      await ownerAction({action:'createAgent',full_name,email});
      $('agent-name').value=''; $('agent-email').value='';
      $('agent-status').textContent='Agent registered. They can activate their account using this email.';
      await loadAgents();
    } catch(error) { $('agent-status').textContent=error.message || 'Unable to register agent.'; }
    finally { button.disabled=false; }
  });
  $('agent-list').addEventListener('click', async event => {
    const button=event.target.closest('[data-agent-id]');
    if(!button) return;
    const next=button.dataset.status==='active'?'suspended':'active';
    button.disabled=true; $('agent-status').textContent='Updating agent access…';
    try {
      await ownerAction({action:'setAgentStatus',agent_id:button.dataset.agentId,status:next});
      $('agent-status').textContent=next==='active'?'Agent access activated.':'Agent access suspended.';
      await loadAgents();
    } catch(error) { $('agent-status').textContent=error.message || 'Unable to update agent access.'; button.disabled=false; }
  });
  $('subadmin-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button=$('add-subadmin-button'), email=$('subadmin-email').value.trim().toLowerCase();
    button.disabled=true; $('subadmin-status').textContent='Adding subadmin…';
    try { await ownerAction({action:'addSubadmin',email}); $('subadmin-email').value=''; $('subadmin-status').textContent='Subadmin access added for '+email+'.'; await loadSubadmins(); }
    catch(error) { $('subadmin-status').textContent=error.message || 'Unable to add subadmin.'; }
    finally { button.disabled=false; }
  });
  $('subadmin-list').addEventListener('click', async event => {
    const button=event.target.closest('[data-email]');
    if(!button) return;
    const email=button.dataset.email;
    if(!confirm('Remove subadmin access for '+email+'?')) return;
    button.disabled=true; $('subadmin-status').textContent='Removing subadmin access…';
    try { await ownerAction({action:'removeSubadmin',email}); $('subadmin-status').textContent='Subadmin access removed for '+email+'.'; await loadSubadmins(); }
    catch(error) { $('subadmin-status').textContent=error.message || 'Unable to remove subadmin.'; button.disabled=false; }
  });
  function showOwnerPage(targetId) {
    const welcome = document.querySelector('.welcome');
    const stats = document.querySelector('.stats-grid');
    const countries = $('country-performance-card');
    const apps = $('app-performance-card');
    const management = $('management-panel');
    const controls = $('country-controls-panel');
    [welcome, stats, countries, apps, management, controls].forEach(node => { if (node) node.hidden = true; });
    ['customers-panel','withdrawals-panel','agent-payouts-panel','numbers-panel','keys-panel','wallet-ledger-panel','announcements-panel'].forEach(id => { if($(id)) $(id).hidden=true; });

    if (targetId === 'dashboard-home') {
      welcome.hidden = false;
      stats.hidden = false;
    } else if (targetId === 'country-performance-card') {
      countries.hidden = false;
    } else if (targetId === 'app-performance-card') {
      apps.hidden = false;
    } else if (targetId === 'management-panel') {
      management.hidden = false;
    } else if (targetId === 'country-controls-panel') {
      controls.hidden = false;
    } else if (['customers-panel','withdrawals-panel','agent-payouts-panel','numbers-panel','keys-panel','wallet-ledger-panel','announcements-panel'].includes(targetId)) {
      $(targetId).hidden = false;
    }
    ownerDrawer.querySelectorAll('nav [data-target]').forEach(item => {
      const active = item.dataset.target === targetId;
      item.classList.toggle('active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function loadOwnerModule(target) {
    const listId={'customers-panel':'customers-list','withdrawals-panel':'withdrawals-list','agent-payouts-panel':'agent-payouts-list','numbers-panel':'numbers-list','keys-panel':'keys-list','wallet-ledger-panel':'wallet-ledger-list','announcements-panel':'announcements-list'}[target];
    if(!listId) return;
    const list=$(listId); list.textContent='Loading…';
    try {
      if(target==='customers-panel'){
        const d=await ownerAction({action:'listCustomers'});
        list.innerHTML=(d.customers||[]).map(p=>'<article class="owner-row"><div><b>'+escapeText(p.full_name||'Customer')+'</b><span>'+escapeText(p.email||'')+' · @'+escapeText(p.username||'—')+'</span><span>Wallet: ₦'+Number(p.wallet_balance||0).toLocaleString()+' · '+(p.access_suspended?'Suspended':'Active')+'</span></div><div class="owner-actions"><button data-customer-edit="'+p.id+'" data-customer-name="'+escapeText(p.full_name||'')+'" data-customer-username="'+escapeText(p.username||'')+'" data-customer-phone="'+escapeText(p.phone_number||'')+'" data-customer-country="'+escapeText(p.country_code||'')+'">Edit profile</button><button data-customer-suspend="'+p.id+'" data-suspended="'+p.access_suspended+'">'+(p.access_suspended?'Reactivate':'Suspend')+'</button><button data-wallet-user="'+p.id+'">Adjust wallet</button></div></article>').join('')||'<p class="muted">No customers found.</p>';
      } else if(target==='withdrawals-panel'){
        const d=await ownerAction({action:'listWithdrawals'});
        list.innerHTML=(d.withdrawals||[]).map(w=>{const usd=Number(w.payout_details?.amount_usd||w.amount_usd||0);const wallet=w.payout_details?.wallet_address||w.payout_details?.address||'';const payoutInfo=w.method==='binance_bep20'?'USDT BEP20 wallet: '+(wallet||'Wallet address unavailable'):'Legacy payout: '+JSON.stringify(w.payout_details||{});return '<article class="owner-row"><div><b>'+String.fromCharCode(36)+usd.toFixed(2)+' USD · '+escapeText(w.status)+'</b><span>'+escapeText(w.customer?.full_name||w.customer?.email||w.user_id)+' · Customer payout</span><span>'+escapeText(payoutInfo)+'</span><span>Wallet debit: ₦'+Number(w.amount||0).toLocaleString()+' · '+new Date(w.created_at).toLocaleString()+'</span></div><div class="owner-actions">'+(w.status==='pending'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="approved">Approve</button><button data-withdraw-id="'+w.id+'" data-withdraw-status="rejected">Reject</button>':'')+(w.status==='approved'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="paid">Mark paid</button>':'')+'</div></article>';}).join('')||'<p class="muted">No withdrawal requests found.</p>';
      } else if(target==='agent-payouts-panel'){
        const d=await ownerAction({action:'listAgentPayouts'});
        list.innerHTML=(d.payouts||[]).map(p=>'<article class="owner-row"><div><b>'+String.fromCharCode(36)+Number(p.amount_usd).toFixed(2)+' USD · '+escapeText(p.status)+'</b><span>'+escapeText(p.agent?.full_name||p.agent?.email||p.agent_id)+' · '+escapeText(p.agent?.email||'')+'</span><span>USDT BEP20 wallet: '+escapeText(p.payout_details)+'</span><span>'+new Date(p.created_at).toLocaleString()+(p.owner_note?' · Payment reference/note: '+escapeText(p.owner_note):'')+'</span></div><div class="owner-actions">'+(p.status==='pending'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="approved">Approve</button><button data-agent-payout="'+p.id+'" data-agent-payout-status="rejected">Reject</button>':'')+(p.status==='approved'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="paid">Mark paid</button>':'')+'</div></article>').join('')||'<p class="muted">No agent payout requests found.</p>';
      } else if(target==='numbers-panel'){
        const d=await ownerAction({action:'listAssignedNumbers'});
        list.innerHTML=(d.numbers||[]).map(n=>'<article class="owner-row"><div><b>'+escapeText(n.number)+'</b><span>'+escapeText(n.customer?.full_name||n.customer?.email||n.user_id)+' · '+escapeText(n.range)+'</span><span>'+new Date(n.created_at).toLocaleString()+'</span></div><div class="owner-actions"><button data-remove-number="'+n.id+'">Remove assignment</button></div></article>').join('')||'<p class="muted">No assigned numbers found.</p>';
      } else if(target==='wallet-ledger-panel'){
        const d=await ownerAction({action:'listWalletTransactions'});
        list.innerHTML=(d.transactions||[]).map(t=>'<article class="owner-row"><div><b>'+(Number(t.amount)<0?'−':'＋')+'₦'+Math.abs(Number(t.amount)).toLocaleString()+'</b><span>'+escapeText(t.reason||'Wallet transaction')+' · '+escapeText(t.user_id)+'</span><span>'+new Date(t.created_at).toLocaleString()+' · '+escapeText(t.number||'No number linked')+'</span></div></article>').join('')||'<p class="muted">No wallet transactions found.</p>';
      } else if(target==='keys-panel'){
        const d=await ownerAction({action:'listApiKeys'});
        list.innerHTML=(d.keys||[]).map(k=>'<article class="owner-row"><div><b>'+escapeText(k.name)+'</b><span>'+escapeText(k.key_prefix)+' · '+(k.revoked_at?'Revoked':'Active')+'</span><span>Owner user ID: '+escapeText(k.user_id)+' · Created '+new Date(k.created_at).toLocaleDateString()+'</span></div><div class="owner-actions">'+(!k.revoked_at?'<button data-revoke-key="'+k.id+'">Revoke key</button>':'')+'</div></article>').join('')||'<p class="muted">No API keys found.</p>';
      } else {
        const d=await ownerAction({action:'listAnnouncements'});
        list.innerHTML=(d.announcements||[]).map(a=>'<article class="owner-row"><div><b>'+escapeText(a.title)+'</b><span>'+(a.active?'Published':'Inactive')+' · '+new Date(a.created_at).toLocaleDateString()+'</span><span>'+escapeText(a.message)+'</span></div><div class="owner-actions"><button data-delete-announcement="'+a.id+'">Delete</button></div></article>').join('')||'<p class="muted">No announcements yet.</p>';
      }
    } catch(error){list.textContent=error.message||'Unable to load this section.';}
  }
  document.querySelectorAll('[data-target]').forEach(button=>button.addEventListener('click',()=>{
    showOwnerPage(button.dataset.target);
    loadOwnerModule(button.dataset.target);
    closeOwnerMenu();
  }));
  document.querySelector('#dashboard-view').addEventListener('click',async event=>{
    const b=event.target.closest('button'); if(!b)return;
    try{
      if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerSuspend){const suspended=b.dataset.suspended!=='true';if(!confirm((suspended?'Suspend':'Reactivate')+' this customer?'))return;b.disabled=true;await ownerAction({action:'setCustomerAccess',user_id:b.dataset.customerSuspend,suspended});await loadOwnerModule('customers-panel');}
      else if(b.dataset.walletUser){const raw=prompt('Enter wallet adjustment in NGN. Use a negative amount to debit.');if(raw===null)return;const amount=Number(raw);const reason=prompt('Reason for this wallet adjustment:');if(reason===null)return;await ownerAction({action:'adjustWallet',user_id:b.dataset.walletUser,amount,reason});alert('Wallet adjustment recorded.');await loadOwnerModule('customers-panel');}
      else if(b.dataset.withdrawId){const status=b.dataset.withdrawStatus;if(!confirm('Set customer payout status to '+status+'?'))return;let admin_note='';if(status==='paid'){admin_note=prompt('Enter the USDT transaction hash or payment reference (required):')||'';if(admin_note.trim().length<4){alert('A valid payment reference is required before marking paid.');return;}}else{admin_note=prompt('Optional note for the customer:')||'';}await ownerAction({action:'reviewWithdrawal',withdrawal_id:b.dataset.withdrawId,status,admin_note});await loadOwnerModule('withdrawals-panel');}
      else if(b.dataset.agentPayout){const status=b.dataset.agentPayoutStatus;if(!confirm('Set agent payout status to '+status+'?'))return;let owner_note='';if(status==='paid'){owner_note=prompt('Enter the USDT transaction hash or payment reference (required):')||'';if(owner_note.trim().length<4){alert('A valid payment reference is required before marking paid.');return;}}else{owner_note=prompt('Optional note for the agent:')||'';}await ownerAction({action:'reviewAgentPayout',payout_id:b.dataset.agentPayout,status,owner_note});await loadOwnerModule('agent-payouts-panel');}
      else if(b.dataset.removeNumber){if(!confirm('Remove this assigned number?'))return;await ownerAction({action:'removeAssignedNumber',number_id:b.dataset.removeNumber});await loadOwnerModule('numbers-panel');}
      else if(b.dataset.revokeKey){if(!confirm('Revoke this API key immediately?'))return;await ownerAction({action:'revokeApiKey',key_id:b.dataset.revokeKey});await loadOwnerModule('keys-panel');}
      else if(b.dataset.deleteAnnouncement){if(!confirm('Delete this announcement?'))return;await ownerAction({action:'deleteAnnouncement',id:b.dataset.deleteAnnouncement});await loadOwnerModule('announcements-panel');}
    }catch(error){alert(error.message||'Action could not be completed.');}
  });
  $('owner-announcement-form').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;
    try{await ownerAction({action:'saveAnnouncement',title:$('owner-announcement-title').value,message:$('owner-announcement-message').value,active:true});event.currentTarget.reset();$('announcements-status').textContent='Announcement published.';await loadOwnerModule('announcements-panel');}
    catch(error){$('announcements-status').textContent=error.message||'Unable to publish announcement.';}
    finally{button.disabled=false;}
  });
  $('country-controls').addEventListener('click', async event => {
    const button=event.target.closest('[data-country]');
    if(!button) return;
    const next=button.dataset.enabled!=='true';
    button.disabled=true;
    $('country-action-status').textContent='Saving country setting…';
    try {
      const {data:{session}}=await client.auth.getSession();
      if(!session) throw new Error('Your session has expired. Please sign in again.');
      const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'setCountryAvailability',country_code:button.dataset.country,country_name:button.dataset.name,enabled:next})});
      const result=await response.json();
      if(!response.ok||!result.ok) throw new Error(result.error||'Unable to save setting.');
      button.dataset.enabled=String(next);button.textContent=next?'Accepting':'Stopped';button.classList.toggle('enabled',next);button.classList.toggle('disabled',!next);
      $('country-action-status').textContent=button.dataset.name+(next?' is accepting new numbers.':' has stopped accepting new numbers.');
    } catch(error) {$('country-action-status').textContent=error.message||'Unable to save country setting.';}
    finally {button.disabled=false;}
  });
  const ownerDrawer=$('owner-drawer'), ownerBackdrop=$('owner-menu-backdrop'), ownerToggle=$('owner-menu-toggle');
  function closeOwnerMenu(){ownerDrawer.classList.remove('open');ownerBackdrop.classList.remove('show');ownerToggle.setAttribute('aria-expanded','false');}
  ownerToggle.addEventListener('click',()=>{ownerDrawer.classList.toggle('open');ownerBackdrop.classList.toggle('show');ownerToggle.setAttribute('aria-expanded',String(ownerDrawer.classList.contains('open')));});
  ownerBackdrop.addEventListener('click',closeOwnerMenu);$('owner-menu-close').addEventListener('click',closeOwnerMenu);

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showLogin(); });
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) enter(session);
    if (event === 'SIGNED_OUT') { activeSessionUserId = null; showLogin(); }
  });
  client.auth.getSession().then(({ data }) => data.session ? enter(data.session) : showLogin());
})();+usd.toFixed(2)+' USD · '+escapeText(w.status)+'</b><span>'+escapeText(w.customer?.full_name||w.customer?.email||w.user_id)+' · Customer payout</span><span>'+escapeText(payoutInfo)+'</span><span>Wallet debit: ₦'+Number(w.amount||0).toLocaleString()+' · '+new Date(w.created_at).toLocaleString()+'</span></div><div class="owner-actions">'+(w.status==='pending'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="approved">Approve</button><button data-withdraw-id="'+w.id+'" data-withdraw-status="rejected">Reject</button>':'')+(w.status==='approved'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="paid">Mark paid</button>':'')+'</div></article>';}).join('')||'<p class="muted">No withdrawal requests found.</p>';
      } else if(target==='agent-payouts-panel'){
        const d=await ownerAction({action:'listAgentPayouts'});
        list.innerHTML=(d.payouts||[]).map(p=>'<article class="owner-row"><div><b>'+String.fromCharCode(36)+Number(p.amount_usd).toFixed(2)+' USD · '+escapeText(p.status)+'</b><span>'+escapeText(p.agent?.full_name||p.agent?.email||p.agent_id)+' · '+escapeText(p.agent?.email||'')+'</span><span>USDT BEP20 wallet: '+escapeText(p.payout_details)+'</span><span>'+new Date(p.created_at).toLocaleString()+(p.owner_note?' · Payment reference/note: '+escapeText(p.owner_note):'')+'</span></div><div class="owner-actions">'+(p.status==='pending'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="approved">Approve</button><button data-agent-payout="'+p.id+'" data-agent-payout-status="rejected">Reject</button>':'')+(p.status==='approved'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="paid">Mark paid</button>':'')+'</div></article>').join('')||'<p class="muted">No agent payout requests found.</p>';
      } else if(target==='numbers-panel'){
        const d=await ownerAction({action:'listAssignedNumbers'});
        list.innerHTML=(d.numbers||[]).map(n=>'<article class="owner-row"><div><b>'+escapeText(n.number)+'</b><span>'+escapeText(n.customer?.full_name||n.customer?.email||n.user_id)+' · '+escapeText(n.range)+'</span><span>'+new Date(n.created_at).toLocaleString()+'</span></div><div class="owner-actions"><button data-remove-number="'+n.id+'">Remove assignment</button></div></article>').join('')||'<p class="muted">No assigned numbers found.</p>';
      } else if(target==='wallet-ledger-panel'){
        const d=await ownerAction({action:'listWalletTransactions'});
        list.innerHTML=(d.transactions||[]).map(t=>'<article class="owner-row"><div><b>'+(Number(t.amount)<0?'−':'＋')+'₦'+Math.abs(Number(t.amount)).toLocaleString()+'</b><span>'+escapeText(t.reason||'Wallet transaction')+' · '+escapeText(t.user_id)+'</span><span>'+new Date(t.created_at).toLocaleString()+' · '+escapeText(t.number||'No number linked')+'</span></div></article>').join('')||'<p class="muted">No wallet transactions found.</p>';
      } else if(target==='keys-panel'){
        const d=await ownerAction({action:'listApiKeys'});
        list.innerHTML=(d.keys||[]).map(k=>'<article class="owner-row"><div><b>'+escapeText(k.name)+'</b><span>'+escapeText(k.key_prefix)+' · '+(k.revoked_at?'Revoked':'Active')+'</span><span>Owner user ID: '+escapeText(k.user_id)+' · Created '+new Date(k.created_at).toLocaleDateString()+'</span></div><div class="owner-actions">'+(!k.revoked_at?'<button data-revoke-key="'+k.id+'">Revoke key</button>':'')+'</div></article>').join('')||'<p class="muted">No API keys found.</p>';
      } else {
        const d=await ownerAction({action:'listAnnouncements'});
        list.innerHTML=(d.announcements||[]).map(a=>'<article class="owner-row"><div><b>'+escapeText(a.title)+'</b><span>'+(a.active?'Published':'Inactive')+' · '+new Date(a.created_at).toLocaleDateString()+'</span><span>'+escapeText(a.message)+'</span></div><div class="owner-actions"><button data-delete-announcement="'+a.id+'">Delete</button></div></article>').join('')||'<p class="muted">No announcements yet.</p>';
      }
    } catch(error){list.textContent=error.message||'Unable to load this section.';}
  }
  document.querySelectorAll('[data-target]').forEach(button=>button.addEventListener('click',()=>{
    showOwnerPage(button.dataset.target);
    loadOwnerModule(button.dataset.target);
    closeOwnerMenu();
  }));
  document.querySelector('#dashboard-view').addEventListener('click',async event=>{
    const b=event.target.closest('button'); if(!b)return;
    try{
      if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerSuspend){const suspended=b.dataset.suspended!=='true';if(!confirm((suspended?'Suspend':'Reactivate')+' this customer?'))return;b.disabled=true;await ownerAction({action:'setCustomerAccess',user_id:b.dataset.customerSuspend,suspended});await loadOwnerModule('customers-panel');}
      else if(b.dataset.walletUser){const raw=prompt('Enter wallet adjustment in NGN. Use a negative amount to debit.');if(raw===null)return;const amount=Number(raw);const reason=prompt('Reason for this wallet adjustment:');if(reason===null)return;await ownerAction({action:'adjustWallet',user_id:b.dataset.walletUser,amount,reason});alert('Wallet adjustment recorded.');await loadOwnerModule('customers-panel');}
      else if(b.dataset.withdrawId){const status=b.dataset.withdrawStatus;if(!confirm('Set withdrawal status to '+status+'?'))return;const admin_note=prompt('Optional note for the customer:')||'';await ownerAction({action:'reviewWithdrawal',withdrawal_id:b.dataset.withdrawId,status,admin_note});await loadOwnerModule('withdrawals-panel');}
      else if(b.dataset.removeNumber){if(!confirm('Remove this assigned number?'))return;await ownerAction({action:'removeAssignedNumber',number_id:b.dataset.removeNumber});await loadOwnerModule('numbers-panel');}
      else if(b.dataset.revokeKey){if(!confirm('Revoke this API key immediately?'))return;await ownerAction({action:'revokeApiKey',key_id:b.dataset.revokeKey});await loadOwnerModule('keys-panel');}
      else if(b.dataset.deleteAnnouncement){if(!confirm('Delete this announcement?'))return;await ownerAction({action:'deleteAnnouncement',id:b.dataset.deleteAnnouncement});await loadOwnerModule('announcements-panel');}
    }catch(error){alert(error.message||'Action could not be completed.');}
  });
  $('owner-announcement-form').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;
    try{await ownerAction({action:'saveAnnouncement',title:$('owner-announcement-title').value,message:$('owner-announcement-message').value,active:true});event.currentTarget.reset();$('announcements-status').textContent='Announcement published.';await loadOwnerModule('announcements-panel');}
    catch(error){$('announcements-status').textContent=error.message||'Unable to publish announcement.';}
    finally{button.disabled=false;}
  });
  $('country-controls').addEventListener('click', async event => {
    const button=event.target.closest('[data-country]');
    if(!button) return;
    const next=button.dataset.enabled!=='true';
    button.disabled=true;
    $('country-action-status').textContent='Saving country setting…';
    try {
      const {data:{session}}=await client.auth.getSession();
      if(!session) throw new Error('Your session has expired. Please sign in again.');
      const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'setCountryAvailability',country_code:button.dataset.country,country_name:button.dataset.name,enabled:next})});
      const result=await response.json();
      if(!response.ok||!result.ok) throw new Error(result.error||'Unable to save setting.');
      button.dataset.enabled=String(next);button.textContent=next?'Accepting':'Stopped';button.classList.toggle('enabled',next);button.classList.toggle('disabled',!next);
      $('country-action-status').textContent=button.dataset.name+(next?' is accepting new numbers.':' has stopped accepting new numbers.');
    } catch(error) {$('country-action-status').textContent=error.message||'Unable to save country setting.';}
    finally {button.disabled=false;}
  });
  const ownerDrawer=$('owner-drawer'), ownerBackdrop=$('owner-menu-backdrop'), ownerToggle=$('owner-menu-toggle');
  function closeOwnerMenu(){ownerDrawer.classList.remove('open');ownerBackdrop.classList.remove('show');ownerToggle.setAttribute('aria-expanded','false');}
  ownerToggle.addEventListener('click',()=>{ownerDrawer.classList.toggle('open');ownerBackdrop.classList.toggle('show');ownerToggle.setAttribute('aria-expanded',String(ownerDrawer.classList.contains('open')));});
  ownerBackdrop.addEventListener('click',closeOwnerMenu);$('owner-menu-close').addEventListener('click',closeOwnerMenu);

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showLogin(); });
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) enter(session);
    if (event === 'SIGNED_OUT') { activeSessionUserId = null; showLogin(); }
  });
  client.auth.getSession().then(({ data }) => data.session ? enter(data.session) : showLogin());
})();+Number(p.amount_usd).toFixed(2)+' USD · '+escapeText(p.status)+'</b><span>'+escapeText(p.agent?.full_name||p.agent?.email||p.agent_id)+' · '+escapeText(p.agent?.email||'')+'</span><span>USDT BEP20 wallet: '+escapeText(String(p.payout_details||'').replace(/^USDT BEP20:\\s*/i,''))+'</span><span>'+new Date(p.created_at).toLocaleString()+(p.owner_note?' · Payment reference/note: '+escapeText(p.owner_note):'')+'</span></div><div class="owner-actions">'+(p.status==='pending'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="approved">Approve</button><button data-agent-payout="'+p.id+'" data-agent-payout-status="rejected">Reject</button>':'')+(p.status==='approved'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="paid">Mark paid</button>':'')+'</div></article>').join('')||'<p class="muted">No agent payout requests found.</p>';
      } else if(target==='numbers-panel'){
        const d=await ownerAction({action:'listAssignedNumbers'});
        list.innerHTML=(d.numbers||[]).map(n=>'<article class="owner-row"><div><b>'+escapeText(n.number)+'</b><span>'+escapeText(n.customer?.full_name||n.customer?.email||n.user_id)+' · '+escapeText(n.range)+'</span><span>'+new Date(n.created_at).toLocaleString()+'</span></div><div class="owner-actions"><button data-remove-number="'+n.id+'">Remove assignment</button></div></article>').join('')||'<p class="muted">No assigned numbers found.</p>';
      } else if(target==='wallet-ledger-panel'){
        const d=await ownerAction({action:'listWalletTransactions'});
        list.innerHTML=(d.transactions||[]).map(t=>'<article class="owner-row"><div><b>'+(Number(t.amount)<0?'−':'＋')+'₦'+Math.abs(Number(t.amount)).toLocaleString()+'</b><span>'+escapeText(t.reason||'Wallet transaction')+' · '+escapeText(t.user_id)+'</span><span>'+new Date(t.created_at).toLocaleString()+' · '+escapeText(t.number||'No number linked')+'</span></div></article>').join('')||'<p class="muted">No wallet transactions found.</p>';
      } else if(target==='keys-panel'){
        const d=await ownerAction({action:'listApiKeys'});
        list.innerHTML=(d.keys||[]).map(k=>'<article class="owner-row"><div><b>'+escapeText(k.name)+'</b><span>'+escapeText(k.key_prefix)+' · '+(k.revoked_at?'Revoked':'Active')+'</span><span>Owner user ID: '+escapeText(k.user_id)+' · Created '+new Date(k.created_at).toLocaleDateString()+'</span></div><div class="owner-actions">'+(!k.revoked_at?'<button data-revoke-key="'+k.id+'">Revoke key</button>':'')+'</div></article>').join('')||'<p class="muted">No API keys found.</p>';
      } else {
        const d=await ownerAction({action:'listAnnouncements'});
        list.innerHTML=(d.announcements||[]).map(a=>'<article class="owner-row"><div><b>'+escapeText(a.title)+'</b><span>'+(a.active?'Published':'Inactive')+' · '+new Date(a.created_at).toLocaleDateString()+'</span><span>'+escapeText(a.message)+'</span></div><div class="owner-actions"><button data-delete-announcement="'+a.id+'">Delete</button></div></article>').join('')||'<p class="muted">No announcements yet.</p>';
      }
    } catch(error){list.textContent=error.message||'Unable to load this section.';}
  }
  document.querySelectorAll('[data-target]').forEach(button=>button.addEventListener('click',()=>{
    showOwnerPage(button.dataset.target);
    loadOwnerModule(button.dataset.target);
    closeOwnerMenu();
  }));
  document.querySelector('#dashboard-view').addEventListener('click',async event=>{
    const b=event.target.closest('button'); if(!b)return;
    try{
      if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerSuspend){const suspended=b.dataset.suspended!=='true';if(!confirm((suspended?'Suspend':'Reactivate')+' this customer?'))return;b.disabled=true;await ownerAction({action:'setCustomerAccess',user_id:b.dataset.customerSuspend,suspended});await loadOwnerModule('customers-panel');}
      else if(b.dataset.walletUser){const raw=prompt('Enter wallet adjustment in NGN. Use a negative amount to debit.');if(raw===null)return;const amount=Number(raw);const reason=prompt('Reason for this wallet adjustment:');if(reason===null)return;await ownerAction({action:'adjustWallet',user_id:b.dataset.walletUser,amount,reason});alert('Wallet adjustment recorded.');await loadOwnerModule('customers-panel');}
      else if(b.dataset.withdrawId){const status=b.dataset.withdrawStatus;if(!confirm('Set withdrawal status to '+status+'?'))return;const admin_note=prompt('Optional note for the customer:')||'';await ownerAction({action:'reviewWithdrawal',withdrawal_id:b.dataset.withdrawId,status,admin_note});await loadOwnerModule('withdrawals-panel');}
      else if(b.dataset.removeNumber){if(!confirm('Remove this assigned number?'))return;await ownerAction({action:'removeAssignedNumber',number_id:b.dataset.removeNumber});await loadOwnerModule('numbers-panel');}
      else if(b.dataset.revokeKey){if(!confirm('Revoke this API key immediately?'))return;await ownerAction({action:'revokeApiKey',key_id:b.dataset.revokeKey});await loadOwnerModule('keys-panel');}
      else if(b.dataset.deleteAnnouncement){if(!confirm('Delete this announcement?'))return;await ownerAction({action:'deleteAnnouncement',id:b.dataset.deleteAnnouncement});await loadOwnerModule('announcements-panel');}
    }catch(error){alert(error.message||'Action could not be completed.');}
  });
  $('owner-announcement-form').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;
    try{await ownerAction({action:'saveAnnouncement',title:$('owner-announcement-title').value,message:$('owner-announcement-message').value,active:true});event.currentTarget.reset();$('announcements-status').textContent='Announcement published.';await loadOwnerModule('announcements-panel');}
    catch(error){$('announcements-status').textContent=error.message||'Unable to publish announcement.';}
    finally{button.disabled=false;}
  });
  $('country-controls').addEventListener('click', async event => {
    const button=event.target.closest('[data-country]');
    if(!button) return;
    const next=button.dataset.enabled!=='true';
    button.disabled=true;
    $('country-action-status').textContent='Saving country setting…';
    try {
      const {data:{session}}=await client.auth.getSession();
      if(!session) throw new Error('Your session has expired. Please sign in again.');
      const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'setCountryAvailability',country_code:button.dataset.country,country_name:button.dataset.name,enabled:next})});
      const result=await response.json();
      if(!response.ok||!result.ok) throw new Error(result.error||'Unable to save setting.');
      button.dataset.enabled=String(next);button.textContent=next?'Accepting':'Stopped';button.classList.toggle('enabled',next);button.classList.toggle('disabled',!next);
      $('country-action-status').textContent=button.dataset.name+(next?' is accepting new numbers.':' has stopped accepting new numbers.');
    } catch(error) {$('country-action-status').textContent=error.message||'Unable to save country setting.';}
    finally {button.disabled=false;}
  });
  const ownerDrawer=$('owner-drawer'), ownerBackdrop=$('owner-menu-backdrop'), ownerToggle=$('owner-menu-toggle');
  function closeOwnerMenu(){ownerDrawer.classList.remove('open');ownerBackdrop.classList.remove('show');ownerToggle.setAttribute('aria-expanded','false');}
  ownerToggle.addEventListener('click',()=>{ownerDrawer.classList.toggle('open');ownerBackdrop.classList.toggle('show');ownerToggle.setAttribute('aria-expanded',String(ownerDrawer.classList.contains('open')));});
  ownerBackdrop.addEventListener('click',closeOwnerMenu);$('owner-menu-close').addEventListener('click',closeOwnerMenu);

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showLogin(); });
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) enter(session);
    if (event === 'SIGNED_OUT') { activeSessionUserId = null; showLogin(); }
  });
  client.auth.getSession().then(({ data }) => data.session ? enter(data.session) : showLogin());
})();+usd.toFixed(2)+' USD · '+escapeText(w.status)+'</b><span>'+escapeText(w.customer?.full_name||w.customer?.email||w.user_id)+' · Customer payout</span><span>'+escapeText(payoutInfo)+'</span><span>Wallet debit: ₦'+Number(w.amount||0).toLocaleString()+' · '+new Date(w.created_at).toLocaleString()+'</span></div><div class="owner-actions">'+(w.status==='pending'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="approved">Approve</button><button data-withdraw-id="'+w.id+'" data-withdraw-status="rejected">Reject</button>':'')+(w.status==='approved'?'<button data-withdraw-id="'+w.id+'" data-withdraw-status="paid">Mark paid</button>':'')+'</div></article>';}).join('')||'<p class="muted">No withdrawal requests found.</p>';
      } else if(target==='agent-payouts-panel'){
        const d=await ownerAction({action:'listAgentPayouts'});
        list.innerHTML=(d.payouts||[]).map(p=>'<article class="owner-row"><div><b>'+String.fromCharCode(36)+Number(p.amount_usd).toFixed(2)+' USD · '+escapeText(p.status)+'</b><span>'+escapeText(p.agent?.full_name||p.agent?.email||p.agent_id)+' · '+escapeText(p.agent?.email||'')+'</span><span>USDT BEP20 wallet: '+escapeText(p.payout_details)+'</span><span>'+new Date(p.created_at).toLocaleString()+(p.owner_note?' · Payment reference/note: '+escapeText(p.owner_note):'')+'</span></div><div class="owner-actions">'+(p.status==='pending'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="approved">Approve</button><button data-agent-payout="'+p.id+'" data-agent-payout-status="rejected">Reject</button>':'')+(p.status==='approved'?'<button data-agent-payout="'+p.id+'" data-agent-payout-status="paid">Mark paid</button>':'')+'</div></article>').join('')||'<p class="muted">No agent payout requests found.</p>';
      } else if(target==='numbers-panel'){
        const d=await ownerAction({action:'listAssignedNumbers'});
        list.innerHTML=(d.numbers||[]).map(n=>'<article class="owner-row"><div><b>'+escapeText(n.number)+'</b><span>'+escapeText(n.customer?.full_name||n.customer?.email||n.user_id)+' · '+escapeText(n.range)+'</span><span>'+new Date(n.created_at).toLocaleString()+'</span></div><div class="owner-actions"><button data-remove-number="'+n.id+'">Remove assignment</button></div></article>').join('')||'<p class="muted">No assigned numbers found.</p>';
      } else if(target==='wallet-ledger-panel'){
        const d=await ownerAction({action:'listWalletTransactions'});
        list.innerHTML=(d.transactions||[]).map(t=>'<article class="owner-row"><div><b>'+(Number(t.amount)<0?'−':'＋')+'₦'+Math.abs(Number(t.amount)).toLocaleString()+'</b><span>'+escapeText(t.reason||'Wallet transaction')+' · '+escapeText(t.user_id)+'</span><span>'+new Date(t.created_at).toLocaleString()+' · '+escapeText(t.number||'No number linked')+'</span></div></article>').join('')||'<p class="muted">No wallet transactions found.</p>';
      } else if(target==='keys-panel'){
        const d=await ownerAction({action:'listApiKeys'});
        list.innerHTML=(d.keys||[]).map(k=>'<article class="owner-row"><div><b>'+escapeText(k.name)+'</b><span>'+escapeText(k.key_prefix)+' · '+(k.revoked_at?'Revoked':'Active')+'</span><span>Owner user ID: '+escapeText(k.user_id)+' · Created '+new Date(k.created_at).toLocaleDateString()+'</span></div><div class="owner-actions">'+(!k.revoked_at?'<button data-revoke-key="'+k.id+'">Revoke key</button>':'')+'</div></article>').join('')||'<p class="muted">No API keys found.</p>';
      } else {
        const d=await ownerAction({action:'listAnnouncements'});
        list.innerHTML=(d.announcements||[]).map(a=>'<article class="owner-row"><div><b>'+escapeText(a.title)+'</b><span>'+(a.active?'Published':'Inactive')+' · '+new Date(a.created_at).toLocaleDateString()+'</span><span>'+escapeText(a.message)+'</span></div><div class="owner-actions"><button data-delete-announcement="'+a.id+'">Delete</button></div></article>').join('')||'<p class="muted">No announcements yet.</p>';
      }
    } catch(error){list.textContent=error.message||'Unable to load this section.';}
  }
  document.querySelectorAll('[data-target]').forEach(button=>button.addEventListener('click',()=>{
    showOwnerPage(button.dataset.target);
    loadOwnerModule(button.dataset.target);
    closeOwnerMenu();
  }));
  document.querySelector('#dashboard-view').addEventListener('click',async event=>{
    const b=event.target.closest('button'); if(!b)return;
    try{
      if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerEdit){const full_name=prompt('Customer full name:',b.dataset.customerName||'');if(full_name===null)return;const username=prompt('Username (leave blank to clear):',b.dataset.customerUsername||'');if(username===null)return;const phone_number=prompt('Phone number (leave blank to clear):',b.dataset.customerPhone||'');if(phone_number===null)return;const country_code=prompt('Two-letter country code (e.g. NG):',b.dataset.customerCountry||'');if(country_code===null)return;await ownerAction({action:'updateCustomer',user_id:b.dataset.customerEdit,full_name,username:username||null,phone_number:phone_number||null,country_code:country_code?country_code.toUpperCase():null});await loadOwnerModule('customers-panel');}
      else if(b.dataset.customerSuspend){const suspended=b.dataset.suspended!=='true';if(!confirm((suspended?'Suspend':'Reactivate')+' this customer?'))return;b.disabled=true;await ownerAction({action:'setCustomerAccess',user_id:b.dataset.customerSuspend,suspended});await loadOwnerModule('customers-panel');}
      else if(b.dataset.walletUser){const raw=prompt('Enter wallet adjustment in NGN. Use a negative amount to debit.');if(raw===null)return;const amount=Number(raw);const reason=prompt('Reason for this wallet adjustment:');if(reason===null)return;await ownerAction({action:'adjustWallet',user_id:b.dataset.walletUser,amount,reason});alert('Wallet adjustment recorded.');await loadOwnerModule('customers-panel');}
      else if(b.dataset.withdrawId){const status=b.dataset.withdrawStatus;if(!confirm('Set withdrawal status to '+status+'?'))return;const admin_note=prompt('Optional note for the customer:')||'';await ownerAction({action:'reviewWithdrawal',withdrawal_id:b.dataset.withdrawId,status,admin_note});await loadOwnerModule('withdrawals-panel');}
      else if(b.dataset.removeNumber){if(!confirm('Remove this assigned number?'))return;await ownerAction({action:'removeAssignedNumber',number_id:b.dataset.removeNumber});await loadOwnerModule('numbers-panel');}
      else if(b.dataset.revokeKey){if(!confirm('Revoke this API key immediately?'))return;await ownerAction({action:'revokeApiKey',key_id:b.dataset.revokeKey});await loadOwnerModule('keys-panel');}
      else if(b.dataset.deleteAnnouncement){if(!confirm('Delete this announcement?'))return;await ownerAction({action:'deleteAnnouncement',id:b.dataset.deleteAnnouncement});await loadOwnerModule('announcements-panel');}
    }catch(error){alert(error.message||'Action could not be completed.');}
  });
  $('owner-announcement-form').addEventListener('submit',async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button');button.disabled=true;
    try{await ownerAction({action:'saveAnnouncement',title:$('owner-announcement-title').value,message:$('owner-announcement-message').value,active:true});event.currentTarget.reset();$('announcements-status').textContent='Announcement published.';await loadOwnerModule('announcements-panel');}
    catch(error){$('announcements-status').textContent=error.message||'Unable to publish announcement.';}
    finally{button.disabled=false;}
  });
  $('country-controls').addEventListener('click', async event => {
    const button=event.target.closest('[data-country]');
    if(!button) return;
    const next=button.dataset.enabled!=='true';
    button.disabled=true;
    $('country-action-status').textContent='Saving country setting…';
    try {
      const {data:{session}}=await client.auth.getSession();
      if(!session) throw new Error('Your session has expired. Please sign in again.');
      const response=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY,Authorization:'Bearer '+session.access_token},body:JSON.stringify({action:'setCountryAvailability',country_code:button.dataset.country,country_name:button.dataset.name,enabled:next})});
      const result=await response.json();
      if(!response.ok||!result.ok) throw new Error(result.error||'Unable to save setting.');
      button.dataset.enabled=String(next);button.textContent=next?'Accepting':'Stopped';button.classList.toggle('enabled',next);button.classList.toggle('disabled',!next);
      $('country-action-status').textContent=button.dataset.name+(next?' is accepting new numbers.':' has stopped accepting new numbers.');
    } catch(error) {$('country-action-status').textContent=error.message||'Unable to save country setting.';}
    finally {button.disabled=false;}
  });
  const ownerDrawer=$('owner-drawer'), ownerBackdrop=$('owner-menu-backdrop'), ownerToggle=$('owner-menu-toggle');
  function closeOwnerMenu(){ownerDrawer.classList.remove('open');ownerBackdrop.classList.remove('show');ownerToggle.setAttribute('aria-expanded','false');}
  ownerToggle.addEventListener('click',()=>{ownerDrawer.classList.toggle('open');ownerBackdrop.classList.toggle('show');ownerToggle.setAttribute('aria-expanded',String(ownerDrawer.classList.contains('open')));});
  ownerBackdrop.addEventListener('click',closeOwnerMenu);$('owner-menu-close').addEventListener('click',closeOwnerMenu);

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showLogin(); });
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) enter(session);
    if (event === 'SIGNED_OUT') { activeSessionUserId = null; showLogin(); }
  });
  client.auth.getSession().then(({ data }) => data.session ? enter(data.session) : showLogin());
})();