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
  }
  async function enter(session) {
    setError('login-error', '');
    showDashboard();
    try { await loadDashboard(session); }
    catch (error) {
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
  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showLogin(); });
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) enter(session);
    if (event === 'SIGNED_OUT') showLogin();
  });
  client.auth.getSession().then(({ data }) => data.session ? enter(data.session) : showLogin());
})();