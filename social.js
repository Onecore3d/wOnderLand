// WonderLand community feed with official TikTok and YouTube embeds.
(()=>{
 const $=id=>document.getElementById(id);
 const ready=!!(window.supabase&&window.WONDERLAND_SUPABASE_URL&&window.WONDERLAND_SUPABASE_ANON_KEY);
 const db=ready?window.supabase.createClient(window.WONDERLAND_SUPABASE_URL,window.WONDERLAND_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null;
 const form=$('socialPostForm'),feed=$('socialFeed'),status=$('socialStatus'),login=$('socialLogin');
 let currentUser=null,embedScriptAdded=false;
 function say(message,error=false){status.textContent=message;status.classList.add('show');status.style.color=error?'#c44848':'';}
 function safeVideoUrl(raw){
  if(!raw)return null;
  try{const u=new URL(raw);const host=u.hostname.toLowerCase();if(!['tiktok.com','www.tiktok.com','vm.tiktok.com','m.tiktok.com','youtube.com','www.youtube.com','youtu.be','m.youtube.com'].includes(host))return null;return u.href;}catch{return null;}
 }
 function videoNode(url){
  if(!url)return null;
  const wrap=document.createElement('div');wrap.className='social-video';
  const u=new URL(url);
  if(u.hostname.includes('tiktok.com')){
   const quote=document.createElement('blockquote');quote.className='tiktok-embed';quote.setAttribute('cite',url);quote.style.maxWidth='100%';quote.style.minWidth='0';quote.style.width='100%';
   const section=document.createElement('section');const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Watch this TikTok';section.append(link);quote.append(section);wrap.append(quote);
   if(!embedScriptAdded){embedScriptAdded=true;const script=document.createElement('script');script.async=true;script.src='https://www.tiktok.com/embed.js';document.body.append(script);}
  }else{
   let id='';if(u.hostname==='youtu.be')id=u.pathname.slice(1).split('/')[0];else if(u.pathname.startsWith('/shorts/'))id=u.pathname.split('/')[2];else id=u.searchParams.get('v')||'';
   if(!/^[A-Za-z0-9_-]{6,20}$/.test(id)){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Watch video on YouTube ↗';a.style.color='#fff';a.style.padding='22px';wrap.append(a);return wrap;}
   const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id);frame.title='YouTube video';frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';wrap.append(frame);
  }
  return wrap;
 }
 function makePost(post,profile){
  const card=document.createElement('article');card.className='social-post';
  const head=document.createElement('div');head.className='social-post-head';
  const avatar=document.createElement('span');avatar.className='social-avatar';avatar.textContent=(profile?.display_name||profile?.username||'W').slice(0,1).toUpperCase();
  const who=document.createElement('div');const author=document.createElement('div');author.className='social-author';author.textContent=profile?.display_name||profile?.username||'WonderLand player';const time=document.createElement('div');time.className='social-time';time.textContent=new Date(post.created_at).toLocaleString();who.append(author,time);head.append(avatar,who);card.append(head);
  const caption=document.createElement('p');caption.className='social-caption';caption.textContent=post.caption;card.append(caption);
  const video=videoNode(post.video_url);if(video)card.append(video);
  if(currentUser&&currentUser.id===post.user_id){const actions=document.createElement('div');actions.className='social-post-actions';const del=document.createElement('button');del.type='button';del.className='social-delete';del.textContent='Delete post';del.addEventListener('click',async()=>{if(!confirm('Delete this post?'))return;const {error}=await db.from('social_posts').delete().eq('id',post.id);if(error)say(error.message,true);else loadFeed();});actions.append(del);card.append(actions);}
  return card;
 }
 async function loadFeed(){
  feed.replaceChildren();const {data:posts,error}=await db.from('social_posts').select('id,user_id,caption,video_url,created_at').order('created_at',{ascending:false}).limit(50);
  if(error){const p=document.createElement('p');p.className='social-empty';p.textContent='The feed could not load right now. Please refresh and try again.';feed.append(p);return;}
  if(!posts?.length){const p=document.createElement('p');p.className='social-empty';p.textContent='No posts yet. Be the first to share something with WonderLand!';feed.append(p);return;}
  const ids=[...new Set(posts.map(p=>p.user_id))];const {data:profiles}=await db.from('profiles').select('id,username,display_name').in('id',ids);const byId=new Map((profiles||[]).map(p=>[p.id,p]));
  posts.forEach(post=>feed.append(makePost(post,byId.get(post.user_id))));
 }
 if(!db){login.hidden=false;form.hidden=true;feed.textContent='Account service is unavailable. Please refresh.';return;}
 db.auth.getSession().then(({data})=>{currentUser=data.session?.user||null;login.hidden=!!currentUser;form.querySelector('button').disabled=!currentUser;loadFeed();});
 db.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;login.hidden=!!currentUser;form.querySelector('button').disabled=!currentUser;loadFeed();});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!currentUser){login.hidden=false;return;}
  const caption=$('socialCaption').value.trim(),raw=$('socialVideoUrl').value.trim(),video=safeVideoUrl(raw);
  if(!caption)return say('Add a caption before sharing.',true);
  if(raw&&!video)return say('Please use a public TikTok or YouTube video link.',true);
  const button=form.querySelector('button');button.disabled=true;button.textContent='Sharing…';
  const {error}=await db.from('social_posts').insert({user_id:currentUser.id,caption,video_url:video});
  button.disabled=false;button.textContent='Share post ↗';
  if(error)say('Could not share your post: '+error.message,true);else{form.reset();say('Your post is live!');await loadFeed();}
 });
})();