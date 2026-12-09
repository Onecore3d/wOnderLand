const dialog=document.getElementById('infoDialog');
document.getElementById('learnBtn')?.addEventListener('click',()=>dialog?.showModal());
document.getElementById('closeDialog')?.addEventListener('click',()=>dialog?.close());
document.getElementById('okDialog')?.addEventListener('click',()=>dialog?.close());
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
  const savedTheme=localStorage.getItem('wonderland-theme');
  if(savedTheme==='day'||savedTheme==='night'){
    setTheme(savedTheme==='night');
    return;
  }
  const hour=new Date().getHours();
  setTheme(hour>=19||hour<7);
}
updateTheme();
setInterval(updateTheme,60_000);
// Visitors can choose a theme; their choice is remembered on this device.
themeToggle?.addEventListener('click',event=>{
  event.preventDefault();
  const nextNight=!document.body.classList.contains('night');
  localStorage.setItem('wonderland-theme',nextNight?'night':'day');
  setTheme(nextNight);
});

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
  const homeFriendList=document.getElementById('homeFriendList');
  const guestMode=localStorage.getItem('wonderland-guest-mode')==='1';
  async function updateHomeAccount(session){
    wonderlandAccountId=session?.user?.id||null;
    if(accountLink){
      if(!session) accountLink.textContent=guestMode?'Guest mode · Sign in':'Sign up / Sign in';
      else {
        const {data}=await homeAuth.from('profiles').select('username').eq('id',session.user.id).maybeSingle();
        accountLink.textContent=data?.username?'@'+data.username:'My account';
      }
    }
    refreshFavoriteUI();
    if(!homeFriendList)return;
    homeFriendList.replaceChildren();
    if(!session){
      const note=document.createElement('p');note.textContent=guestMode?'You are playing as a guest. Create an account to add friends, save favourites and use the Moon Shop.':'Sign in to see your friends and send requests.';
      const link=document.createElement('a');link.className='text-btn';link.href='signup.html';link.textContent='Sign in / Create account ↗';
      homeFriendList.append(note,link);return;
    }
    const {data:rows,error}=await homeAuth.from('friend_requests').select('sender_id,recipient_id,status').or('sender_id.eq.'+session.user.id+',recipient_id.eq.'+session.user.id);
    if(error){const note=document.createElement('p');note.textContent='Your friends could not be loaded right now.';homeFriendList.append(note);return;}
    const accepted=(rows||[]).filter(row=>row.status==='accepted');
    if(!accepted.length){const note=document.createElement('p');note.textContent='No friends yet. Find players and send your first friend request.';const link=document.createElement('a');link.href='friends.html';link.className='text-btn';link.textContent='Find friends ↗';homeFriendList.append(note,link);return;}
    const ids=[...new Set(accepted.map(row=>row.sender_id===session.user.id?row.recipient_id:row.sender_id))];
    const {data:profiles}=await homeAuth.from('profiles').select('id,username,display_name').in('id',ids);
    const byId=new Map((profiles||[]).map(profile=>[profile.id,profile]));
    accepted.slice(0,8).forEach(row=>{
      const id=row.sender_id===session.user.id?row.recipient_id:row.sender_id;
      const profile=byId.get(id);if(!profile)return;
      const item=document.createElement('div');item.className='home-friend-item';
      const avatar=document.createElement('span');avatar.className='home-friend-avatar';avatar.textContent=(profile.display_name||profile.username||'?').slice(0,1).toUpperCase();
      const name=document.createElement('span');name.className='home-friend-name';name.textContent=profile.display_name||profile.username;
      const username=document.createElement('small');username.textContent='@'+profile.username;
      const details=document.createElement('span');details.className='home-friend-details';details.append(name,username);
      item.append(avatar,details);homeFriendList.append(item);
    });
  }
  homeAuth.auth.getSession().then(({data})=>updateHomeAccount(data.session));
  homeAuth.auth.onAuthStateChange((_event,session)=>updateHomeAccount(session));
}

let wonderlandAccountId=null;
function savedFavoriteIds(){return wonderlandAccountId?JSON.parse(localStorage.getItem('wonderland-favorites-'+wonderlandAccountId)||'[]'):[]}
function refreshFavoriteUI(){document.querySelectorAll('[data-favorite-game]').forEach(button=>{button.disabled=!wonderlandAccountId;const active=savedFavoriteIds().includes(button.dataset.favoriteGame);button.textContent=active?'★':'☆';button.title=wonderlandAccountId?(active?'Remove favourite':'Add to favourites'):'Sign in to save favourites';});const panel=document.getElementById('homeFavorites');if(!panel)return;panel.replaceChildren();if(!wonderlandAccountId){const p=document.createElement('p');p.textContent='Sign in to save and see your favourite games.';panel.append(p);return;}const ids=savedFavoriteIds();if(!ids.length){const p=document.createElement('p');p.textContent='No favourites yet. Tap the star on a game to save it here.';panel.append(p);return;}ids.forEach(id=>{const game=allGames.find(item=>item[3]===id);if(!game)return;const link=document.createElement('a');link.className='favorite-game-link';link.href='game.html?game='+encodeURIComponent(id);link.textContent=game[1]+' '+game[0]+' →';panel.append(link);});}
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

const extraGames=[["Word Ladder","🪜","Change one letter at a time.","wordladder"],["Typing Sprint","⌨️","Race the clock with a typing challenge.","typing"],["Number Rush","🔢","Solve quick number puzzles.","numberrush"],["Pattern Puzzle","🧩","Complete the sequence.","pattern"],["Color Match","🎨","Match colors quickly.","colormatch"],["Reaction Test","⚡","Test your reaction speed.","reaction"],["Simon Says","🟢","Repeat the growing sequence.","simon"],["Daily Riddle","❓","Crack a brain teaser.","riddle"],["Word Scramble","🔠","Unscramble hidden words.","scramble"],["Anagram Arena","🔡","Build words from letters.","anagram"],["Math Dash","➗","Race through mental maths.","mathdash"],["Quick Quiz","🧠","Answer rapid-fire questions.","quickquiz"],["Geography Quiz","🌍","Explore countries and places.","geography"],["Flag Match","🏳️","Match flags to countries.","flags"],["Capital Cities","🏙️","Name world capitals.","capitals"],["Science Quiz","🔬","Test your science knowledge.","science"],["History Quiz","🏛️","Travel through history.","history"],["Music Trivia","🎵","Challenge music knowledge.","musictrivia"],["Movie Trivia","🎬","How well do you know films?","movietrivia"],["Animal Quiz","🐾","Identify animals from clues.","animalquiz"],["Emoji Guess","😎","Decode emoji phrases.","emojiguess"],["Word of the Day","📖","Guess a new word.","wordday"],["Crossword Mini","📰","Solve a mini crossword.","crossword"],["Nonogram","⬛","Reveal a picture with number clues.","nonogram"],["Kakuro","➕","Fill the grid with sums.","kakuro"],["Tower Builder","🏗️","Stack blocks as high as possible.","tower"],["Brick Breaker","🧱","Clear bricks with a bouncing ball.","brickbreaker"],["Pong","🏓","A retro paddle challenge.","pong"],["Flappy Flight","🐤","Fly through gaps.","flappy"],["Asteroid Dodger","☄️","Dodge space rocks.","asteroids"],["Space Invaders","👾","Defend against waves of invaders.","invaders"],["Maze Runner","🌀","Find the exit.","maze"],["Platform Jump","🦘","Jump between platforms.","platform"],["Endless Runner","🏃","Run, dodge and collect points.","runner"],["Parking Puzzle","🚗","Clear the exit route.","parking"],["Pipe Connect","🚰","Connect pipes to guide the flow.","pipes"],["Light Up","💡","Complete the circuit.","lightup"],["Jigsaw Puzzle","🧩","Put the picture together.","jigsaw"],["Spot the Difference","🔍","Find what changed.","difference"],["Hidden Objects","🕵️","Find hidden items.","hidden"],["Memory Sequence","🧠","Remember a growing sequence.","sequence"],["Word Battle","⚔️","Build words from letters.","wordbattle"],["Dots Challenge","🔵","Connect matching dots.","dotschallenge"],["Hex Puzzle","⬡","Fit shapes on a hex board.","hex"],["Block Puzzle","🟦","Fit blocks and clear rows.","blockpuzzle"],["Bubble Pop","🫧","Match bubbles and clear the board.","bubble"],["Solitaire","🂡","Sort cards into foundations.","solitaire"],["Spider Solitaire","🕷️","Arrange descending card sequences.","spider"],["Mahjong Match","🀄","Pair matching tiles.","mahjong"],["Yahtzee","🎲","Roll dice for combinations.","yahtzee"],["Mini Golf","⛳","Sink the ball in few shots.","minigolf"]];
const allGames=[...starterGames,...extraGames];
const guestModeBtn=document.getElementById('guestModeBtn');
if(guestModeBtn){guestModeBtn.addEventListener('click',()=>{localStorage.setItem('wonderland-guest-mode','1');const note=document.getElementById('guestModeNotice');if(note)note.hidden=false;});}
const guestNotice=document.getElementById('guestModeNotice');
if(guestNotice&&localStorage.getItem('wonderland-guest-mode')==='1')guestNotice.hidden=false;
const gameGrid=document.getElementById('starterGameGrid');
if(gameGrid)allGames.forEach(([name,emoji,description,id])=>{const card=document.createElement('article');card.className='starter-card';const art=document.createElement('div');art.className='starter-art';art.setAttribute('aria-hidden','true');art.textContent=emoji;const body=document.createElement('div');body.className='starter-card-body';const title=document.createElement('h3');title.textContent=name;const desc=document.createElement('p');desc.textContent=description;const play=document.createElement('a');play.className='primary-btn starter-play';play.href='game.html?game='+encodeURIComponent(id);play.textContent='Play';const fav=document.createElement('button');fav.className='favorite-toggle';fav.type='button';fav.dataset.favoriteGame=id;fav.disabled=true;fav.textContent='☆';fav.addEventListener('click',()=>{if(!wonderlandAccountId){location.href='signup.html';return;}const ids=savedFavoriteIds(),next=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];localStorage.setItem('wonderland-favorites-'+wonderlandAccountId,JSON.stringify(next));refreshFavoriteUI();});body.append(title,desc,play,fav);card.append(art,body);gameGrid.append(card)});
refreshFavoriteUI();
const menu=document.getElementById('sideMenu'),scrim=document.getElementById('menuScrim'),menuButton=document.getElementById('menuButton');
function closeSideMenu(){menu?.classList.remove('open');scrim?.classList.remove('open');menu?.setAttribute('aria-hidden','true');menuButton?.setAttribute('aria-expanded','false')}
menuButton?.addEventListener('click',()=>{menu.classList.add('open');scrim.classList.add('open');menu.setAttribute('aria-hidden','false');menuButton.setAttribute('aria-expanded','true')});
document.getElementById('closeMenu')?.addEventListener('click',closeSideMenu);scrim?.addEventListener('click',closeSideMenu);menu?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeSideMenu));
