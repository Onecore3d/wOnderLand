const signupTab=document.getElementById('signupTab');
const signinTab=document.getElementById('signinTab');
const signupPanel=document.getElementById('signupPanel');
const signinPanel=document.getElementById('signinPanel');
const signedInPanel=document.getElementById('signedInPanel');
const statusBox=document.getElementById('authStatus');
const showStatus=(message)=>{statusBox.textContent=message;statusBox.classList.add('show')};
const ready=window.supabase&&window.WONDERLAND_SUPABASE_URL&&window.WONDERLAND_SUPABASE_ANON_KEY;
const client=ready?window.supabase.createClient(window.WONDERLAND_SUPABASE_URL,window.WONDERLAND_SUPABASE_ANON_KEY,{
  auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
}):null;

function selectTab(tab){
  const signup=tab==='signup';
  signupPanel.hidden=!signup;signinPanel.hidden=signup;
  signupTab.classList.toggle('active',signup);signinTab.classList.toggle('active',!signup);
  signupTab.setAttribute('aria-selected',String(signup));signinTab.setAttribute('aria-selected',String(!signup));
  statusBox.classList.remove('show');statusBox.textContent='';
}

document.querySelectorAll('[data-password-toggle]').forEach(toggle=>{
  toggle.addEventListener('click',()=>{
    const field=document.getElementById(toggle.dataset.passwordToggle);
    const visible=field.type==='password';
    field.type=visible?'text':'password';
    toggle.textContent=visible?'Hide':'Show';
    toggle.setAttribute('aria-pressed',String(visible));
  });
});
signupTab.addEventListener('click',()=>selectTab('signup'));
signinTab.addEventListener('click',()=>selectTab('signin'));

async function showSignedIn(user){
  const next=new URLSearchParams(location.search).get('next');
  if(next){try{const target=new URL(next,location.origin);if(target.origin===location.origin){location.replace(target.href);return;}}catch{}}
  const {data}=await client.from('profiles').select('username,display_name').eq('id',user.id).maybeSingle();
  signupPanel.hidden=true;signinPanel.hidden=true;
  document.getElementById('authTabs').hidden=true;
  signedInPanel.hidden=false;
  document.getElementById('signedInName').textContent=data?.display_name||data?.username||user.email||'Explorer';
  document.getElementById('signedInUsername').textContent=data?.username?'@'+data.username:'';
}
async function refreshSession(){
  if(!client)return;
  const {data:{session}}=await client.auth.getSession();
  if(session) await showSignedIn(session.user);
}
if(!client)showStatus('Account creation is not connected yet. Please try again later.');
if(new URLSearchParams(location.search).get('verified')==='1')showStatus('Email confirmed! You can now sign in.');

document.getElementById('signupForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!client)return showStatus('Account setup is not connected yet.');
  const form=new FormData(event.currentTarget);
  const username=String(form.get('username')).trim().toLowerCase();
  const displayName=String(form.get('displayName'));
  const password=String(form.get('password'));
  if(signupPasswordScore(password)<2){signupWarning.hidden=false;return showStatus('Password is too easy, please secure your account');}
  if(!/^[a-z][a-z0-9]{1,18}[a-z]$/.test(username))return showStatus('Username must be 3–20 characters, use English letters and numbers only, and start and end with a letter.');
  if(!/^[A-Za-z0-9]{1,20}$/.test(displayName))return showStatus('Display name must be 1–20 English letters or numbers, with no spaces.');
  const button=event.currentTarget.querySelector('button[type="submit"]');
  button.disabled=true;button.textContent='Checking username…';
  try{
    const {data:existing,error:lookupError}=await client.from('profiles').select('id').eq('username',username).maybeSingle();
    if(lookupError)throw lookupError;
    if(existing)throw new Error('That username is already taken. Please choose another one.');
    button.textContent='Creating account…';
    const {data,error}=await client.auth.signUp({
      email:String(form.get('email')).trim(),
      password:String(form.get('password')),
      options:{data:{username,display_name:displayName},emailRedirectTo:location.origin+'/signup.html?verified=1'+(new URLSearchParams(location.search).get('next')?'&next='+encodeURIComponent(new URLSearchParams(location.search).get('next')):'')}
    });
    if(error)throw error;
    if(data.session)await showSignedIn(data.user);
    else showStatus('Almost there! Check your inbox and verify your email. Your username is reserved for your account.');
    event.currentTarget.reset();
  }catch(error){
    const message=error.message||'Could not create your account. Please try again.';
    showStatus(/username|duplicate|unique/i.test(message)?'That username is already taken or invalid. Please choose another one.':message);
  }finally{button.disabled=false;button.textContent='Create player account ↗';}
});

document.getElementById('signinForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!client)return showStatus('Account sign-in is not connected yet.');
  const form=new FormData(event.currentTarget);
  const button=event.currentTarget.querySelector('button[type="submit"]');
  button.disabled=true;button.textContent='Signing in…';
  try{
    const {data,error}=await client.auth.signInWithPassword({email:String(form.get('email')).trim(),password:String(form.get('password'))});
    if(error)throw error;
    await showSignedIn(data.user);
  }catch(error){showStatus(error.message||'Could not sign in. Check your email and password.');}
  finally{button.disabled=false;button.textContent='Sign in ↗';}
});

document.getElementById('signOutButton').addEventListener('click',async()=>{
  const {error}=await client.auth.signOut();
  if(error)return showStatus(error.message);
  signedInPanel.hidden=true;document.getElementById('authTabs').hidden=false;selectTab('signin');
  showStatus('You have signed out.');
});
document.getElementById('resetPassword').addEventListener('click',async()=>{
  if(!client)return showStatus('Password reset is not available yet.');
  const email=document.getElementById('signinEmail').value.trim();
  if(!email)return showStatus('Enter your email address above first.');
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/signup.html'});
  showStatus(error?error.message:'If an account exists for that email, a password reset link has been sent.');
});
if(client){
  refreshSession();
  client.auth.onAuthStateChange((_event,session)=>{if(session)showSignedIn(session.user);});
}

function signupPasswordScore(p){if(!p)return 0;let score=0;if(p.length>=8)score++;if(p.length>=12)score++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))score++;if(/\d/.test(p))score++;if(/[^A-Za-z0-9]/.test(p))score++;if(/password|123456|qwerty|wonderland/i.test(p))score=0;return Math.min(4,score)}
const signupPassword=document.getElementById('signupPassword');
const signupBar=document.getElementById('signupStrengthBar');
const signupLabel=document.getElementById('signupStrengthLabel');
const signupWarning=document.getElementById('signupWeakWarning');
signupPassword?.addEventListener('input',()=>{const score=signupPasswordScore(signupPassword.value);signupBar.style.width=(score*25)+'%';signupBar.dataset.level=score;signupLabel.textContent='Password strength: '+(signupPassword.value?['Very weak','Weak','Fair','Strong','Very strong'][score]:'not checked');signupWarning.hidden=!signupPassword.value||score>=2});
