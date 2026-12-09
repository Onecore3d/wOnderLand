/* WonderLand Arcade — playable solo game collection */
(() => {
  const params=new URLSearchParams(location.search), id=params.get('game')||'tic';
  const names={
    board:'Board Games',tarot:'Tarot Cards',memory:'Memory Match',rps:'Rock Paper Scissors',snake:'Snake',mines:'Minesweeper','2048':'2048',checkers:'Checkers',chess:'Chess',connect4:'Connect Four',hangman:'Hangman',wordsearch:'Word Search',sudoku:'Sudoku',battleship:'Battleship',dots:'Dots and Boxes',ludo:'Ludo',backgammon:'Backgammon',corners:'Four Corners',trivia:'Trivia Quiz',coin:'Coin Flip',dice:'Dice Roller',tarotjournal:'Tarot Journal',wordladder:'Word Ladder',typing:'Typing Sprint',numberrush:'Number Rush',pattern:'Pattern Puzzle',colormatch:'Color Match',reaction:'Reaction Test',simon:'Simon Says',riddle:'Daily Riddle',scramble:'Word Scramble',anagram:'Anagram Arena',mathdash:'Math Dash',quickquiz:'Quick Quiz',geography:'Geography Quiz',flags:'Flag Match',capitals:'Capital Cities',science:'Science Quiz',history:'History Quiz',musictrivia:'Music Trivia',movietrivia:'Movie Trivia',animalquiz:'Animal Quiz',emojiguess:'Emoji Guess',wordday:'Word of the Day',crossword:'Crossword Mini',nonogram:'Nonogram',kakuro:'Kakuro',tower:'Tower Builder',brickbreaker:'Brick Breaker',pong:'Pong',flappy:'Flappy Flight',asteroids:'Asteroid Dodger',invaders:'Space Invaders',maze:'Maze Runner',platform:'Platform Jump',runner:'Endless Runner',parking:'Parking Puzzle',pipes:'Pipe Connect',lightup:'Light Up',jigsaw:'Jigsaw Puzzle',difference:'Spot the Difference',hidden:'Hidden Objects',sequence:'Memory Sequence',wordbattle:'Word Battle',dotschallenge:'Dots Challenge',hex:'Hex Puzzle',blockpuzzle:'Block Puzzle',bubble:'Bubble Pop',solitaire:'Solitaire',spider:'Spider Solitaire',mahjong:'Mahjong Match',yahtzee:'Yahtzee',minigolf:'Mini Golf'
  };
  const emoji={board:'🎲',tarot:'🃏',memory:'🧠',rps:'✊',snake:'🐍',mines:'💣','2048':'🔢',checkers:'♟️',chess:'♞',connect4:'🔴',hangman:'🔤',wordsearch:'🔎',sudoku:'9️⃣',battleship:'🚢',dots:'🔲',ludo:'🎯',backgammon:'🎲',corners:'🟦',trivia:'💡',coin:'🪙',dice:'🎲',tarotjournal:'🌙',wordladder:'🪜',typing:'⌨️',numberrush:'🔢',pattern:'🧩',colormatch:'🎨',reaction:'⚡',simon:'🟢',riddle:'❓',scramble:'🔠',anagram:'🔡',mathdash:'➗',quickquiz:'🧠',geography:'🌍',flags:'🏳️',capitals:'🏙️',science:'🔬',history:'🏛️',musictrivia:'🎵',movietrivia:'🎬',animalquiz:'🐾',emojiguess:'😎',wordday:'📖',crossword:'📰',nonogram:'⬛',kakuro:'➕',tower:'🏗️',brickbreaker:'🧱',pong:'🏓',flappy:'🐤',asteroids:'☄️',invaders:'👾',maze:'🌀',platform:'🦘',runner:'🏃',parking:'🚗',pipes:'🚰',lightup:'💡',jigsaw:'🧩',difference:'🔍',hidden:'🕵️',sequence:'🧠',wordbattle:'⚔️',dotschallenge:'🔵',hex:'⬡',blockpuzzle:'🟦',bubble:'🫧',solitaire:'🂡',spider:'🕷️',mahjong:'🀄',yahtzee:'🎲',minigolf:'⛳'};
  const title=names[id]||'WonderLand Game', $=s=>document.querySelector(s);
  const modes=$('#modes');
  if(!modes)return;
  modes.innerHTML='';
  const shell=document.createElement('div');shell.className='arcade-shell';
  shell.innerHTML='<div class="arcade-top"><p class="eyebrow">WONDERLAND ARCADE · SOLO PLAY</p><div class="arcade-actions"><button id="rulesBtn" class="arcade-btn" type="button">Rules</button><button id="multiBtn" class="arcade-btn" type="button">Multiplayer</button><button id="guestInvite" class="arcade-btn" type="button">Invite as guest ↗</button><a href="index.html#starter-games">← Game library</a></div></div><h1>'+title+'</h1><p class="muted" id="arcadeIntro">Play, score points and try to beat your best.</p><div class="arcade-stats"><span>Score <b id="score">0</b></span><span>Best <b id="best">0</b></span><button id="restart" class="arcade-btn">Restart</button></div><div id="rulesPanel" class="arcade-rules" hidden></div><div id="playArea" class="play-area"></div><p id="gameMessage" class="game-message" aria-live="polite">Good luck!</p>';
  modes.append(shell);
  const area=$('#playArea'),msg=$('#gameMessage');let score=0,timer=null,cleanup=()=>{};
  const ruleText={
    mines:'Minesweeper: tap a square to reveal it. A number tells you how many mines touch that square. Use a flag to mark a suspected mine (right-click on desktop or long-press on touch). Reveal every safe square to win. Revealing even one mine ends the round immediately.',
    '2048':'2048: slide the board with arrow keys, the on-screen arrows, or a swipe. Matching tiles merge into their sum. Reach 2048 without filling the board.',
    snake:'Snake: steer with arrow keys or swipe. Eat the food to grow and score. Do not hit a wall or your own tail.',
    memory:'Memory Match: flip two cards at a time. Find every matching pair. Remember where each symbol is hidden.',
    connect4:'Connect Four: take turns dropping pieces into columns. The first player to connect four horizontally, vertically, or diagonally wins.',
    sudoku:'Sudoku: fill each row, column, and 3×3 box with digits 1–9 without repeating a digit. Use Check board to validate.',
    chess:'Chess: move pieces according to their standard movement rules. The objective is checkmate. This version is a practice board, not ranked multiplayer.',
    checkers:'Checkers: move diagonally and capture by jumping an opponent. Reach the opposite edge to crown a king.',
    rps:'Rock Paper Scissors: choose rock, paper, or scissors. Rock beats scissors, scissors beat paper, and paper beats rock. First to two wins.',
    hangman:'Hangman: guess letters in the hidden word. Each wrong guess uses one of your six attempts.',
    trivia:'Quiz: choose the correct answer for each question. Correct answers add points; finish the round to see your result.',
    reaction:'Reaction Test: wait until the panel turns green, then tap as quickly as possible. Tapping early resets the attempt.',
    solitaire:'Solitaire: reveal and arrange cards in ascending rank by suit. Aces start each suit and Kings finish it.'
  };
  const rules=ruleText[id]||('How to play '+title+': follow the on-screen objective, use the touch-friendly controls, and complete the round to earn points. Press Restart to start a fresh round. This game currently runs solo on this device.');
  $('#rulesPanel').textContent=rules;
  $('#rulesBtn').onclick=()=>{const p=$('#rulesPanel');p.hidden=!p.hidden};
  $('#guestInvite').onclick=async()=>{const url=new URL('game.html',location.href);url.searchParams.set('game',id);const data={title:'Join my WonderLand game',text:'Play '+title+' with me on WonderLand!',url:url.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url.href);say('Guest game link copied! Send it to your friend.')}else{say('Share this guest link: '+url.href)}}catch(e){if(e.name!=='AbortError')say('Share this link with your friend: '+url.href)}};


  const multiplayerIds=['connect4','rps','chess','checkers','battleship','dots','ludo','backgammon','pong','wordbattle','corners'];
  let multiDb=null,multiRoom=null,multiChannel=null,multiSession=null,multiMode=false;
  if(multiplayerIds.includes(id)&&window.supabase&&window.WONDERLAND_SUPABASE_URL){
    multiDb=window.supabase.createClient(window.WONDERLAND_SUPABASE_URL,window.WONDERLAND_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
  } else { $('#multiBtn').disabled=true; $('#multiBtn').title='This game is not a two-player game.'; }
  async function multiAuth(){
    const got=await multiDb.auth.getSession();multiSession=got.data.session;
    if(!multiSession){const anon=await multiDb.auth.signInAnonymously();if(anon.error){say('Guest multiplayer could not start: '+anon.error.message);return false}multiSession=anon.data.session;localStorage.setItem('wonderland-guest-mode','1')}
    return true;
  }
  function roomLink(r){return location.origin+location.pathname+'?game='+encodeURIComponent(id)+'&invite='+encodeURIComponent(r.invite_code)}
  function showMultiLobby(){
    area.innerHTML='<h2>Play '+title+' online</h2><p>Invite a friend with a private link, or find a random opponent. Guest play uses a temporary account.</p><div class="choice-grid"></div><p id="multiRoomInfo" class="muted"></p>';
    const g=$('.choice-grid');
    g.append(button('Create invite room',()=>createMultiRoom()));
    g.append(button('Find random player',()=>findMultiRoom()));
    const invite=input('Paste invite code');g.append(invite,button('Join room',()=>joinMultiRoom(invite.value.trim())));
  }
  async function createMultiRoom(){
    if(!await multiAuth())return;
    const {data,error}=await multiDb.rpc('create_wonderland_room',{p_game_id:id});
    if(error){say(error.message);return}
    multiRoom=data;multiMode=true;watchMultiRoom();
    const url=roomLink(data);area.innerHTML='<h2>Room created</h2><p>Share this link with your opponent:</p><input class="arcade-input" readonly value="'+url.replace(/"/g,'&quot;')+'"><div class="choice-grid"></div><p id="multiRoomInfo">Waiting for the second player…</p>';
    const g=$('.choice-grid');g.append(button('Copy invite link',async()=>{try{await navigator.clipboard.writeText(url);say('Invite link copied.')}catch{say(url)}}),button('Share link',()=>{if(navigator.share)navigator.share({title:'Join my WonderLand match',url});else say(url)}));
  }
  async function findMultiRoom(){
    if(!await multiAuth())return;say('Finding an opponent…');
    const {data,error}=await multiDb.rpc('find_wonderland_match',{p_game_id:id});
    if(error){say(error.message);return}multiRoom=data;multiMode=true;watchMultiRoom();renderMultiGame();
  }
  async function joinMultiRoom(code){
    if(!await multiAuth())return;
    const {data,error}=await multiDb.rpc('join_wonderland_room',{p_invite_code:code.toUpperCase()});
    if(error){say(error.message);return}multiRoom=data;multiMode=true;watchMultiRoom();renderMultiGame();
  }
  function watchMultiRoom(){
    if(multiChannel)multiDb.removeChannel(multiChannel);
    multiChannel=multiDb.channel('arcade-room-'+multiRoom.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'game_rooms',filter:'id=eq.'+multiRoom.id},e=>{multiRoom=e.new;renderMultiGame()}).subscribe();
    renderMultiGame();
  }
  function renderMultiGame(){
    if(!multiRoom)return;
    const mine=multiSession?.user?.id===multiRoom.host_id?'X':'O',state=multiRoom.state||{};
    area.innerHTML='<p><b>'+ (multiRoom.status==='waiting'?'Waiting for opponent…':multiRoom.status==='finished'?'Match finished':'Live match')+'</b> · You are Player '+mine+'</p><p id="multiTurn"></p><div id="multiBoard"></div><button id="multiCopy" class="arcade-btn">Copy room link</button>';
    $('#multiCopy').onclick=async()=>{const u=roomLink(multiRoom);try{await navigator.clipboard.writeText(u);say('Link copied')}catch{say(u)}};
    if(multiRoom.status==='waiting')return;
    if(id==='connect4')drawConnect4Online(mine,state);
    else if(id==='rps')drawRpsOnline(mine,state);
    else $('#multiBoard').textContent='This game room is connected. Its full online move controls are being added next.';
  }
  async function submitMultiState(next){
    const {data,error}=await multiDb.rpc('submit_wonderland_game_state',{p_room_id:multiRoom.id,p_state:next});
    if(error){say(error.message);return false}multiRoom=data;renderMultiGame();return true;
  }
  function drawConnect4Online(mine,state){
    const board=Array.isArray(state.board)&&state.board.length===42?state.board:Array(42).fill('');
    $('#multiTurn').textContent=state.winner?'Winner: '+state.winner:state.turn===mine?'Your turn':'Opponent’s turn';
    const grid=document.createElement('div');grid.className='connect-grid';
    for(let r=0;r<6;r++)for(let col=0;col<7;col++){
      const b=button(board[r*7+col]||'·',async()=>{
        if(state.turn!==mine||multiRoom.status!=='playing'||state.winner)return;
        const next=[...board];let row=-1;for(let rr=5;rr>=0;rr--)if(!next[rr*7+col]){row=rr;break}if(row<0)return;
        next[row*7+col]=mine;
        let won=false;for(let y=0;y<6;y++)for(let x=0;x<7;x++)if(next[y*7+x]===mine&&[[0,1],[1,0],[1,1],[1,-1]].some(([dy,dx])=>[1,2,3].every(n=>{const yy=y+dy*n,xx=x+dx*n;return yy>=0&&yy<6&&xx>=0&&xx<7&&next[yy*7+xx]===mine})))won=true;
        const full=next.every(Boolean);
        await submitMultiState({board:next,turn:mine==='X'?'O':'X',winner:won?mine:null,finished:won||full});
      });b.disabled=state.turn!==mine||multiRoom.status!=='playing'||!!board[r*7+col]||!!state.winner;grid.append(b);
    }
    $('#multiBoard').append(grid);
  }
  function drawRpsOnline(mine,state){
    const choices=state.choices||{},myChoice=choices[mine],other=mine==='X'?'O':'X';
    $('#multiTurn').textContent=state.winner?'Winner: '+state.winner:myChoice?'Your choice is locked. Waiting for opponent…':'Choose rock, paper or scissors.';
    const g=document.createElement('div');g.className='choice-grid';
    ['Rock ✊','Paper ✋','Scissors ✌️'].forEach((label,i)=>g.append(button(label,async()=>{
      if(myChoice||state.winner||multiRoom.status!=='playing')return;
      const nextChoices={...choices,[mine]:['rock','paper','scissors'][i]};
      let next={...state,choices:nextChoices,turn:other};
      if(nextChoices.X&&nextChoices.O){
        const a=nextChoices.X,b=nextChoices.O,win=a===b?null:((a==='rock'&&b==='scissors')||(a==='scissors'&&b==='paper')||(a==='paper'&&b==='rock')?'X':'O');
        const scores={...(state.scores||{X:0,O:0})};if(win)scores[win]++;
        const done=scores.X===2||scores.O===2;
        next={turn:'X',choices:{},scores,winner:done?(scores.X===2?'X':'O'):null,finished:done,lastRound:win||'draw'};
      }
      await submitMultiState(next);
    })));
    if(state.lastRound)$('#multiTurn').textContent+=' · Previous round: '+state.lastRound;
    if(state.scores)$('#multiTurn').textContent+=' · Score X '+state.scores.X+' — O '+state.scores.O;
    $('#multiBoard').append(g);
  }
  $('#multiBtn').onclick=()=>{
    if(!multiDb){say('Multiplayer is not available for this game.');return}
    if(!multiMode)showMultiLobby();else renderMultiGame();
  };
  const incomingInvite=new URLSearchParams(location.search).get('invite');
  if(incomingInvite&&multiplayerIds.includes(id)&&multiDb){multiAuth().then(ok=>{if(ok)joinMultiRoom(incomingInvite)});}

  const bestKey='wonderland-best-'+id, bestEl=$('#best');bestEl.textContent=localStorage.getItem(bestKey)||'0';
  function points(n=1){score+=n;$('#score').textContent=score;if(score>+(localStorage.getItem(bestKey)||0)){localStorage.setItem(bestKey,score);bestEl.textContent=score}}
  function say(t){msg.textContent=t}
  function button(text,fn){const b=document.createElement('button');b.className='arcade-btn';b.textContent=text;b.addEventListener('click',fn);return b}
  function input(placeholder='Your answer'){const x=document.createElement('input');x.className='arcade-input';x.placeholder=placeholder;x.autocomplete='off';return x}
  function choices(q,opts,answer,explain=''){area.innerHTML='<h2>'+q+'</h2>';const box=document.createElement('div');box.className='choice-grid';opts.forEach(o=>box.append(button(o,()=>{box.querySelectorAll('button').forEach(b=>b.disabled=true);if(o===answer){points(10);say('Correct! '+explain)}else say('Not quite — the answer is '+answer+'. '+explain)})));area.append(box)}
  function quiz(){const sets={
    geography:[['Which is the largest ocean?',['Atlantic','Indian','Pacific','Arctic'],'Pacific'],['Which country has the city of Kyoto?',['China','Japan','Thailand','Korea'],'Japan'],['The Nile flows through which continent?',['Asia','Africa','Europe','South America'],'Africa']],
    flags:[['Which country uses a maple leaf on its flag?',['Canada','Austria','Peru','Greece'],'Canada'],['Which flag is blue and yellow?',['Ukraine','Italy','Japan','France'],'Ukraine']],
    capitals:[['What is the capital of Italy?',['Rome','Milan','Venice','Naples'],'Rome'],['What is the capital of Japan?',['Osaka','Tokyo','Kyoto','Nagoya'],'Tokyo']],
    science:[['Which planet is known as the Red Planet?',['Venus','Mars','Jupiter','Mercury'],'Mars'],['What gas do plants absorb?',['Oxygen','Nitrogen','Carbon dioxide','Helium'],'Carbon dioxide']],
    history:[['The pyramids of Giza are in which country?',['Egypt','Mexico','Greece','India'],'Egypt'],['Who was the first person to walk on the Moon?',['Yuri Gagarin','Neil Armstrong','Buzz Aldrin','John Glenn'],'Neil Armstrong']],
    musictrivia:[['Which family does a violin belong to?',['Brass','Strings','Woodwind','Percussion'],'Strings'],['How many keys does a standard piano have?',['66','76','88','96'],'88']],
    movietrivia:[['Which genre usually features animated drawings or CGI characters?',['Western','Animation','Noir','Documentary'],'Animation'],['What do we call the written dialogue and directions for a film?',['Score','Script','Poster','Trailer'],'Script']],
    animalquiz:[['Which mammal can fly?',['Penguin','Bat','Ostrich','Lizard'],'Bat'],['What is a baby frog called?',['Cub','Tadpole','Calf','Pup'],'Tadpole']],
    quickquiz:[['How many sides does a hexagon have?',['5','6','7','8'],'6'],['Which number is prime?',['9','15','17','21'],'17']],
    trivia:[['Which instrument has black and white keys?',['Flute','Piano','Drum','Trumpet'],'Piano'],['How many days are in a leap year?',['364','365','366','367'],'366']]
  };
  const set=sets[id]||sets.trivia;let index=0,correct=0;
  function next(){if(index>=set.length){area.innerHTML='<h2>Round complete!</h2><p>You got '+correct+' out of '+set.length+'.</p>';area.append(button('Play again',()=>{index=0;correct=0;next()}));return}const [q,o,a]=set[index++];area.innerHTML='<p>Question '+index+' / '+set.length+'</p>';const old=points;choices(q,o,a);const buttons=area.querySelectorAll('button');buttons.forEach(b=>b.addEventListener('click',()=>{if(b.textContent===a)correct++;area.append(button('Next question →',next))},{once:true}))}
  next()}
  function wordGame(){const words=['wonder','planet','garden','puzzle','friend','silver','castle','rocket','orange','bridge'];let word=words[Math.floor(Math.random()*words.length)].toUpperCase(),tries=6,used=[];
    const render=()=>{area.innerHTML='<h2>'+word.split('').map(c=>used.includes(c)?c:'_').join(' ')+'</h2><p>Guesses left: '+tries+'</p><div class="letter-grid"></div>';const grid=$('.letter-grid');'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c=>grid.append(button(c,()=>{if(used.includes(c)||tries<=0)return;used.push(c);if(!word.includes(c))tries--;else points(2);if(word.split('').every(x=>used.includes(x))){points(15);say('You solved it!')}else if(!tries)say('The word was '+word);render()})))};render()}
  function scramble(){const words=['wonderland','adventure','rainbow','friendship','galaxy','treasure','sunshine','mystery'];let w=words[Math.floor(Math.random()*words.length)],mix=w.split('').sort(()=>Math.random()-.5).join('').toUpperCase();area.innerHTML='<h2>'+mix+'</h2><p>Unscramble the letters.</p>';const x=input();area.append(x,button('Check',()=>{if(x.value.trim().toLowerCase()===w){points(15);say('Correct!');scramble()}else say('Try again.')}))}
  function reaction(){area.innerHTML='<div class="reaction-pad">Wait for green…</div>';const pad=$('.reaction-pad');let start=0,ready=false;const delay=1200+Math.random()*2800;timer=setTimeout(()=>{ready=true;pad.classList.add('go');pad.textContent='TAP NOW!';start=performance.now()},delay);pad.onclick=()=>{if(!ready){clearTimeout(timer);say('Too soon! Press Restart to try again.');pad.textContent='Too soon!';return}const ms=Math.round(performance.now()-start);points(Math.max(1,Math.round(1000/ms)));pad.textContent=ms+' ms';say('Reaction time: '+ms+' ms.');pad.onclick=null}}
  function memory(){let cards=[...'AABBCCDDEEFF'].sort(()=>Math.random()-.5),open=[],matched=0;area.innerHTML='<div class="memory-grid"></div>';const grid=$('.memory-grid');cards.forEach((v,i)=>{const b=button('?',()=>{if(b.disabled||open.length===2)return;b.textContent=v;open.push([b,v]);if(open.length===2){if(open[0][1]===open[1][1]){open.forEach(x=>x[0].disabled=true);matched+=2;points(5);open=[];if(matched===cards.length)say('All pairs found!')}else setTimeout(()=>{open.forEach(x=>x[0].textContent='?');open=[]},650)}});b.classList.add('memory-card');grid.append(b)})}
  function connect(){let board=Array(42).fill(''),turn='🔴';const draw=()=>{area.innerHTML='<p>Drop a piece into a column. First to connect four wins.</p><div class="connect-grid"></div>';const g=$('.connect-grid');for(let r=0;r<6;r++)for(let c=0;c<7;c++){const b=button(board[r*7+c]||'·',()=>{for(let rr=5;rr>=0;rr--)if(!board[rr*7+c]){board[rr*7+c]=turn;break}if(won()){say(turn+' wins!');points(20);g.querySelectorAll('button').forEach(x=>x.disabled=true);return}turn=turn==='🔴'?'🟡':'🔴';if(turn==='🟡'){const c2=Math.floor(Math.random()*7);for(let rr=5;rr>=0;rr--)if(!board[rr*7+c2]){board[rr*7+c2]='🟡';break}turn='🔴'}draw()});g.append(b)}};function won(){for(let r=0;r<6;r++)for(let c=0;c<7;c++){const v=board[r*7+c];if(v&&[[0,1],[1,0],[1,1],[1,-1]].some(([dr,dc])=>[1,2,3].every(n=>{let y=r+dr*n,x=c+dc*n;return y>=0&&y<6&&x>=0&&x<7&&board[y*7+x]===v})))return true}return false}draw()}
  function mine(){
    const n=64,bombCount=9,bombs=new Set();while(bombs.size<bombCount)bombs.add(Math.floor(Math.random()*n));
    const opened=new Set(),flags=new Set();let lost=false,won=false,longPressTimer=null;
    const count=i=>{const r=Math.floor(i/8),c=i%8;let k=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const y=r+dr,x=c+dc;if(y>=0&&y<8&&x>=0&&x<8&&bombs.has(y*8+x))k++}return k};
    const draw=()=>{area.innerHTML='<p>8×8 board · 9 mines · Reveal every safe square. A single mine means you lose.</p><p>Flags: '+flags.size+' / '+bombCount+'</p><div class="mine-grid"></div>';const g=$('.mine-grid');
      for(let i=0;i<n;i++){const b=button(opened.has(i)?(bombs.has(i)?'💣':count(i)||'·'):(flags.has(i)?'🚩':''),()=>{if(lost||won||opened.has(i)||flags.has(i))return;if(bombs.has(i)){lost=true;opened.add(i);bombs.forEach(x=>opened.add(x));draw();say('💥 Mine hit — you lose. Start a new board with Restart.');g.querySelectorAll('button').forEach(x=>x.disabled=true);return}opened.add(i);points(1);if(opened.size===n-bombCount){won=true;say('🎉 Board cleared — you win!')}draw();if(lost||won)g.querySelectorAll('button').forEach(x=>x.disabled=true)});
        b.setAttribute('aria-label',opened.has(i)?'Revealed square':'Hidden square');
        b.oncontextmenu=e=>{e.preventDefault();if(lost||won||opened.has(i))return;flags.has(i)?flags.delete(i):flags.add(i);draw()};
        b.addEventListener('touchstart',()=>{longPressTimer=setTimeout(()=>{if(!lost&&!won&&!opened.has(i)){flags.has(i)?flags.delete(i):flags.add(i);draw()}},480)},{passive:true});
        ['touchend','touchmove','touchcancel'].forEach(ev=>b.addEventListener(ev,()=>clearTimeout(longPressTimer),{passive:true}));
        g.append(b)
      }
    };draw()
  }
  function game2048(){let b=Array(16).fill(0);const spawn=()=>{let z=b.map((v,i)=>v?null:i).filter(v=>v!==null);if(z.length)b[z[Math.floor(Math.random()*z.length)]]=Math.random()<.9?2:4};spawn();spawn();const draw=()=>{area.innerHTML='<p>Use arrow keys or swipe to combine matching tiles.</p><div class="tile-grid"></div>';const g=$('.tile-grid');b.forEach(v=>{const x=document.createElement('div');x.className='tile';x.textContent=v||'';g.append(x)})};function slide(dir){let old=b.join(',');for(let k=0;k<4;k++){let ids=Array.from({length:4},(_,i)=>dir==='left'||dir==='right'?k*4+i:i*4+k);if(dir==='right'||dir==='down')ids.reverse();let vals=ids.map(i=>b[i]).filter(Boolean),out=[];for(let i=0;i<vals.length;i++){if(vals[i]===vals[i+1]){out.push(vals[i]*2);points(vals[i]*2);i++}else out.push(vals[i])}while(out.length<4)out.push(0);ids.forEach((idx,i)=>b[idx]=out[i])}if(old!==b.join(','))spawn();draw()}document.onkeydown=e=>{let d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(d){e.preventDefault();slide(d)}};let sx=0,sy=0;area.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});area.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>24)slide(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},{passive:true});['←','→','↑','↓'].forEach((v,i)=>area.append(button(v,()=>slide(['left','right','up','down'][i]))));draw()}
  function dice(){const n=id==='yahtzee'?5:1;area.innerHTML='<h2 id="roll">'+('⚄ '.repeat(n))+'</h2>';area.append(button('Roll dice',()=>{const rolls=Array.from({length:n},()=>1+Math.floor(Math.random()*6));$('#roll').textContent=rolls.map(x=>['','⚀','⚁','⚂','⚃','⚄','⚅'][x]).join(' ');points(rolls.reduce((a,b)=>a+b,0));say('You rolled: '+rolls.join(', '))}))}
  function chance(){area.innerHTML='<h2>Choose your call</h2>';['Heads','Tails'].forEach(v=>area.append(button(v,()=>{const r=Math.random()<.5?'Heads':'Tails';say(r+'! '+(r===v?'You win!':'Try again.'));if(r===v)points(5)})))}
  function rps(){area.innerHTML='<h2>Best of three</h2>';let you=0,bot=0;['Rock ✊','Paper ✋','Scissors ✌️'].forEach((v,i)=>area.append(button(v,()=>{const j=Math.floor(Math.random()*3),a=['Rock','Paper','Scissors'];let res=i===j?'Draw':(i-j+3)%3===1?'You win':'Bot wins';if(res==='You win'){you++;points(3)}if(res==='Bot wins')bot++;say(res+' · You '+you+' — '+bot+' Bot')})))}
  function math(){let a=2+Math.floor(Math.random()*20),b=2+Math.floor(Math.random()*12),op=['+','−','×'][Math.floor(Math.random()*3)],ans=op==='+'?a+b:op==='−'?a-b:a*b;area.innerHTML='<h2>'+a+' '+op+' '+b+' = ?</h2>';const x=input('Answer');area.append(x,button('Check',()=>{if(+x.value===ans){points(10);say('Correct!');math()}else say('Try again.')}))}
  function pattern(){let start=2+Math.floor(Math.random()*8),step=2+Math.floor(Math.random()*5),ans=start+step*4;area.innerHTML='<h2>'+[0,1,2,3].map(i=>start+step*i).join(' · ')+' · ?</h2><p>What comes next?</p>';const x=input('Next number');area.append(x,button('Check',()=>{if(+x.value===ans){points(10);say('Exactly!');pattern()}else say('Try again.')}))}
  function typing(){const phrase=['WonderLand is a place to play and explore.','Every adventure starts with one step.','Friends make every game more fun.'][Math.floor(Math.random()*3)];area.innerHTML='<h2>Type this sentence</h2><blockquote>'+phrase+'</blockquote>';const x=input('Start typing…');area.append(x);x.addEventListener('input',()=>{if(x.value===phrase){points(30);say('Perfect typing!');typing()}})}
  function sequence(){let seq=Array.from({length:5},()=>Math.floor(Math.random()*4)),labels=['🔴','🔵','🟢','🟡'];area.innerHTML='<h2>Memorize the sequence</h2><p id="seq">'+seq.map(i=>labels[i]).join(' ')+'</p>';area.append(button('Hide sequence',()=>{$('#seq').textContent='? ? ? ? ?';const x=input('Enter colors e.g. red blue green');area.append(x,button('Check',()=>{const ans=seq.map(i=>['red','blue','green','yellow'][i]).join(' ');if(x.value.trim().toLowerCase()===ans){points(20);say('Great memory!')}else say('Sequence: '+ans)}))}))}
  function sudoku(){const base=[[1,2,3,4,5,6,7,8,9],[4,5,6,7,8,9,1,2,3],[7,8,9,1,2,3,4,5,6],[2,3,4,5,6,7,8,9,1],[5,6,7,8,9,1,2,3,4],[8,9,1,2,3,4,5,6,7],[3,4,5,6,7,8,9,1,2],[6,7,8,9,1,2,3,4,5],[9,1,2,3,4,5,6,7,8]];let puzzle=base.map(row=>row.map(v=>Math.random()<.55?'':v));area.innerHTML='<p>Fill the empty squares. This practice board has a valid solution.</p><div class="sudoku-grid"></div>';const g=$('.sudoku-grid');puzzle.forEach((row,r)=>row.forEach((v,c)=>{const x=input(v||'');x.maxLength=1;x.inputMode='numeric';x.value=v||'';x.disabled=!!v;x.classList.add('sudoku-cell');g.append(x)}));area.append(button('Check board',()=>{let ok=true;g.querySelectorAll('input').forEach((x,i)=>{if(+x.value!==base[Math.floor(i/9)][i%9])ok=false});if(ok){points(100);say('Sudoku solved!')}else say('Some cells are incorrect.')}))}
  function snake(){area.innerHTML='<canvas width="360" height="360" class="arcade-canvas"></canvas><p>Use arrow keys or swipe to steer. Eat the food.</p>';const c=$('canvas'),ctx=c.getContext('2d');let s=[[8,8],[7,8],[6,8]],d=[1,0],food=[12,8],alive=true;function tick(){if(!alive)return;let h=[s[0][0]+d[0],s[0][1]+d[1]];if(h[0]<0||h[0]>17||h[1]<0||h[1]>17||s.some(p=>p[0]===h[0]&&p[1]===h[1])){alive=false;say('Game over! Score: '+score);return}s.unshift(h);if(h[0]===food[0]&&h[1]===food[1]){points(1);food=[Math.floor(Math.random()*18),Math.floor(Math.random()*18)]}else s.pop();ctx.clearRect(0,0,360,360);ctx.fillStyle='#8b5bd6';s.forEach(p=>ctx.fillRect(p[0]*20,p[1]*20,18,18));ctx.fillStyle='#e2a52c';ctx.fillRect(food[0]*20,food[1]*20,18,18);timer=setTimeout(tick,125)}document.onkeydown=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(m&&m[0]!==-d[0]&&m[1]!==-d[1])d=m};let sx=0,sy=0;c.addEventListener('touchstart',e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},{passive:true});c.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>18){const m=Math.abs(dx)>Math.abs(dy)?(dx>0?[1,0]:[-1,0]):(dy>0?[0,1]:[0,-1]);if(m[0]!==-d[0]&&m[1]!==-d[1])d=m}},{passive:true});tick()}
  function genericPuzzle(){
    const tasks={corners:['Pick a corner','Top left','Top right','Bottom left','Bottom right'],tarot:['Choose a card for a reflection','The Star','The Sun','The Moon','The World'],tarotjournal:['Write a note about today','Grateful','Curious','Brave','Hopeful'],wordsearch:['Find the hidden word: PLANET','P L A N E T','P L A N X T','P L X N E T','P L A X X T'],dots:['Complete a box by choosing a line','Top','Right','Bottom','Left'],dotschallenge:['Connect the matching dots','Blue','Purple','Green','Orange'],colormatch:['Choose the color named: BLUE','Blue','Red','Green','Yellow'],riddle:['What has keys but cannot open locks?','Piano','Map','Clock','Book'],emojiguess:['Guess the phrase: 🌧️ + 🐱 + 🐶','Raining cats and dogs','Pet shop','Weather report','Animal party'],wordday:['Guess today’s practice word: something you explore','World','Game','Food','Sleep'],hidden:['Find the hidden star among shapes','⭐','●','▲','■'],difference:['Find the different symbol','● ● ● ▲ ●','● ● ● ● ●','▲ ▲ ▲ ▲ ▲','■ ■ ■ ■ ■'],lightup:['Turn on the light by choosing a switch','Switch A','Switch B','Switch C','Switch D'],pipes:['Choose the pipe direction to connect the flow','↑','→','↓','←'],parking:['Which car blocks the exit?','Red car','Blue car','Green car','Yellow car'],maze:['Choose the path to reach the exit','North','South','East','West'],minigolf:['Choose a shot power','Soft','Medium','Strong','Very strong']};
    const t=tasks[id];
    if(!t){area.innerHTML='<h2>More adventures are on the way</h2><p>This game mode is not ready yet, so it will not award points for random clicks.</p>';return}
    area.innerHTML='<h2>'+t[0]+'</h2>';
    const box=document.createElement('div');box.className='choice-grid';
    t.slice(1).forEach((v,i)=>box.append(button(v,()=>{box.querySelectorAll('button').forEach(b=>b.disabled=true);if(i===0){points(5);say('Correct! You completed the challenge.')}else say('Not quite — try a new round.')})));
    area.append(box);
  }
  function checkers(){
    const board=Array(64).fill(null);for(let r=0;r<3;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r*8+c]='b';for(let r=5;r<8;r++)for(let c=0;c<8;c++)if((r+c)%2)board[r*8+c]='r';
    let selected=null,turn='r',ended=false;
    const movesFrom=i=>{const p=board[i];if(!p)return[];const side=p.toLowerCase(),king=p!==side,row=Math.floor(i/8),col=i%8,dirs=king?[-1,1].flatMap(d=>[[-1,d],[1,d]]):side==='r'?[[-1,-1],[-1,1]]:[[1,-1],[1,1]],out=[];dirs.forEach(([dr,dc])=>{const y=row+dr,x=col+dc;if(y<0||y>7||x<0||x>7)return;const j=y*8+x;if(!board[j])out.push({from:i,to:j,capture:null});else if(board[j].toLowerCase()!==side){const yy=y+dr,xx=x+dc;if(yy>=0&&yy<8&&xx>=0&&xx<8&&!board[yy*8+xx])out.push({from:i,to:yy*8+xx,capture:j})}});return out};
    const allMoves=side=>board.flatMap((p,i)=>p&&p.toLowerCase()===side?movesFrom(i):[]);
    const hasCapture=side=>allMoves(side).some(m=>m.capture!==null);
    const legal=side=>allMoves(side).filter(m=>!hasCapture(side)||m.capture!==null);
    const promote=(p,to)=>p==='r'&&Math.floor(to/8)===0?'R':p==='b'&&Math.floor(to/8)===7?'B':p;
    const draw=()=>{area.innerHTML='<p>You are red. Capture black pieces, reach the far edge to become a king. Captures are mandatory.</p><div class="checkers-board"></div>';const g=$('.checkers-board');g.style.display='grid';g.style.gridTemplateColumns='repeat(8,minmax(0,1fr))';g.style.maxWidth='440px';g.style.margin='12px auto';for(let i=0;i<64;i++){const p=board[i],b=button(p?(p==='r'?'🔴':p==='R'?'👑':'⚫'):'',()=>tap(i));b.style.aspectRatio='1';b.style.minWidth='0';b.style.padding='0';b.style.borderRadius='3px';b.style.background=(Math.floor(i/8)+i%8)%2?'#8a8a8a':'#eee';b.style.color='#111';if(selected===i)b.style.outline='3px solid #e3b24d';g.append(b)}};
    function finishGame(){const red=allMoves('r').length,black=allMoves('b').length;if(!board.some(p=>p&&p.toLowerCase()==='b')||!black){ended=true;say('You win the checkers match! +50 points');points(50)}else if(!board.some(p=>p&&p.toLowerCase()==='r')||!red){ended=true;say('The computer wins this round. Press Restart to play again.')} }
    function apply(m){const p=board[m.from];board[m.from]=null;board[m.to]=promote(p,m.to);if(m.capture!==null)board[m.capture]=null;selected=null;turn=turn==='r'?'b':'r';draw();finishGame();if(!ended&&turn==='b')timer=setTimeout(botMove,380)}
    function tap(i){if(ended||turn!=='r')return;if(selected!==null){const m=legal('r').find(x=>x.from===selected&&x.to===i);if(m){apply(m);return}}if(board[i]&&board[i].toLowerCase()==='r'){selected=i;draw()}else{selected=null;draw()}}
    function botMove(){if(ended)return;const options=legal('b');if(!options.length){finishGame();return}const captures=options.filter(m=>m.capture!==null),pool=captures.length?captures:options;applyBot(pool[Math.floor(Math.random()*pool.length)])}
    function applyBot(m){const p=board[m.from];board[m.from]=null;board[m.to]=promote(p,m.to);if(m.capture!==null)board[m.capture]=null;turn='r';draw();finishGame()}
    draw();
  }
  function simpleBoard(){let n=id==='hex'?19:25,vals=Array(n).fill('');area.innerHTML='<p>Take turns with the practice opponent. Make a line or complete the board.</p><div class="simple-grid"></div>';const g=$('.simple-grid');let turn='X';vals.forEach((v,i)=>g.append(button('·',()=>{if(vals[i])return;vals[i]=turn;const b=g.children[i];b.textContent=turn;b.disabled=true;turn=turn==='X'?'O':'X';if(vals.every(Boolean)){say('Board complete!');points(20)}})))}
  function blockGame(){let n=36,filled=new Set();area.innerHTML='<p>Tap squares to build rows. Fill a row to score.</p><div class="block-grid"></div>';const g=$('.block-grid');for(let i=0;i<n;i++)g.append(button('·',()=>{if(filled.has(i))return;filled.add(i);g.children[i].textContent='🟪';points(1);if(filled.size===n){say('Board filled!');points(20)}}))}
  function bubble(){let cols=['🔴','🟡','🔵','🟢','🟣'],arr=Array.from({length:30},()=>cols[Math.floor(Math.random()*5)]);area.innerHTML='<p>Tap a bubble group to pop matching colors.</p><div class="bubble-grid"></div>';const g=$('.bubble-grid');arr.forEach((v,i)=>g.append(button(v,()=>{let count=0;for(let j=0;j<arr.length;j++)if(arr[j]===v&&g.children[j].textContent!=='·'){g.children[j].textContent='·';count++}points(count);say('Popped '+count+' bubbles!')})))}
  function action(){let target=0,round=0;area.innerHTML='<h2>Tap the target as it appears</h2><div class="target-grid"></div>';const g=$('.target-grid');for(let i=0;i<25;i++)g.append(button('·',()=>{if(i===target){points(5);round++;say('Hit! '+round+' / 15');if(round>=15){say('You cleared the challenge!');return}target=Math.floor(Math.random()*25);draw()}else say('Missed — try the highlighted tile.')}));function draw(){g.querySelectorAll('button').forEach((b,i)=>{b.textContent=i===target?'🎯':'·';b.classList.toggle('target',i===target)})}target=Math.floor(Math.random()*25);draw()}
  function solitaire(){const suits=['♠','♥','♦','♣'],cards=[];for(let v=1;v<=13;v++)for(const s of suits)cards.push({v,s});cards.sort(()=>Math.random()-.5);area.innerHTML='<p>Sort the deck from Ace to King by suit. Select cards in order.</p><div class="card-row"></div>';const g=$('.card-row');let next=1;cards.forEach(c=>{const b=button(c.v===1?'A'+c.s:c.v===11?'J'+c.s:c.v===12?'Q'+c.s:c.v===13?'K'+c.s:c.v+c.s,()=>{if(c.v===next){b.disabled=true;points(2);next++;if(next===14)say('Suit sequence complete!')}else say('Find the next rank: '+next)});g.append(b)})}
  function play(){if(window.WonderlandGames){const stop=window.WonderlandGames.start(id,{area,button,input,points,say});if(stop){cleanup=stop;return}}const quizIds=['trivia','quickquiz','geography','flags','capitals','science','history','musictrivia','movietrivia','animalquiz'];if(quizIds.includes(id))return quiz();if(['hangman'].includes(id))return wordGame();if(['scramble','anagram','wordladder','wordbattle'].includes(id))return scramble();if(['reaction'].includes(id))return reaction();if(['memory','mahjong','jigsaw'].includes(id))return memory();if(['connect4'].includes(id))return connect();if(['mines','battleship'].includes(id))return mine();if(id==='2048')return game2048();if(['dice','yahtzee','backgammon','ludo'].includes(id))return dice();if(['solitaire','spider'].includes(id))return solitaire();if(id==='coin')return chance();if(id==='rps')return rps();if(['mathdash','numberrush','kakuro'].includes(id))return math();if(['pattern'].includes(id))return pattern();if(id==='typing')return typing();if(['simon','sequence'].includes(id))return sequence();if(id==='sudoku')return sudoku();if(id==='snake')return snake();if(['corners','tarot','tarotjournal','wordsearch','dots','dotschallenge','colormatch','riddle','emojiguess','wordday','hidden','difference','lightup','pipes','parking','maze','minigolf'].includes(id))return genericPuzzle();if(id==='checkers')return checkers();if(['chess','board'].includes(id))return simpleBoard();if(['hex','blockpuzzle','nonogram','crossword'].includes(id))return blockGame();if(id==='bubble')return bubble();if(['tower','brickbreaker','pong','flappy','asteroids','invaders','platform','runner'].includes(id))return action();return genericPuzzle()}
  function restart(){clearTimeout(timer);cleanup();score=0;$('#score').textContent='0';document.onkeydown=null;say('New round started.');play()}
  const mobileStyle=document.createElement('style');mobileStyle.textContent=`
    .arcade-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
    .arcade-actions a{font-size:13px}
    .arcade-rules{margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);line-height:1.6;font-size:14px}
    .arcade-btn{touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent}
    .mine-grid .arcade-btn{aspect-ratio:1;min-width:0;padding:3px;font-size:clamp(11px,3vw,17px)}
    .connect-grid .arcade-btn{min-width:0;padding:2px;font-size:clamp(12px,3vw,19px);aspect-ratio:1}
    .play-area{min-width:0;touch-action:pan-y}
    .arcade-canvas{width:min(100%,420px);height:auto;touch-action:none}
    @media(max-width:600px){.arcade-shell{width:100%;padding:0 2px}.arcade-actions{width:100%;gap:6px}.arcade-actions .arcade-btn{flex:1;padding:9px 7px;font-size:12px}.arcade-top{display:block}.arcade-top>.eyebrow{margin-bottom:8px}.arcade-stats{display:flex;gap:8px;align-items:center}.arcade-stats span{font-size:12px}.play-area{padding:10px 0}.mine-grid{grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}.mine-grid .arcade-btn{min-height:0;border-radius:5px}.memory-grid{gap:6px}.memory-card{min-height:clamp(48px,13vw,66px)}.tile-grid{max-width:100%;gap:5px}.tile{font-size:clamp(15px,5vw,22px)}.arcade-input{width:100%;max-width:100%;margin:8px 0}.choice-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.choice-grid .arcade-btn{min-height:48px;white-space:normal}.letter-grid{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.letter-grid .arcade-btn{min-width:0;padding:7px 2px}.sudoku-grid{width:100%;gap:2px}.sudoku-cell{height:clamp(26px,8vw,36px);font-size:12px}.connect-grid{gap:3px}.card-row{gap:4px}.reaction-pad{min-height:170px;touch-action:manipulation}}
  `;document.head.append(mobileStyle);
  $('#restart').onclick=restart;play();
})();