// WonderLand account access — Supabase Auth
(() => {
  const $ = id => document.getElementById(id);
  const tabs = $('authTabs'), signupPanel = $('signupPanel'), signinPanel = $('signinPanel');
  const signedInPanel = $('signedInPanel'), statusBox = $('authStatus');
  let pendingEmail = '';
  const showStatus = (message, kind='info') => {
    statusBox.textContent = message;
    statusBox.dataset.kind = kind;
    statusBox.classList.add('show');
  };
  const clearStatus = () => { statusBox.textContent=''; statusBox.classList.remove('show'); };
  const ready = !!(window.supabase && window.WONDERLAND_SUPABASE_URL && window.WONDERLAND_SUPABASE_ANON_KEY);
  const client = ready ? window.supabase.createClient(
    window.WONDERLAND_SUPABASE_URL,
    window.WONDERLAND_SUPABASE_ANON_KEY,
    { auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'pkce' } }
  ) : null;

  function selectTab(which) {
    const isSignup = which === 'signup';
    signupPanel.hidden = !isSignup;
    signinPanel.hidden = isSignup;
    tabs.hidden = false;
    $('signupTab').classList.toggle('active', isSignup);
    $('signinTab').classList.toggle('active', !isSignup);
    $('signupTab').setAttribute('aria-selected', String(isSignup));
    $('signinTab').setAttribute('aria-selected', String(!isSignup));
    clearStatus();
  }
  $('signupTab').addEventListener('click', () => selectTab('signup'));
  $('signinTab').addEventListener('click', () => selectTab('signin'));

  document.querySelectorAll('[data-password-toggle]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const field = $(toggle.dataset.passwordToggle);
      const visible = field.type === 'password';
      field.type = visible ? 'text' : 'password';
      toggle.textContent = visible ? 'Hide' : 'Show';
      toggle.setAttribute('aria-pressed', String(visible));
    });
  });

  function passwordScore(p) {
    if (!p) return 0;
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (/password|123456|qwerty|wonderland/i.test(p)) score = 0;
    return Math.min(4, score);
  }
  const password = $('signupPassword'), bar = $('signupStrengthBar'), label = $('signupStrengthLabel'), warning = $('signupWeakWarning');
  password?.addEventListener('input', () => {
    const score = passwordScore(password.value);
    bar.style.width = (score * 25) + '%';
    bar.dataset.level = score;
    label.textContent = 'Password strength: ' + (password.value ? ['Very weak','Weak','Fair','Strong','Very strong'][score] : 'not checked');
    warning.hidden = !password.value || score >= 2;
  });

  const safeError = error => {
    const msg = String(error?.message || '');
    const code = String(error?.code || error?.name || '');
    if (/over_email_send_rate_limit|email rate limit|too many requests/i.test(msg + ' ' + code))
      return 'Email service limit reached. Wait a little before requesting another email. Check your inbox and spam folder first.';
    if (/invalid login credentials/i.test(msg))
      return 'Those sign-in details were not accepted. Check your email and password. If you just registered, verify your email first.';
    if (/email not confirmed/i.test(msg))
      return 'Please verify your email first. Open the confirmation link we sent you, then sign in.';
    if (/user already registered/i.test(msg))
      return 'An account with this email already exists. Switch to Sign in, or use Forgot your password.';
    if (/password should be at least/i.test(msg))
      return 'Choose a password with at least 8 characters.';
    if (/failed to fetch|networkerror|load failed/i.test(msg))
      return 'Could not reach the account server. Check your internet connection and try again.';
    return msg || 'Something went wrong. Please try again.';
  };

  let redirecting = false;
  async function showSignedIn(user) {
    if (!user || redirecting) return;
    const next = new URLSearchParams(location.search).get('next');
    if (next) {
      try {
        const target = new URL(next, location.origin);
        if (target.origin === location.origin) {
          redirecting = true;
          location.replace(target.href);
          return;
        }
      } catch {}
    }
    let profile = null;
    try {
      const { data } = await client.from('profiles').select('username,display_name').eq('id', user.id).maybeSingle();
      profile = data;
    } catch {}
    signupPanel.hidden = true;
    signinPanel.hidden = true;
    tabs.hidden = true;
    signedInPanel.hidden = false;
    $('signedInName').textContent = profile?.display_name || profile?.username || 'Explorer';
    $('signedInUsername').textContent = profile?.username ? '@' + profile.username : '';
    showStatus('You are signed in. Your session will be remembered on this device.', 'success');
  }

  if (!client) {
    showStatus('Account service could not be loaded. Refresh the page and try again.', 'error');
  } else {
    client.auth.getSession().then(({data,error}) => {
      if (error) showStatus(safeError(error), 'error');
      else if (data.session) showSignedIn(data.session.user);
    }).catch(error => showStatus(safeError(error), 'error'));
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) showSignedIn(session.user);
    });
  }

  $('signupForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client) return showStatus('Account service is unavailable. Refresh and try again.', 'error');
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') || '').trim().toLowerCase();
    const displayName = String(form.get('displayName') || '').trim();
    const email = String(form.get('email') || '').trim().toLowerCase();
    const pass = String(form.get('password') || '');
    if (!/^[a-z][a-z0-9]{1,18}[a-z]$/.test(username))
      return showStatus('Username must be 3–20 letters/numbers, start with a letter and end with a letter.', 'error');
    if (!/^[A-Za-z0-9]{1,20}$/.test(displayName))
      return showStatus('Display name must be 1–20 English letters or numbers.', 'error');
    if (passwordScore(pass) < 2) {
      warning.hidden = false;
      return showStatus('Password is too easy, please secure your account.', 'error');
    }
    const button = event.currentTarget.querySelector('[type=submit]');
    button.disabled = true;
    button.textContent = 'Creating account…';
    try {
      const { data: existing, error: lookupError } = await client.from('profiles').select('id').eq('username', username).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) throw new Error('That username is already taken. Choose another one.');
      const { data, error } = await client.auth.signUp({
        email, password:pass,
        options: {
          data: { username, display_name:displayName },
          emailRedirectTo: location.origin + '/verified.html'
        }
      });
      if (error) throw error;
      if (data.session && data.user) {
        await showSignedIn(data.user);
      } else {
        pendingEmail = email;
        showStatus('Account created! You can play Tic Tac Toe against the bot as a guest right now. Verify your email when you can to unlock online matches and claim 50 Moons. Check your inbox and spam folder for the confirmation link.', 'success');
        $('resendConfirmation').hidden = false;
      }
    } catch (error) {
      showStatus(safeError(error), 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Create player account ↗';
    }
  });

  $('signinForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client) return showStatus('Account service is unavailable. Refresh and try again.', 'error');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const pass = String(form.get('password') || '');
    if (!email || !pass) return showStatus('Enter your email and password.', 'error');
    const button = event.currentTarget.querySelector('[type=submit]');
    button.disabled = true;
    button.textContent = 'Signing in…';
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password:pass });
      if (error) throw error;
      if (!data.user) throw new Error('Sign-in did not return an account. Please try again.');
      await showSignedIn(data.user);
    } catch (error) {
      showStatus(safeError(error), 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Sign in ↗';
    }
  });

  $('resendConfirmation').addEventListener('click', async () => {
    if (!client) return showStatus('Account service is unavailable.', 'error');
    const email = pendingEmail || $('signupEmail').value.trim().toLowerCase() || $('signinEmail').value.trim().toLowerCase();
    if (!email) return showStatus('Enter your registration email first.', 'error');
    const button = $('resendConfirmation');
    button.disabled = true;
    try {
      const { error } = await client.auth.resend({ type:'signup', email, options:{ emailRedirectTo:location.origin + '/verified.html' } });
      if (error) throw error;
      showStatus('If this account still needs confirmation, a new email has been requested. Check Inbox and Spam.', 'success');
    } catch (error) {
      showStatus(safeError(error), 'error');
    } finally {
      button.disabled = false;
    }
  });

  $('signOutButton').addEventListener('click', async () => {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) return showStatus(safeError(error), 'error');
    signedInPanel.hidden = true;
    tabs.hidden = false;
    selectTab('signin');
    showStatus('You have signed out.');
  });

  $('resetPassword').addEventListener('click', async () => {
    if (!client) return showStatus('Password reset is unavailable.', 'error');
    const email = $('signinEmail').value.trim().toLowerCase();
    if (!email) return showStatus('Enter your email address above first.', 'error');
    try {
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo:location.origin + '/signup.html' });
      if (error) throw error;
      showStatus('If an account exists for this email, a password reset link has been requested. Check Inbox and Spam.', 'success');
    } catch (error) {
      showStatus(safeError(error), 'error');
    }
  });

  if (new URLSearchParams(location.search).get('verified') === '1')
    showStatus('Email confirmed. You can now sign in with your email and password.', 'success');
  if (new URLSearchParams(location.search).has('error_description')) {
    const reason = new URLSearchParams(location.search).get('error_description');
    showStatus(decodeURIComponent(reason.replace(/\+/g,' ')), 'error');
  }
})();
