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

const starterGames=[
['Tic Tac Toe','⭕','A quick classic. Take turns making a line of three.','tic'],
['Board Games','🎲','A home for timeless tabletop games and friendly matches.','board'],
['Tarot Cards','🃏','Explore symbolic cards and thoughtful readings.','tarot'],
['Memory Match','🧠','Flip cards and find matching pairs.','memory'],
['Rock Paper Scissors','✊','A fast best-of-three challenge.','rps'],
['Snake','🐍','Guide the snake, collect points and avoid yourself.','snake'],
['Minesweeper','💣','Use clues to uncover safe squares.','mines'],
['2048','🔢','Slide tiles and combine numbers to reach 2048.','2048'],
['Checkers','♟️','Jump your way across the board.','checkers'],
['Chess','♞','Plan ahead in the classic strategy game.','chess'],
['Connect Four','🔴','Connect four pieces before your opponent.','connect4'],
['Hangman','🔤','Guess the hidden word before the drawing is complete.','hangman'],
['Word Search','🔎','Find hidden words in a letter grid.','wordsearch'],
['Sudoku','9️⃣','Fill every row, column and box with the numbers 1–9.','sudoku'],
['Battleship','🚢','Try to locate the fleet hidden on the grid.','battleship'],
['Dots and Boxes','🔲','Draw lines and complete more boxes than your rival.','dots'],
['Ludo','🎯','Race your tokens around the board.','ludo'],
['Backgammon','🎲','Move your checkers and bear them off first.','backgammon'],
['Four Corners','🟦','A quick choice-and-chance party game.','corners'],
['Trivia Quiz','💡','Test your knowledge across fun categories.','trivia'],
['Coin Flip','🪙','Call heads or tails and test your luck.','coin'],
['Dice Roller','🎲','Roll virtual dice for your next tabletop game.','dice'],
['Tarot Journal','🌙','Save notes about your card pulls and reflections.','tarotjournal']
];
const gameGrid=document.getElementById('starterGameGrid');
if(gameGrid)starterGames.forEach(([name,emoji,description,id],i)=>{const card=document.createElement('article');card.className='starter-card';const art=document.createElement('div');art.className='starter-art';art.setAttribute('aria-hidden','true');art.textContent=emoji;const body=document.createElement('div');body.className='starter-card-body';const title=document.createElement('h3');title.textContent=name;const desc=document.createElement('p');desc.textContent=description;const play=document.createElement('a');play.className='primary-btn starter-play';play.href='game.html?game='+encodeURIComponent(id);play.textContent='Play';body.append(title,desc,play);card.append(art,body);gameGrid.append(card)});
const menu=document.getElementById('sideMenu'),scrim=document.getElementById('menuScrim'),menuButton=document.getElementById('menuButton');
function closeSideMenu(){menu?.classList.remove('open');scrim?.classList.remove('open');menu?.setAttribute('aria-hidden','true');menuButton?.setAttribute('aria-expanded','false')}
menuButton?.addEventListener('click',()=>{menu.classList.add('open');scrim.classList.add('open');menu.setAttribute('aria-hidden','false');menuButton.setAttribute('aria-expanded','true')});
document.getElementById('closeMenu')?.addEventListener('click',closeSideMenu);scrim?.addEventListener('click',closeSideMenu);menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeSideMenu));
