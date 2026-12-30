const root='destinations/thassos/',repo='gabridim18-lab/thassos-ecosystem'
function folders(tree){
 let dirs=new Map()
 for(const {path,sha,type} of tree){
 if(!path.startsWith(root)||type!=='blob')continue
 let [cat,slug,...rest]=path.slice(root.length).split('/'),file=rest.join('/'),key=cat+'/'+slug
 if(!file||!slug||!/^[-\w]+\/[-\w]+$/.test(key))continue
 if(!dirs.has(key))dirs.set(key,{key,cat,slug,photos:[],extra:[],versions:[]})
 let d=dirs.get(key)
 if(/^[-\w]+\.json$/i.test(file)&&!/(catalog-entry|manifest|sources|patch|proposal|verification|concept|confirmat)/i.test(file)){
 if(/^(menu|activities|experiences)\.json$/.test(file))d.extra.push(file)
 else if(!d.main||/^(beach|area|accommodation|restaurant|beach-bar|attraction|heritage|religious-site|cafe-bar|snack-bar|service)\.json$/.test(file))d.main=file
 else continue
 }else if(/\.(webp|jpe?g|png|avif)$/i.test(file)&&!/menu/i.test(file))d.photos.push(file)
 else continue
 d.versions.push(sha)
 }
 return [...dirs.values()].filter(d=>d.main).map(({versions,...d})=>({...d,version:versions.map(s=>s.slice(0,8)).join('')}))
}
const str=(...a)=>a.find(x=>typeof x==='string'&&x.trim())||''
const words=s=>str(s).replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
function parse(d,x,extras,rev){
 const {key,slug,cat,version}=d,L=x.location||{},p=x.property||{},c=x.contact||{},m=x.media||{},u=x.unitTypes?.[0]||{},menu=extras['menu.json']||{}
 const areaSlug=str(L.areaSlug,L.area_slug,x.area_slug)
 let cover=str(m.cover,x.heroImage,x.image).split('/').pop()
 let photos=[...d.photos].sort((a,b)=>Number(b.split('/').pop()===cover)-Number(a.split('/').pop()===cover)||a.localeCompare(b,'en',{numeric:true}))
 const b=str(x.beachSlug,L.beachSlug,x.primary_beach?.slug,x.beachAccess?.primaryBeachSlug)
 const content={}
 for(let lang of ['en','ro']){
 let tr=x.translations||x.content||x.i18n||{},t=tr[lang]||tr.en||{}
 let name=str(t.name,t.title,x.name?.[lang],x.name,x.identity?.display_name,x.identity?.international_name,x.titleEn)
 if(!name&&lang==='en')throw Error('Missing name '+key)
 let short=str(t.shortDescription,t.summary,t.short,t.short_description,x.shortDescription?.[lang],x.shortDescription)
 let description=str(t.description,t.long,t.long_description,x.description?.[lang],x.description,short)
 let more=[t.practical_tips,t.safety_note,t.dress_code,t.accessibility_note,t.history_culture,t.history_and_tradition,t.myth_and_story,t.what_to_do,t.what_to_see].filter(v=>typeof v==='string'&&v.trim())
 let highlights=Array.isArray(t.highlights)?t.highlights.filter(v=>typeof v==='string'):[]
 let sections=menu.public_menu_enabled===false?[]:[...(Array.isArray(menu.sections)?menu.sections:[]),...(Array.isArray(menu.categories)?menu.categories:[])]
 let dishes=sections.map(s=>[str(s.name?.[lang],s.label?.[lang],s.title?.[lang],s.titleEn,s.nameEn,s.name,s.title,words(s.id)),(Array.isArray(s.items)?s.items:[]).map(i=>str(i.name?.[lang],i.name?.en,i.name,i.nameEn,i.titleEn)).filter(Boolean)]).filter(s=>s[0])
 let acts=(extras['activities.json']?.activities||extras['experiences.json']?.experiences||[]).map(i=>str(i.name?.[lang],i.name?.en,i.nameEn,i.name)).filter(Boolean)
 content[lang]={name:name||content.en?.name,tag:str(t.tagline,t.highlight,short),short,description,more,highlights,dishes,acts}
 }
 let area=str(L.settlement,L.locality,L.area_name,words(areaSlug),L.settlements?.[0]?.split(' (')[0],x.zone,'Thassos')
 const phone=str(x.booking?.contact?.phoneInternational,c.phone_e164,c.phone,c.phoneDisplay,x.phone).replace(/[^+\d]/g,'')
 let web=str(c.website,x.website,x.links?.website,slug==='thassos-treasure-guesthouse'?'https://treasureguesthouse.thassos.forum/':'')
 let lat=L.latitude??L.lat??x.coordinates?.lat,lon=L.longitude??L.lng??x.coordinates?.lon
 let map=str(L.google_maps_url,L.googleMapsUrl,x.links?.googleMaps)
 let amenities=[...new Set([...(x.amenities?.property||[]),...(x.amenities?.confirmedByCurrentWebsite||[]),...(x.amenities?.beach||[]),...(u.amenities||[])].filter(v=>typeof v==='string'))]
 return {extra:enrich(x,extras),key,cat,slug,version,rev,photos,content,area,areaSlug,b,phone,wa:str(x.booking?.contact?.whatsappInternational,c.whatsapp).replace(/\D/g,''),web,menuUrl:str(c.official_menu_url,menu.official_external_menu_url),map,lat,lon,addr:str(L.address,x.address),amenities,guests:p.maximumGuests||p.standardCapacityGuests,bedrooms:p.bedroomsTotal,rooms:p.roomsTotal,baths:p.bathroomsTotal||p.privateBathroomsTotal,kitchens:p.sharedKitchensTotal,perRoom:u.standardGuestsPerUnit,review:x.active===false||x.editorial?.publish_ready===false||/draft/i.test(str(x.publication_status,x.publication?.status)),seasonal:/temporarily closed/i.test(str(x.operation?.user_google_listing_status))}
}
function enrich(x,extra={}){
 const p=x.physical_profile||{},v=x.visitor_experience||{},a=x.practical_info||{},r=x.reputation||{},g=x.google||{},z=x.reviews||{},l=x.location||{},f=x.facilities||{},u=x.unitTypes?.[0]||{}
 const arr=t=>Array.isArray(t)?t:[],s=(...t)=>t.find(i=>typeof i==='string'&&i.trim())||''
 const samples=arr(r.reviewInsightSamples||r.sampleReviewSummaries||r.reviewSummaries).map(o=>[s(o.reviewer),s(o.summaryEn,o)]).filter(y=>y[1])
 const direct=z.displayIndividualReviews===false||z.individual_reviews_public===false||z.public_individual_reviews===false||z.review_examples_internal_only||g.showIndividualReviews===false?[]:arr(z.items||z).map(o=>[s(o.author?.name,o.author,o.reviewer,o.name),s(o.text?.en,o.text,o.comment,o.content,o),s(o.text?.ro,o.textRo)]).filter(y=>y[1])
 const themes=arr(r.visitorReviewThemes||x.experience?.visitorReviewThemes).map(o=>['',s(o).replaceAll('_',' ')]).filter(y=>y[1])
 const sections={}
 for(let lang of ['en','ro']){
 let t=x.translations?.[lang]||{}
 sections[lang]=[t.natural_character,t.myth_and_story,t.what_to_do,t.what_to_see,t.history_and_tradition,t.religious_significance,x.historical_significance?.[lang],v[lang],t.safety_note,t.dress_code,t.accessibility_note,a.accessibility_notes?.[lang],t.practical_tips].filter(o=>typeof o==='string'&&o.trim())
 }
 return {sections,center:l.center?.lat?[l.center.lat,l.center.lng]:null,settlements:arr(l.settlements),surface:p.shore_material,entry:p.water_entry,shade:p.natural_shade_on_sand,clarity:p.water_clarity,length:p.beach_length_m,estimate:p.length_note,facilities:['sunbeds','umbrellas','showers','toilets','changing_rooms'].filter(k=>f[k]?.available_in_some_sections===true),
 duration:v.suggested_visit_duration_minutes||a.recommended_visit_duration_minutes||v.estimated_visit_duration_minutes,walk:v.walking_time_from_reported_parking_min,
 score:g.rating??r.rating??z.google_rating??x.rating,count:g.reviewCount??r.reviewCountReported??r.reviewCountAtSnapshot??r.reviewCountAtUserSnapshot??z.google_count_snapshot??z.google_review_count_snapshot,feedback:direct.length?direct:samples.length?samples:themes,kind:direct.length?'direct':samples.length?'summary':'themes',
 cuisine:arr(x.cuisine),options:arr(x.serviceOptions),languages:arr(x.languagesOffered),activities:arr(extra['activities.json']?.activities||extra['experiences.json']?.experiences).map(o=>[s(o.nameEn,o.name?.en),s(o.descriptionEn),o.durationHours]),
 date:x.booking?.calendar?.opensFrom,deposit:x.booking?.payments?.find(o=>o.type==='deposit')?.depositPercent,double:arr(u.bedrooms).filter(b=>b.beds?.some(q=>q.type==='double')).length,sofa:!!u.livingRoom?.sofaBed,extra:!!u.extraGuest?.possibleOnRequest,perFloor:x.property?.roomsPerFloor,sun:x.beachAccess?.sunbedsForGuests,webphone:x.contact?.primaryPhone,mail:s(x.contact?.email,x.email)}
}
