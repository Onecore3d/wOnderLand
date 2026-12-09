const signupTab=document.getElementById('signupTab');
const signinTab=document.getElementById('signinTab');
const signupPanel=document.getElementById('signupPanel');
const signinPanel=document.getElementById('signinPanel');
const statusBox=document.getElementById('authStatus');
const showStatus=(message)=>{statusBox.textContent=message;statusBox.classList.add('show')};
function selectTab(tab){
  const signup=tab==='signup';
  signupPanel.hidden=!signup;signinPanel.hidden=signup;
  signupTab.classList.toggle('active',signup);signinTab.classList.toggle('active',!signup);
  signupTab.setAttribute('aria-selected',String(signup));signinTab.setAttribute('aria-selected',String(!signup));
  statusBox.classList.remove('show');statusBox.textContent='';
}
signupTab.addEventListener('click',()=>selectTab('signup'));
signinTab.addEventListener('click',()=>selectTab('signin'));
const ready=window.supabase&&window.WONDERLAND_SUPABASE_URL&&window.WONDERLAND_SUPABASE_ANON_KEY;
const client=ready?window.supabase.createClient(window.WONDERLAND_SUPABASE_URL,window.WONDERLAND_SUPABASE_ANON_KEY):null;
if(!client)showStatus('Account creation is not connected yet. Add your Supabase Project URL and publishable key in auth-config.js to activate secure accounts and email verification.');
if(new URLSearchParams(location.search).get('verified')==='1')showStatus('Email confirmation link opened. You can now sign in with your verified account.');
document.getElementById('signupForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!client)return showStatus('Account setup is not connected yet. First add the Supabase project details to auth-config.js.');
  const form=new FormData(event.currentTarget);
  const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Creating account…';
  try{
    const {data,error}=await client.auth.signUp({email:String(form.get('email')).trim(),password:String(form.get('password')),options:{data:{player_name:String(form.get('playerName')).trim()},emailRedirectTo:location.origin+'/signup.html?verified=1'}});
    if(error)throw error;
    if(data.session)showStatus('Your account is ready! You are signed in.');
    else showStatus('Almost there! Check your inbox for the WonderLand verification email, then click its confirmation link before signing in.');
    event.currentTarget.reset();
  }catch(error){showStatus(error.message||'Could not create your account. Please try again.');}
  finally{button.disabled=false;button.textContent='Create player account ↗';}
});
document.getElementById('signinForm').addEventListener('submit',async event=>{
  event.preventDefault();
  if(!client)return showStatus('Account sign-in is not connected yet. First add the Supabase project details to auth-config.js.');
  const form=new FormData(event.currentTarget);const button=event.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Signing in…';
  try{const {data,error}=await client.auth.signInWithPassword({email:String(form.get('email')).trim(),password:String(form.get('password'))});if(error)throw error;showStatus('You are signed in. Welcome back, explorer!');}
  catch(error){showStatus(error.message||'Could not sign in. Check your email and password.');}
  finally{button.disabled=false;button.textContent='Sign in ↗';}
});
document.getElementById('resetPassword').addEventListener('click',async()=>{
  if(!client)return showStatus('Password reset becomes available after Supabase is connected.');
  const email=document.getElementById('signinEmail').value.trim();if(!email)return showStatus('Enter your email address above first.');
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/signup.html'});
  showStatus(error?error.message:'If an account exists for that email, a password reset link has been sent.');
});
