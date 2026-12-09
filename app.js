const dialog=document.getElementById('infoDialog');
document.getElementById('learnBtn').addEventListener('click',()=>dialog.showModal());
document.getElementById('closeDialog').addEventListener('click',()=>dialog.close());
document.getElementById('okDialog').addEventListener('click',()=>dialog.close());
document.getElementById('year').textContent=new Date().getFullYear();

// Use the visitor's device clock, not the server's clock, to choose the palette.
const themeToggle=document.getElementById('themeToggle');
function setTheme(isNight){
  document.body.classList.toggle('night',isNight);
  document.querySelector('meta[name="theme-color"]').setAttribute('content',isNight?'#171329':'#fff9e9');
  if(themeToggle){
    themeToggle.classList.toggle('is-night',isNight);
    themeToggle.setAttribute('aria-label',isNight?'Switch to day theme':'Switch to night theme');
    themeToggle.setAttribute('aria-pressed',String(isNight));
  }
}
function updateTheme(){
  const hour=new Date().getHours();
  setTheme(hour>=19||hour<7);
}
updateTheme();
setInterval(updateTheme,60_000);
// Let visitors preview either palette; the automatic local-time theme resumes on reload.
themeToggle?.addEventListener('click',()=>setTheme(!document.body.classList.contains('night')));

// Cloudflare Pages adds the visitor's country code from the request IP.
// Only a country code is returned; no GPS or precise location is collected.
async function showVisitorCountry(){
  const label=document.getElementById('visitorCountry');
  try{
    const response=await fetch('/api/visitor',{headers:{'Accept':'application/json'}});
    if(!response.ok) throw new Error('Country lookup unavailable');
    const data=await response.json();
    if(data.country){
      const names=new Intl.DisplayNames([navigator.language||'en'],{type:'region'});
      label.textContent=names.of(data.country)||data.country;
    }else label.textContent='Explorer';
  }catch{label.textContent='Explorer';}
}
showVisitorCountry();

let installPrompt;
const installBtn=document.getElementById('installBtn');
if(installBtn){
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;installBtn.hidden=false});
  installBtn.addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installBtn.hidden=true});
}
if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));

// Restore the saved WonderLand session on the home page.
if(window.supabase&&window.WONDERLAND_SUPABASE_URL&&window.WONDERLAND_SUPABASE_ANON_KEY){
  const homeAuth=window.supabase.createClient(window.WONDERLAND_SUPABASE_URL,window.WONDERLAND_SUPABASE_ANON_KEY,{
    auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
  });
  const accountLink=document.getElementById('homeAccountLink');
  async function updateHomeAccount(session){
    if(!accountLink)return;
    if(!session){accountLink.textContent='Sign up / Sign in';return;}
    const {data}=await homeAuth.from('profiles').select('username').eq('id',session.user.id).maybeSingle();
    accountLink.textContent=data?.username?'@'+data.username:'My account';
  }
  homeAuth.auth.getSession().then(({data})=>updateHomeAccount(data.session));
  homeAuth.auth.onAuthStateChange((_event,session)=>updateHomeAccount(session));
}
