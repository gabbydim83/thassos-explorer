const $=s=>document.querySelector(s),bar=$('#bar'),main=$('#main'),foot=$('#foot'),dlg=$('#dialog')
const paths={search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',heart:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',menu:'M3 5h18M3 12h18M3 19h18',x:'M5 5l14 14M5 19 19 5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',arrow:'M3 12h17M14 5l7 7-7 7',pause:'M8 5v14M16 5v14',play:'M6 4v16l14-8Z',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',wave:'M2 14q3-3 7 0t7 0 6 0M2 19q3-3 7 0t7 0 6 0M6 10a6 6 0 0 1 12 0',people:'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21a7 7 0 0 1 14 0M16 4q6 4 0 8M18 15q5 1 5 6',bed:'M2 20V5m0 11h20v4M2 10h6v6m0-5h11q3 0 3 5',home:'M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',share:'M5 10H3v11h18V10h-2M12 15V2M7 7l5-5 5 5'}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
let lang=localStorage.thLang==='ro'?'ro':'en',saved=JSON.parse(localStorage.thSaved||'[]'),items=[],idx=0,stopped=matchMedia('(prefers-reduced-motion: reduce)').matches,timer,lightIndex=0,lightItem,syncStatus='',lastCheck=0,working=false
const tr=(a,b)=>lang==='en'?a:b,txt=x=>x.content[lang],name=x=>x.cat==='beaches'&&x.slug==='aliki'?'Aliki Beach':txt(x).name.replace(/\s*\(.+?\)$/,'').trim(),find=k=>items.find(x=>x.key===k),href=x=>'#/'+x.key
const defs={beaches:['Beaches','Plaje','Island shores','Litoral'],accommodations:['Places to stay','Cazări','Stay on Thassos','Sejur în Thassos'],restaurants:['Restaurants','Restaurante','Taste the island','Gusturile insulei'],'beach-bars':['Beach bars','Beach baruri','By the water','La malul mării'],attractions:['Things to see','Atracții','Nature & culture','Natură și cultură'],'local-eats-drinks':['Cafés & snacks','Cafenele și gustări','Local favourites','Arome locale'],services:['Island experiences','Experiențe','Out on the water','Aventuri pe apă'],areas:['Towns & villages','Localități','Around Thassos','Descoperă insula'],saved:['Saved places','Favorite'],search:['Explore Thassos','Explorează Thassos']}
const group=x=>['religious-sites','heritage'].includes(x.cat)?'attractions':x.cat,label=(k,i=0)=>defs[k]?.[i+(lang==='ro'?1:0)]||words(k),cats=()=>[...new Set(['beaches','accommodations','restaurants','beach-bars','attractions','local-eats-drinks','services','areas',...items.map(group)])],by=k=>items.filter(x=>group(x)===k),route=()=>location.hash.slice(2)
const logo='<a class=brand href="#/"><svg viewBox="0 0 50 48" stroke="none" style="stroke:none"><g transform="translate(2 5)"><path fill="#1164aa" d="M1 4Q12-2 23 3T47 2V29Q35 35 23 30T1 31Z"/><g stroke="white" stroke-width="3" stroke-linecap="butt" style="stroke-linecap:butt"><path d="M16 5Q19 5 23 7.5T47 6.5M16 11Q19 11 23 13.5T47 12.5M1 20.5Q12 14.5 23 19.5T47 18.5M1 26.5Q12 20.5 23 25.5T47 24.5M8.5 1.4V16.5M1 11.5Q8 8 16 8.3"/></g><path fill="#008982" d="M1 36Q12 29 23 34T47 33Q35 43 23 38T1 36Z"/></g></svg><span>Thassos<small>Explorer</small></span></a>'
function btn(icon,action,alt,cl='round'){return '<button class="'+cl+'" aria-label="'+esc(alt)+'" onclick="'+action+'">'+ic(icon)+'</button>'}
function header(){
 const links=[['',tr('Discover','Descoperă')],['beaches',label('beaches')],['accommodations',tr('Stays','Cazări')],['restaurants',tr('Food & drink','Gastronomie')],['attractions',tr('Things to do','Activități')]]
 bar.innerHTML=logo+'<nav>'+links.map(([k,n])=>'<a class="'+(route().split('/')[0]===k?'active':'')+'" href="#/'+k+'">'+n+'</a>').join('')+'</nav><div class=tools>'+btn('search','goSearch()',tr('Search','Caută'),'')+'<button class=flex onclick="language()">'+ic('globe')+lang.toUpperCase()+'</button><a class="fav '+(saved.length?'saved':'')+'" href="#/saved" aria-label="'+label('saved')+'">'+ic('heart')+'</a>'+btn('menu','menu()',tr('All categories','Toate categoriile'),'')+'</div>'
 foot.innerHTML=logo+'<span class=sub>'+tr('Check details before travelling','Verifică detaliile înainte de călătorie')+'</span><button class=sub onclick="refresh(true)">'+esc(syncStatus||tr('Refresh places','Actualizează locațiile'))+' ↻</button>'
}
function language(){lang=lang==='en'?'ro':'en';localStorage.thLang=lang;render()}
function menu(){dlg.className='menu';dlg.innerHTML='<div class=rowhead>'+logo+btn('x','dlg.close()',tr('Close','Închide'))+'</div>'+cats().map(k=>'<a href="#/'+k+'">'+esc(label(k))+' · '+by(k).length+'</a>').join('')+'<a href="#/saved">'+label('saved')+' · '+saved.length+'</a>';dlg.showModal()}
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a'))dlg.close()}
function goSearch(){location.hash='/search';$('#query')?.focus()}
function save(x,cl='save'){return '<button data-save="'+x.key+'" aria-label="'+tr('Save','Salvează')+'" aria-pressed="'+saved.includes(x.key)+'" class="round '+cl+(saved.includes(x.key)?' saved':'')+'" onclick="toggle(this)">'+ic('heart')+'</button>'}
function toggle(el){let k=el.dataset.save;saved=saved.includes(k)?saved.filter(v=>v!==k):[...saved,k];localStorage.thSaved=JSON.stringify(saved);document.querySelectorAll('[data-save]').forEach(b=>{b.classList.toggle('saved',saved.includes(b.dataset.save));b.setAttribute('aria-pressed',String(saved.includes(b.dataset.save)))});if(route()==='saved')render();else header()}
const special={aliki:'aliki2',saliara:'saliara1',golden:'golden2',paradise:'paradise2','porto-vathy':'porto-vathy3','psili-ammos':'psili-ammos1'}
function raw(x,i){return 'https://raw.githubusercontent.com/'+repo+'/'+x.rev+'/'+(root+x.key+'/'+x.photos[i]).split('/').map(encodeURIComponent).join('/')}
function url(x,i=0,cover=false){
 if(x.rev!==initialRev)return raw(x,i)
 let p=local[root+x.key+'/'+x.photos[i]]
 if(cover&&x.slug==='thassos-treasure-guesthouse')p=x.slug+'-9'
 if(cover&&x.cat==='beaches'&&special[x.slug])p=special[x.slug]
 if(!p&&!i&&!['areas','beaches'].includes(x.cat))p=x.slug
 return p?'photos/'+p+'.webp':raw(x,i)
}
function img(x,i=0,cl='pic',cover=true){return x.photos.length?'<img class="'+cl+'" '+(cl==='pic'?'loading=lazy':'')+' src="'+esc(url(x,i,cover))+'" alt="'+esc(name(x))+'" onerror="this.onerror=null;this.src=this.dataset.alt" data-alt="'+esc(raw(x,i))+'">':'<div class=placeholder>'+ic('wave')+'</div>'}
function meta(x){return '<div class=meta>'+[[x.guests,'people',tr('guests','oaspeți')],[x.bedrooms,'bed',tr('bedrooms','dormitoare')],[x.rooms,'bed',tr('rooms','camere')],[x.baths,'home',x.baths===1?tr('bathroom','baie'):tr('bathrooms','băi')]].filter(a=>a[0]).map(([n,k,s])=>'<span>'+ic(k)+esc(n)+' '+s+'</span>').join('')+'</div>'}
function card(x){return '<article class=card><a href="'+href(x)+'" class=image>'+img(x)+'<span class=loc>'+ic('pin')+esc(x.area)+'</span></a>'+save(x)+'<h3><a href="'+href(x)+'">'+esc(name(x))+'</a></h3>'+(x.guests?meta(x):'<p class=sub>'+esc(txt(x).tag||txt(x).short||txt(x).description.slice(0,128))+'</p>')+'</article>'}
function rail(k,list=by(k),title=''){
 if(!list.length)return ''
 return '<section class=block><div class=rowhead><div><div class=tag>'+esc(label(k,2))+'</div><h2>'+esc(title||label(k))+'</h2></div><div class=flex><a class=more href="#/'+k+'">'+tr('View all','Vezi toate')+ic('arrow')+'</a>'+(list.length>3?btn('left','scrollRow(this,-1)',tr('Previous','Înapoi'))+btn('right','scrollRow(this,1)',tr('Next','Înainte')):'')+'</div></div><div class="rail '+(list.length<=2?'pair':'')+'">'+list.map(card).join('')+'</div></section>'
}
function scrollRow(b,n){let r=b.closest('section').querySelector('.rail'),d=r.children[1].offsetLeft-r.children[0].offsetLeft;r.scrollTo({left:n>0&&r.scrollLeft+r.clientWidth>=r.scrollWidth-3?0:n<0&&r.scrollLeft<2?r.scrollWidth:r.scrollLeft+n*d,behavior:'smooth'})}
function beaches(){let ranks=Object.keys(special);return by('beaches').sort((a,b)=>(ranks.includes(a.slug)?ranks.indexOf(a.slug):100)-(ranks.includes(b.slug)?ranks.indexOf(b.slug):100))}
function hero(n=0){
 clearTimeout(timer);let h=$('.hero'),a=beaches();if(!h||!a.length)return
 idx=(idx+n+a.length)%a.length;let x=a[idx],t=txt(x)
 h.classList.toggle('paused',stopped)
 h.innerHTML=img(x,0,'bg')+'<div class=wrap><div class=heroText><div class=tag>'+ic('wave')+tr('Beaches of Thassos','Plajele din Thassos')+'</div><h1 class="'+(name(x).length>16?'long':'')+'">'+esc(name(x))+'</h1><p>'+esc(t.tag||t.short.slice(0,95))+'</p><div class=actions><a class=pill href="'+href(x)+'">'+tr('Explore beach','Descoperă plaja')+ic('arrow')+'</a>'+save(x,'')+'</div></div><div class=controls>'+btn('left','hero(-1)',tr('Previous beach','Plaja anterioară'))+btn('right','hero(1)',tr('Next beach','Plaja următoare'))+'<span class=counter>'+String(idx+1).padStart(2,'0')+'</span><span class=line></span><span class=counter>'+a.length+'</span>'+btn(stopped?'play':'pause','pauseHero()',stopped?'Play':'Pause','pause')+'</div><div class=nexts>'+[1,2,3].map(i=>{let b=a[(idx+i)%a.length];return '<button class=mini onclick="hero('+i+')">'+img(b)+'<strong>'+esc(name(b))+'</strong></button>'}).join('')+'</div></div>'
 if(!stopped)timer=setTimeout(()=>{if(!document.hidden&&!dlg.open&&scrollY<h.clientHeight&&!h.contains(document.activeElement))hero(1);else resume()},8000)
}
function resume(){if(!stopped&&$('.hero'))timer=setTimeout(()=>{if(!document.hidden&&!dlg.open&&scrollY<450&&!$('.hero').contains(document.activeElement))hero(1);else resume()},1000)}
function pauseHero(){stopped=!stopped;hero()}
function home(){main.innerHTML='<section class=hero></section><div class=wrap>'+cats().slice(1).map(k=>rail(k)).join('')+rail('beaches',beaches())+'</div>';hero()}
function listing(k){
 let tabs=k==='restaurants'?['restaurants','beach-bars','local-eats-drinks']:k==='attractions'?['attractions','services','areas']:k==='search'?cats():[]
 main.innerHTML='<section class="page wrap"><a class=back href="#/">'+ic('left')+tr('Discover','Descoperă')+'</a><h1>'+esc(label(k))+'</h1><label class="lookup flex">'+ic('search')+'<input id=query type=search placeholder="'+tr('Search by name, village or beach','Caută după nume, localitate sau plajă')+'"></label><div class=chips>'+tabs.map(v=>'<a class="chip '+(k===v?'on':'')+'" href="#/'+v+'">'+esc(label(v))+'</a>').join('')+'</div><div class=grid id=results></div></section>'
 let q=$('#query'),fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 function update(){
 let list=k==='saved'?items.filter(x=>saved.includes(x.key)):k==='search'?items:k==='beaches'?beaches():by(k)
 list=list.filter(x=>fold([x.content.en.name,x.content.ro.name,x.area,x.slug,words(x.b),label(group(x)),x.content.en.tag,x.content.ro.tag].join(' ')).includes(fold(q.value.trim())))
 $('#results').innerHTML=list.map(card).join('')||'<p>'+tr('No places found.','Nu am găsit locații.')+'</p>'
 }
 q.oninput=update;update();if(k==='search')q.focus()
}
const external=(url,title)=>/^https?:\/\//i.test(url)?'<a class=pill href="'+esc(url)+'" target=_blank rel=noopener>'+esc(title)+' ↗</a>':''
function gallery(x){
 if(!x.photos.length)return ''
 let ids=x.photos.length>=5?[0,1,2,3,4]:[0]
 return '<div class="mosaic '+(ids.length===1?'single':'')+'">'+ids.map((n,j)=>'<button onclick="light('+n+')">'+img(x,n,'pic',false)+(j===ids.length-1?'<span>'+x.photos.length+tr(' photos',' fotografii')+'</span>':'')+'</button>').join('')+'</div>'
}
function light(n){
 let x=lightItem;lightIndex=(n+x.photos.length)%x.photos.length
 dlg.className='light';dlg.innerHTML=img(x,lightIndex,'full',false)+btn('x','dlg.close()',tr('Close','Închide'),'round close')+btn('left','light(lightIndex-1)',tr('Previous','Înapoi'))+btn('right','light(lightIndex+1)',tr('Next','Înainte'),'round right')+'<div class=num>'+(lightIndex+1)+' / '+x.photos.length+'</div>'
 if(!dlg.open)dlg.showModal()
}
document.addEventListener('keydown',e=>{if(dlg.open&&dlg.className==='light'&&['ArrowLeft','ArrowRight'].includes(e.key))light(lightIndex+(e.key==='ArrowRight'?1:-1))})
let touch
document.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true})
document.addEventListener('touchend',e=>{let dx=touch-e.changedTouches[0].clientX;if(Math.abs(dx)<55)return;let n=dx>0?1:-1;if(dlg.open&&dlg.className==='light')light(lightIndex+n);else if(e.target.closest('.hero'))hero(n)},{passive:true})
async function share(b){try{await navigator.clipboard.writeText(location.href);b.textContent=tr('Link copied','Link copiat')}catch{prompt('Link',location.href)}}
function detail(x){
 x.phone=x.phone||x.extra.webphone||"";
 lightItem=x;let t=txt(x),k=group(x),map=x.map||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.lat&&x.lon?x.lat+','+x.lon:name(x)+', '+x.area+', Thassos, Greece')
 let near=items.filter(y=>y!==x&&((x.cat==='beaches'&&y.b===x.slug)||(y.cat==='beaches'&&x.b===y.slug)||(x.cat==='areas'&&y.areaSlug===x.slug)||(y.cat==='areas'&&x.areaSlug===y.slug)||(x.areaSlug&&y.areaSlug===x.areaSlug)||(x.b&&y.b===x.b)))
 let amen={internet:'Internet',tv:'TV',private_parking:'Parcare privată',mosquito_nets:'Plase de țânțari',baby_cot_on_request:'Pătuț la cerere',covered_sea_view_terrace:'Terasă acoperită cu vedere la mare',sofa_bed:'Canapea extensibilă',hammock:'Hamac',wifi:'Wi-Fi',parking:'Parcare',barbecue_area:'Grătar',gift_shop:'Magazin de suveniruri',sunbeds_for_guests:'Șezlonguri',sun_umbrellas_for_guests:'Umbrele',air_conditioning:'Aer condiționat'}
 let facts=x.amenities.filter(v=>v!=='television'||!x.amenities.includes('tv')).map(v=>tr(words(v),amen[v]||words(v)))
 let actions=(x.wa?external('https://wa.me/'+x.wa+'?text='+encodeURIComponent('Hello! I found '+name(x)+' on Thassos Explorer. Could you please confirm availability and rates?'),'WhatsApp'):'')+external(x.web,tr('Visit website','Deschide site-ul'))+(x.phone?'<a class=pill href="tel:'+x.phone+'">'+ic('people')+esc(x.phone)+'</a>':'')+external(x.menuUrl,tr('Official menu','Meniu oficial'))+external(map,'Google Maps')
 main.innerHTML='<article class="wrap page"><a class=back href="#/'+k+'">'+ic('left')+esc(label(k))+'</a><div class=rowhead><span class=loc>'+ic('pin')+esc(x.area)+'</span><div class=flex>'+btn('share','share(this)',tr('Copy link','Copiază linkul'))+save(x,'')+'</div></div><h1>'+esc(t.name)+'</h1>'+meta(x)+gallery(x)+insights(x)+'<div class=details><div><h2>'+esc(t.tag&&t.tag.length<105?t.tag:tr('About this place','Despre acest loc'))+'</h2><p>'+esc(t.description)+'</p>'+(facts.length?'<div class=chips>'+facts.map(v=>'<span class=chip>'+esc(v)+'</span>').join('')+'</div>':'')+(t.highlights.length?'<ul>'+t.highlights.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'')+(t.more.length&&!['attractions'].includes(k)?'<details><summary>'+tr('More about your visit','Informații pentru vizită')+'</summary>'+t.more.map(v=>'<p>'+esc(v)+'</p>').join('')+'</details>':'')+(t.acts.length&&!x.extra.activities.length?'<h3>'+tr('Activities','Activități')+'</h3><p>'+t.acts.map(esc).join(' · ')+'</p>':'')+(t.dishes.length?'<h2>'+tr('Sample menu','Exemple din meniu')+'</h2><p class=sub>'+tr('Check current dishes and prices with the venue.','Confirmă oferta și prețurile actuale cu localul.')+'</p>'+t.dishes.map(([s,a])=>a.length?'<details><summary>'+esc(s)+'</summary><p>'+a.map(esc).join(' · ')+'</p></details>':'<div>'+esc(s)+'</div>').join(''):'')+'</div><aside class=box><h3>'+tr('Plan your visit','Planifică vizita')+'</h3>'+esc(x.addr||x.area)+(x.cat==='accommodations'?'<div class=sub>'+tr('Contact the host directly to confirm dates and prices.','Confirmă datele și tariful direct cu proprietarul.')+'</div>':'')+planner(x)+actions+(x.review||x.seasonal?'<div class=notice>'+tr('Preview · Confirm access and opening times before visiting.','Previzualizare · Verifică accesul și programul înainte de vizită.')+'</div>':'')+'</aside></div>'+feedback(x)+(near.length?'<section class=block><h2>'+tr('In the area','În zonă')+'</h2><br><div class=rail>'+near.map(card).join('')+'</div></section>':'')+'</article>'
 activate(x)
}
function render(){
 clearInterval(weatherClock);clearInterval(reviewClock);
 clearTimeout(timer);if(dlg.open)dlg.close();document.documentElement.lang=lang;header();let k=route(),x=find(k)
 document.title=(x?name(x)+' · ':'')+'Thassos Explorer'
 if(!k)home();else if(x)detail(x);else if(cats().includes(k)||k==='saved'||k==='search')listing(k);else main.innerHTML='<div class="wrap page"><a href="#/">← Thassos Explorer</a><p>'+tr('Place not found in the current catalogue.','Locația nu apare în catalogul curent.')+'</p></div>'
}
window.addEventListener('hashchange',()=>{render();scrollTo(0,0)})
async function json(url){let response=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('Unavailable');return response.json()}
async function refresh(force=false){
 if(working||document.hidden||(!force&&Date.now()-lastCheck<110000))return
 working=true;lastCheck=Date.now()
 try{
 let {tree,sha,truncated}=await json('https://api.github.com/repos/'+repo+'/git/trees/main?recursive=1')
 if(!tree?.length||truncated||!sha)throw Error()
 let all=folders(tree),old=new Map(items.map(x=>[x.key,x])),changed=all.filter(d=>old.get(d.key)?.version!==d.version)
 if(!all.length)throw Error()
 let update=changed.length>0||all.length!==items.length,failed=false
 await Promise.all(Array.from({length:4},async()=>{while(changed.length){
 let d=changed.pop(),url='https://raw.githubusercontent.com/'+repo+'/'+sha+'/'+root+d.key+'/'
 try{let x=await json(url+d.main),extras={}
 for(let e of d.extra){try{extras[e]=await json(url+e)}catch{failed=true}}
 let item=parse(d,x,extras,sha)
 if(d.extra.length!==Object.keys(extras).length)item.version=''
 old.set(d.key,item)
 }catch{failed=true}
 }}))
 if(update){
 let next=all.map(d=>old.get(d.key)).filter(Boolean)
 if(next.length&&next.some(x=>x.cat==='beaches')){
 items=next;try{localStorage.setItem('thassos4',JSON.stringify({seed:initialRev,items}))}catch{}
 if(!dlg.open&&!$('#query')?.value)render()
 }}
 if(failed)throw Error()
 syncStatus=tr('Updated ','Actualizat ')+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 }catch{syncStatus=tr('Using saved catalogue','Catalog salvat')}finally{working=false;header()}
}
async function start(){
 let cache;try{cache=JSON.parse(localStorage.thassos4||'null')}catch{}
 items=cache?.seed===initialRev?cache.items:await (await fetch('places.json')).json()
 render();refresh();setInterval(()=>refresh(),120000);document.addEventListener('visibilitychange',()=>refresh())
}
start().catch(()=>main.innerHTML='<button class=pill onclick="location.reload()">Reload Thassos Explorer</button>')
let pointerDown=false
document.addEventListener('pointerdown',()=>pointerDown=true)
document.addEventListener('pointerup',()=>pointerDown=false)
document.addEventListener('pointercancel',()=>pointerDown=false)
setInterval(()=>{
 if(route()||stopped||pointerDown||dlg.open||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(let r of document.querySelectorAll('.block .rail')){
 let rect=r.getBoundingClientRect()
 if(rect.top<0||rect.bottom>innerHeight+40||r.matches(':hover,:focus-within')||r.scrollWidth<=r.clientWidth+3||r.children.length<2)continue
 let d=r.children[1].offsetLeft-r.children[0].offsetLeft
 r.scrollTo({left:r.scrollLeft+r.clientWidth>=r.scrollWidth-3?0:r.scrollLeft+d,behavior:'smooth'})
 }
},8500)
