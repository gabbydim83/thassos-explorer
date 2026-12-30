let weatherClock,reviewClock

function tiles(list){
 return '<div class="facts">'+list.filter(a=>a[1]).map(([a,b])=>'<div><small>'+esc(a)+'</small><strong>'+esc(b)+'</strong></div>').join('')+'</div>'
}
function tags(list){return list.length?'<div class="chips">'+list.map(a=>'<span class=chip>'+esc(a)+'</span>').join('')+'</div>':''}
function shoreFacts(x){
 let e=x.extra,s=e.surface||'',m=[]
 if(/marble/.test(s))m.push(tr('Marble pebbles','Pietricele de marmură'))
 else{
 if(/sand/.test(s)&&!/not_.*sand/.test(s))m.push(/fine_sand/.test(s)?tr('Fine sand','Nisip fin'):tr('Sand','Nisip'))
 if(/pebbl|gravel|stone/.test(s))m.push(tr('Pebbles','Pietriș'))
 if(/rock/.test(s))m.push(tr('Rocks','Stânci'))
 }
 let est={'agios-ioannis':'150 m',arsanas:'60–70 m',limenaria:'2–2.5 km','limenas-town':'> 200 m',livadi:'200 m',nisteri:'> 250 m',pefkaria:'≤ 190 m',peristeres:'110 m',rosogremos:'200–270 m',salonikios:'90 m','san-antonio':'400 m'}[x.slug]
 let fac={sunbeds:'Șezlonguri',umbrellas:'Umbrele',showers:'Dușuri',toilets:'Toalete',changing_rooms:'Cabine de schimb'}
 return '<section class="feature"><div class=tag>'+tr('Beach guide','Ghidul plajei')+'</div>'+tiles([[tr('Shore','Mal'),m.join(' · ')],[tr('Water entry','Intrare în apă'),/^(generally_gradual|gradual|mostly_gradual)/.test(e.entry)?tr('Gradual in places','Lină pe alocuri'):e.entry?tr('Varies by section','Diferă pe sectoare'):''],[tr('Natural shade','Umbră naturală'),/limited|scarce|minimal|little/.test(e.shade)?tr('Limited','Limitată'):''],[tr('Clarity','Claritate'),/typically_.*clear/.test(e.clarity)?tr('Usually clear','De obicei limpede'):''],[e.length?tr('Length','Lungime'):tr('Estimated length¹','Lungime estimată¹'),e.length?e.length+' m':e.estimate&&/\d/.test(e.estimate)&&est]])+(est&&!e.length?'<small class=sub>'+tr('¹ Guide estimate. Shoreline boundaries vary.','¹ Estimare din ghiduri. Limitele sectorului pot varia.')+'</small>':'')+(e.facilities.length?'<p class=sub>'+tr('Seasonal facilities in some sections','Facilități sezoniere pe anumite sectoare')+'</p>'+tags(e.facilities.map(k=>tr(words(k),fac[k]))):'')+'</section><div id=weather class=forecast></div>'
}
function weatherPoint(x){
 if(x.lat&&x.lon)return [x.lat,x.lon,x.area]
 for(let s of [x.area,...x.extra.settlements]){
 let slug=s.split(' (')[0].toLowerCase().replaceAll(' ','-').replace(/^aliki$/,'alyki').replace(/^astrida$/,'astris')
 let a=find('areas/'+slug)
 if(a?.extra.center)return [...a.extra.center,name(a)]
 }
 return [40.7,24.7,'Thassos']
}
async function weather(x,force=false){
 let el=$('#weather');if(!el||document.hidden)return
 let [lat,lon,area]=weatherPoint(x),key='meteo'+lat+','+lon
 let title='<div class=rowhead><b>'+tr('Current weather','Vremea acum')+' · '+esc(x.lat&&x.lon?name(x):tr('near ','zona ')+area)+'</b><button onclick="weather(lightItem,true)" aria-label="Refresh weather">↻</button></div>'
 el.innerHTML=title+'…'
 try{
 let old=JSON.parse(sessionStorage.getItem(key)||'null'),w
 if(!force&&old&&Date.now()-old.at<600000)w=old.data
 else{
 let url='https://api.open-meteo.com/v1/forecast?latitude='+Number(lat)+'&longitude='+Number(lon)+'&current=temperature_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=kmh&timezone=Europe%2FAthens&forecast_days=1'
 w=(await json(url)).current
 if(!Number.isFinite(w?.temperature_2m))throw Error()
 try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),data:w}))}catch{}
 }
 let dir=tr(['N','NE','E','SE','S','SW','W','NW'],['N','NE','E','SE','S','SV','V','NV'])[Math.round(w.wind_direction_10m/45)%8],num=(v,u)=>Number.isFinite(v)?Math.round(v)+u:''
 el.innerHTML=title+tiles([[tr('Air','Aer'),num(w.temperature_2m,'°C')],[tr('Feels like','Resimțită'),num(w.apparent_temperature,'°C')],[tr('Wind from ','Vânt din ')+(dir||''),num(w.wind_speed_10m,' km/h')],[tr('Gusts','Rafale'),num(w.wind_gusts_10m,' km/h')]])+'<small>'+esc(w.time.replace('T',' · '))+tr(' Greece · Model estimate by ',' Grecia · Estimare meteo ')+ '<a target=_blank rel=noopener href="https://open-meteo.com/">Open-Meteo</a></small>'
 }catch{el.innerHTML=title+'<p>'+tr('Weather unavailable. Try again shortly.','Date meteo indisponibile momentan. Încearcă din nou.')+'</p>'}
}
function insights(x){
 let e=x.extra,k=group(x)
 if(k==='beaches')return shoreFacts(x)
 let lines=[],txts=[]
 if(k==='accommodations'){
 lines=[[tr('Double beds','Paturi duble'),e.double],[tr('Living room','Living'),e.sofa?tr('Sofa bed','Canapea extensibilă'):''],[tr('Standard occupancy','Ocupare standard'),x.perRoom?x.perRoom+tr(' guests / room',' oaspeți / cameră'):''],[tr('Shared kitchens','Bucătării comune'),x.kitchens],[tr('Rooms per floor','Camere pe etaj'),e.perFloor],[tr('Deposit option','Opțiune cu avans'),e.deposit?e.deposit+'%':'']]
 if(e.sun)txts.push(tr('Sunbeds and umbrellas for guests.','Șezlonguri și umbrele pentru oaspeți.'))
 if(e.extra)txts.push(tr('An extra guest requires host approval.','Un oaspete suplimentar necesită acordul gazdei.'))
 }
 if(k==='attractions'){
 lines=[[tr('Suggested visit','Durată orientativă'),e.duration?'≈ '+e.duration+' min':''],[tr('Walk from parking','Pe jos de la parcare'),e.walk?.min?'≈ '+e.walk.min+'–'+e.walk.max+' min':'']]
 txts=e.sections[lang]
 }
 let labels={greek:'Grecească',mediterranean:'Mediteraneeană',international:'Internațională',grill:'Grătar',grilled_food:'Grătar',seafood:'Fructe de mare',cafe:'Cafea',snacks:'Gustări',desserts:'Deserturi',pasta:'Paste',contemporary:'Contemporană',outdoor_seating:'Terasă',indoor_seating:'Mese în interior',dine_in:'Servire la masă',takeaway_reported:'La pachet',delivery_reported:'Livrare'}
 let food=[...e.cuisine,...e.options.filter(v=>labels[v])].filter(v=>typeof v==='string').map(v=>tr(words(v.replace('_reported','')),labels[v]||words(v)))
 let activities=e.activities.map(([n,d,h])=>'<div class=trip><b>'+esc(n)+'</b>'+(h?' · '+esc(h)+' h':'')+(d?'<p class=sub>'+esc(d)+'</p>':'')+'</div>').join('')
 if(!lines.some(v=>v[1])&&!txts.length&&!food.length&&!activities)return ''
 return '<section class=feature><div class=tag>'+tr('At a glance','Pe scurt')+'</div>'+tiles(lines)+tags(food)+txts.map(t=>'<p>'+esc(t)+'</p>').join('')+(e.languages.length?'<p>'+tr('Languages','Limbi')+' · '+esc(e.languages.join(' · ').toUpperCase())+'</p>':'')+(activities?'<div class=trips>'+activities+'</div>':'')+'</section>'
}
function planner(x){
 if(x.cat!=='accommodations')return ''
 let today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens'}).format(new Date()),first=[today,x.extra.date||''].sort().pop()
 return '<form id=plan><label>'+tr('Arrival','Sosire')+'<input id=arrival type=date min="'+esc(first)+'" required></label><label>'+tr('Departure','Plecare')+'<input id=departure type=date min="'+esc(first)+'" required></label><label>'+tr('Guests','Oaspeți')+'<select id=party>'+Array.from({length:Math.min(100,x.guests||16)},(_,i)=>'<option '+(i===1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><div id=stayInfo aria-live=polite></div><button class=pill>'+tr('Prepare enquiry','Pregătește cererea')+'</button><div hidden id=draft><textarea readonly rows=6 aria-label="Message"></textarea><button type=button id=copyMessage>'+tr('Copy message','Copiază mesajul')+'</button></div></form>'
}
function bindPlan(x){
 let f=$('#plan'),a=$('#arrival'),d=$('#departure'),g=$('#party'),draft=$('#draft'),copy=$('#copyMessage'),wa=main.querySelector('a[href^="https://wa.me/"]')
 let current=''
 function update(){
 draft.hidden=true;copy.textContent=tr('Copy message','Copiază mesajul')
 if(a.valueAsDate){let n=a.valueAsDate;n.setUTCDate(n.getUTCDate()+1);d.min=n.toISOString().slice(0,10);if(d.value&&d.value<d.min)d.value=d.min}
 let nights=(d.valueAsNumber-a.valueAsNumber)/86400000,rooms=x.perRoom?Math.ceil(+g.value/x.perRoom):0,ok=nights>0&&f.checkValidity()
 $('#stayInfo').textContent=(ok?nights+tr(nights===1?' night':' nights',nights===1?' noapte':' nopți'):'')+(rooms?(ok?' · ':'')+tr('Standard rooms: ','Camere standard: ')+rooms:'')
 current='Hello! I found '+x.content.en.name+' on Thassos Explorer. Could you confirm availability and the total price for '+g.value+' guests'+(ok?' from '+a.value+' to '+d.value:'')+(rooms?' ('+rooms+' rooms)':'')+'? Thank you!'
 if(wa)wa.href='https://wa.me/'+x.wa+'?text='+encodeURIComponent(current)
 }
 f.oninput=update;update()
 f.onsubmit=e=>{e.preventDefault();update();draft.hidden=false;draft.querySelector('textarea').value=current}
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(current);copy.textContent=tr('Copied','Copiat')}catch{draft.querySelector('textarea').select()}}
}
const translations={
'napoleon-tavern':['Caracatița și calamarii au fost apreciate la mai multe vizite ale unui grup de opt persoane.','Personal primitor, atmosferă relaxată lângă mare și mâncare bună. La acea vizită nu a fost nevoie de rezervare.','Au fost apreciate porțiile, prețurile și muzica tradițională. Vizitatorul a primit și o înghețată din partea casei.','Cafeaua, ciocolata caldă și liniștea de pe plajă s-au remarcat.','Mâncarea și primirea familiilor cu copii au fost apreciate. Parcarea a fost mai dificilă.'],
'gossip-beach-bar':['Vizitatorii au apreciat mâncarea și primirea călduroasă.','Mai mulți vizitatori au descris o atmosferă liniștită și relaxată pe plajă.','Un vizitator a relatat că șezlongurile au fost gratuite pentru clienți. Confirmă condițiile actuale la bar.'],
'thassos-daily-cruises-panagia-axion-esti':['Excursia de șase ore a fost apreciată pentru opririle de înot, apa limpede și atmosfera relaxată.','Mai multe recenzii descriu un echipaj prietenos, profesionist și atent.','Prânzul a fost apreciat în general. Un vizitator a menționat o selecție limitată de preparate din carne.'],
'anemos-beach-bar-restaurant':['Personal prietenos și primitor','Porții generoase','Ambianță plăcută lângă mare','Atmosferă liniștită','Cină la apus'],
'nautilous-cafebar':['Vedere spre port','Cafea','Cocktailuri','Atmosferă liniștită','Servire amabilă']}
function feedback(x){
 let {score,count,feedback:a,kind}=x.extra
 if(!a.length&&!score&&!count){
 if(!['restaurants','beach-bars','local-eats-drinks','services'].includes(x.cat))return ''
 return '<div class=opinions>'+external('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(name(x)+', '+x.area+', Thassos, Greece'),tr('Find reviews on Google Maps','Caută recenzii pe Google Maps'))+'</div>'
}
 let heading=kind==='themes'?tr('What visitors mention','Ce menționează vizitatorii'):kind==='summary'?tr('Review highlights','Recenzii pe scurt'):tr('Guest reviews','Recenzii')
 return '<section class=opinions><div class=rowhead><div><div class=tag>'+tr('Visitor feedback','Păreri de la vizitatori')+'</div><h2>'+esc(a.length?heading:'Google Maps')+'</h2></div><div class=flex>'+(a.length>1?btn('left','reviewStep(-1)',tr('Previous','Înapoi'))+btn('pause','reviewPause()',tr('Pause','Pauză'),'round reviewPause')+btn('right','reviewStep(1)',tr('Next','Înainte')):'')+'</div></div><p class=sub>'+(score?'★ '+esc(score)+'/5 · ':'')+(count?esc(count)+tr(' reviews · ',' recenzii · '):'')+tr('Google Maps · saved snapshot','Google Maps · date salvate')+'</p>'+(a.length?'<div class=reviewTrack>'+a.map(([n,v,ro],i)=>'<article><p>'+esc(tr(v,ro||(x.rev===initialRev&&kind!=='direct'&&translations[x.slug]?.[i])||v))+'</p><b>'+esc(n||name(x))+'</b><small>'+(i+1)+' / '+a.length+'</small></article>').join('')+'</div>':'')+'</section>'
}
function reviewStep(n){
 let r=$('.reviewTrack');if(!r)return
 let i=(Math.round(r.scrollLeft/r.clientWidth)+n+r.children.length)%r.children.length
 r.scrollTo({left:i*r.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function reviewPause(){
 let b=$('.reviewPause')
 if(reviewClock){clearInterval(reviewClock);reviewClock=null;b.innerHTML=ic('play');b.setAttribute('aria-label',tr('Play','Pornește'))}
 else{b.innerHTML=ic('pause');b.setAttribute('aria-label',tr('Pause','Pauză'));reviewClock=setInterval(()=>{let r=$('.reviewTrack');if(r&&!document.hidden&&!pointerDown&&!dlg.open&&!r.matches(':hover')&&r.getBoundingClientRect().top<innerHeight&&r.getBoundingClientRect().bottom>0)reviewStep(1)},6500)}
}
function activate(x){
 if($('#weather')){weather(x);weatherClock=setInterval(()=>weather(x),600000)}
 if($('#plan'))bindPlan(x)
 if($('.reviewPause')){reviewClock=null;reviewPause();if(matchMedia('(prefers-reduced-motion: reduce)').matches)reviewPause()}
}
