(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const cfg=window.DAGC_FIREBASE_CONFIG; let db=null;
 try{if(window.firebase&&cfg){if(!firebase.apps.length)firebase.initializeApp(cfg);db=firebase.firestore();}}catch(e){console.warn('Firebase unavailable',e)}
 const toast=(m)=>{const el=$('#toast');if(el){el.textContent=m;el.classList.remove('hidden');setTimeout(()=>el.classList.add('hidden'),3500)}};
 $('#year')&&($('#year').textContent=new Date().getFullYear());
 const menuBtn=$('#menuBtn'),navLinks=$('#navLinks');
 if(navLinks){const currentFile=location.pathname.split('/').pop()||'index.html';navLinks.querySelectorAll('a[href]').forEach(a=>{if(a.getAttribute('href')===currentFile){a.classList.add('active');const parent=a.closest('.nav-dropdown');if(parent)parent.querySelector('.nav-dropdown-toggle')?.classList.add('active');}});}
 if(menuBtn&&navLinks){
  menuBtn.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?'Close navigation':'Open navigation');const icon=menuBtn.querySelector('.menu-icon');if(icon)icon.textContent=open?'✕':'☰';else menuBtn.textContent=open?'✕':'☰';});
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-label','Open navigation');const icon=menuBtn.querySelector('.menu-icon');if(icon)icon.textContent='☰';else menuBtn.textContent='☰';}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){navLinks.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.setAttribute('aria-label','Open navigation');const icon=menuBtn.querySelector('.menu-icon');if(icon)icon.textContent='☰';else menuBtn.textContent='☰';}});
 }
 async function getDocs(col,limit=30){if(!db)return[];try{const s=await db.collection(col).where('published','==',true).limit(150).get();return s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.published===true && x.active!==false).sort((a,b)=>{const ta=a.createdAt?.toDate?a.createdAt.toDate().getTime():0;const tb=b.createdAt?.toDate?b.createdAt.toDate().getTime():0;return tb-ta}).slice(0,limit)}catch(e){console.warn(col,e);return[]}}
 const MEDIA_CACHE_KEY = 'dagc-homepage-media-v2';

 const LEGACY_MEDIA_IDS = {
  'pillar-ngo': 'pillar-caaer',
  'pillar-care': 'pillar-adult-education',
  'pillar-education': 'pillar-gerontology'
 };

 function normaliseMediaRecords(records) {
  const output = {};

  Object.entries(records || {}).forEach(([id, item]) => {
   const target = LEGACY_MEDIA_IDS[id] || id;

   if (!item || typeof item.url !== 'string' || !item.url.trim()) return;

   if (output[target] && id !== target) return;

   output[target] = {
    url: item.url.trim(),
    alt: item.alt || '',
    sourceId: id
   };
  });

  return output;
 }

 function readMediaCache() {
  try {
   return normaliseMediaRecords(
    JSON.parse(localStorage.getItem(MEDIA_CACHE_KEY) || '{}')
   );
  } catch (_) {
   return {};
  }
 }

 function applyMediaRecords(records) {
  Object.entries(records).forEach(([id, item]) => {
   $$(`[data-media="${id}"]`).forEach(el => {
    if (el.getAttribute('src') !== item.url) {
     el.setAttribute('src', item.url);
    }
    if (item.alt) el.alt = item.alt;
   });
  });
 }

 const cachedMedia = readMediaCache();

 if (Object.keys(cachedMedia).length) {
  applyMediaRecords(cachedMedia);
 }

 async function loadMedia() {
  if (!db) {
   document.documentElement.classList.remove('dagc-media-pending');
   return;
  }

  try {
   const snap = await db.collection('media')
    .where('active', '==', true)
    .get({ source: 'server' });

   const raw = {};

   snap.forEach(doc => {
    raw[doc.id] = doc.data() || {};
   });

   const records = normaliseMediaRecords(raw);
   const pending = [];

   Object.entries(records).forEach(([id, item]) => {
    $$(`[data-media="${id}"]`).forEach(el => {
     const original = el.getAttribute('src') || '';

     el.src = item.url;
     if (item.alt) el.alt = item.alt;

     pending.push((async () => {
      try {
       if (typeof el.decode === 'function') {
        await el.decode();
       }
      } catch (error) {
       el.src = original;
       console.warn(
        'Homepage image override failed:',
        item.sourceId,
        error
       );
      }
     })());
    });
   });

   await Promise.all(pending);

   try {
    localStorage.setItem(MEDIA_CACHE_KEY, JSON.stringify(records));
   } catch (_) {
    console.warn('Homepage media cache unavailable.');
   }

  } catch (error) {
   console.warn('Homepage media load failed:', error);

  } finally {
   document.documentElement.classList.remove('dagc-media-pending');
  }
 }
 async function loadSiteSettings(){if(!db)return;try{const d=await db.collection('siteSettings').doc('public').get();if(!d.exists)return;const x=d.data();if(x.phone)x.phoneHref='tel:'+x.phone.replace(/[^+0-9]/g,'');if(x.email)x.emailHref='mailto:'+x.email;if(x.whatsapp)x.whatsappHref='https://wa.me/'+x.whatsapp.replace(/\D/g,'');$$('[data-setting]').forEach(el=>{const k=el.dataset.setting;if(typeof x[k]==='string'&&x[k])el.textContent=x[k]});$$('[data-setting-href]').forEach(el=>{const k=el.dataset.settingHref;if(typeof x[k]==='string'&&x[k])el.href=x[k]});}catch(e){console.warn('Site settings load',e)}}
 async function loadTicker(){const el=$('#tickerTrack');if(!el)return;const items=await getDocs('announcements',20);const today=new Date();const active=items.filter(x=>x.active!==false&&(!x.startsAt||new Date(x.startsAt+'T00:00:00')<=today)&&(!x.expiresAt||new Date(x.expiresAt+'T23:59:59')>=today));if(active.length){const items=active.map(x=>`<span class="ticker-item">${x.image?`<img src="${esc(x.image)}" alt="" class="ticker-thumb">`:''}${esc(x.title||'Announcement')} <a href="${safeUrl(x.link||'news.html')}">VISIT →</a></span>`).join('');el.innerHTML=items+items;el.classList.add('ticker-moving');}}
 function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function safeUrl(u){return /^https?:\/\//i.test(u)||/^[a-z0-9_./?=&%-]+$/i.test(u)?u:'#'}
 function safeArticleHtml(html=''){
  const doc=new DOMParser().parseFromString(String(html||''),'text/html');
  doc.querySelectorAll('script,style,iframe,object,embed,form,input,button,video,audio,link,meta,svg,math').forEach(n=>n.remove());
  const allowed=new Set(['P','BR','H1','H2','H3','H4','STRONG','B','EM','I','U','UL','OL','LI','BLOCKQUOTE','A','IMG','FIGURE','FIGCAPTION','HR','TABLE','THEAD','TBODY','TR','TH','TD']);
  const walk=node=>{[...node.children].forEach(el=>{if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);return;}[...el.attributes].forEach(a=>{const k=a.name.toLowerCase(),v=a.value;if(k.startsWith('on')||k==='style'||(k==='href'&&!/^(https?:|mailto:|#)/i.test(v))||(k==='src'&&!/^(https?:|data:image\/)/i.test(v))||!['href','src','alt','title','colspan','rowspan'].includes(k))el.removeAttribute(a.name);});if(el.tagName==='A'){el.setAttribute('target','_blank');el.setAttribute('rel','noopener noreferrer');}walk(el);});};walk(doc.body);return doc.body.innerHTML;
 }
 function plainHtml(html=''){const d=document.createElement('div');d.innerHTML=html;return (d.textContent||'').replace(/\s+/g,' ').trim();}
 function dateLabel(value){if(!value)return '';let d=value?.toDate?value.toDate():new Date(value);return Number.isNaN(d.getTime())?'':d.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});}
 function articleReadTime(html=''){const words=plainHtml(html).split(/\s+/).filter(Boolean).length;return Math.max(1,Math.ceil(words/220));}
 function articleCard(x){const href=`post.html?id=${encodeURIComponent(x.id)}`,text=x.excerpt||plainHtml(x.body||'').slice(0,165);return `<article class="news-card article-list-card"><a class="article-card-image" href="${href}"><img src="${esc(x.image||'assets/dagc-mark.svg')}" alt="${esc(x.title||'DAGC article')}" loading="lazy"></a><div class="inside"><div class="article-card-meta"><span>${esc(x.category||'DAGC NEWS')}</span><time>${esc(dateLabel(x.publishedDate||x.createdAt))}</time></div><h3><a href="${href}">${esc(x.title||'Untitled article')}</a></h3><p>${esc(text.slice(0,190))}${text.length>190?'…':''}</p><div class="article-card-foot"><span>${articleReadTime(x.body||'')} min read</span><a class="text-link" href="${href}">Read article →</a></div></div></article>`;}

 function card(x,link){return `<article class="news-card"><img src="${esc(x.image||'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=700&q=80')}" alt="${esc(x.title||'DAGC update')}"><div class="inside"><div class="eyebrow">${esc(x.category||'DAGC UPDATE')}</div><h3>${esc(x.title||'Untitled')}</h3><p>${esc((x.excerpt||x.description||x.body||'').slice(0,155))}</p><a class="text-link" href="${link}">Read more →</a></div></article>`}
 async function loadPosts(){
  const posts=await getDocs('posts',150),home=$('#homeNews'),list=$('#newsList'),featuredMount=$('#homeFeatured'),newsFeatured=$('#newsFeatured');
  const sorted=[...posts].sort((a,b)=>{const da=new Date(a.publishedDate||a.createdAt?.toDate?.()||0).getTime()||0,dbb=new Date(b.publishedDate||b.createdAt?.toDate?.()||0).getTime()||0;return dbb-da;});
  const featured=sorted.find(x=>x.featured===true);const recent=sorted.filter(x=>!featured||x.id!==featured.id).slice(0,3);
  const featureMarkup=featured?`<article class="homepage-featured"><a href="post.html?id=${encodeURIComponent(featured.id)}"><img src="${esc(featured.image||'assets/dagc-mark.svg')}" alt="${esc(featured.title)}"></a><div><div class="eyebrow">FEATURED STORY · ${esc(featured.category||'DAGC NEWS')}</div><h3>${esc(featured.title)}</h3><p>${esc(featured.excerpt||plainHtml(featured.body||'').slice(0,240))}</p><div class="article-card-foot"><span>${esc(dateLabel(featured.publishedDate||featured.createdAt))} · ${articleReadTime(featured.body||'')} min read</span><a class="text-link" href="post.html?id=${encodeURIComponent(featured.id)}">Read featured article →</a></div></div></article>`:'';
  if(featuredMount)featuredMount.innerHTML=featureMarkup;
  if(newsFeatured)newsFeatured.innerHTML=featureMarkup;
  if(home)home.innerHTML=recent.map(articleCard).join('')||'<div class="empty">New stories and updates will appear here.</div>';
  if(!list)return;
  const categorySelect=$('#newsCategory'),sortSelect=$('#newsSort'),search=$('#newsSearch'),more=$('#newsLoadMore'),count=$('#newsResultCount');
  const categories=[...new Set(sorted.map(x=>x.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  if(categorySelect){categorySelect.innerHTML='<option value="">All topics</option>'+categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');}
  let page=1;const pageSize=9;
  const render=()=>{const q=(search?.value||'').trim().toLowerCase(),cat=categorySelect?.value||'',sort=sortSelect?.value||'newest';let rows=sorted.filter(x=>{const hay=[x.title,x.category,x.subcategory,x.excerpt,plainHtml(x.body||'')].join(' ').toLowerCase();return(!q||hay.includes(q))&&(!cat||x.category===cat)});if(sort==='oldest')rows.reverse();else if(sort==='az')rows.sort((a,b)=>(a.title||'').localeCompare(b.title||''));const total=rows.length,visible=rows.slice(0,page*pageSize);list.innerHTML=visible.map(articleCard).join('')||'<div class="empty">No published articles match your search. Try another keyword or topic.</div>';if(count)count.textContent=`Showing ${visible.length} of ${total} article${total===1?'':'s'}`;if(more)more.hidden=visible.length>=total;};
  [search,categorySelect,sortSelect].forEach(el=>{el?.addEventListener('input',()=>{page=1;render()});el?.addEventListener('change',()=>{page=1;render()});});more?.addEventListener('click',()=>{page++;render()});render();
 }
 async function loadProgrammes(){const list=$('#programList');if(!list)return;const data=await getDocs('programmes',80);list.innerHTML=data.map(x=>{const href=x.formId?`register.html?form=${encodeURIComponent(x.formId)}`:safeUrl(x.link||'register.html');return `<article class="news-card programme-card">${x.image?`<img src="${esc(x.image)}" alt="${esc(x.title||'DAGC programme')}" loading="lazy">`:''}<div class="inside"><div class="eyebrow">${esc(x.category||'DAGC PROGRAMME')}</div><h3>${esc(x.title||'Programme')}</h3><p>${esc(x.description||'')}</p>${x.registrationEnd?`<p class="programme-deadline">Registration closes: ${esc(dateLabel(x.registrationEnd))}</p>`:''}<a class="btn" href="${href}">${x.formId?'Register for this programme':'View programme'}</a></div></article>`}).join('')||'<div class="empty">No programmes or events have been published yet.</div>';}
 async function loadResources(){const list=$('#resourceList');if(!list)return;const data=await getDocs('resources',100);const rows=data.filter(x=>!['research publication','report'].includes(String(x.type||'').toLowerCase()));renderResourceCards(list,rows,'No learning resources have been published yet.');}
 async function loadResearch(){const list=$('#researchList');if(!list)return;const data=await getDocs('resources',100);const rows=data.filter(x=>['research publication','report'].includes(String(x.type||'').toLowerCase()));renderResourceCards(list,rows,'Research papers and institutional publications will appear here when DAGC publishes them.');}
 function renderResourceCards(list,data,emptyText){const search=$('#resourceSearch')||$('#researchSearch');const render=()=>{const q=(search?.value||'').toLowerCase().trim(),rows=data.filter(x=>[x.title,x.type,x.description].join(' ').toLowerCase().includes(q));list.innerHTML=rows.map(x=>`<article class="news-card resource-card">${x.coverUrl?`<img class="resource-cover" src="${esc(x.coverUrl)}" alt="Cover for ${esc(x.title||'publication')}" loading="lazy">`:`<div class="resource-icon" aria-hidden="true">${String(x.type||'').toLowerCase().includes('research')?'▤':'↗'}</div>`}<div class="inside"><div class="eyebrow">${esc(x.type||'LEARNING RESOURCE')}</div><h3>${esc(x.title||'Untitled resource')}</h3><p>${esc(x.description||'')}</p><a class="btn btn-outline" href="${safeUrl(x.fileUrl||x.link||'#')}" target="_blank" rel="noopener">View / download →</a></div></article>`).join('')||`<div class="empty">${q?'No matching materials were found.':emptyText}</div>`;};search?.addEventListener('input',render);render();}
 async function loadSponsors(){const track=$('#sponsorTrack');if(!track||!db)return;try{const snap=await db.collection('sponsors').where('active','==',true).get();const items=snap.docs.map(d=>({id:d.id,...d.data()})).sort((x,y)=>(x.order||0)-(y.order||0));if(!items.length){track.innerHTML='<div class="sponsor-empty">Sponsor and supporter logos will appear here.</div>';return;}const markup=items.map(x=>`<div class="sponsor-logo" title="${esc(x.name||'DAGC supporter')}"><img src="${esc(x.logoUrl||'')}" alt="${esc(x.name||'Sponsor logo')}">${x.showName&&x.name?`<span>${esc(x.name)}</span>`:''}</div>`).join('');track.innerHTML=markup+markup;if(items.length>1)track.classList.add('is-moving');}catch(e){console.warn('Sponsor logos load',e);track.innerHTML='<div class="sponsor-empty">Sponsor logos are temporarily unavailable.</div>';}}
 async function loadGallery(){const list=$('#galleryList');if(!list)return;const data=await getDocs('gallery',60);list.innerHTML=data.map(x=>`<article class="news-card"><img src="${esc(x.url||x.image||'')}" alt="${esc(x.caption||'DAGC gallery image')}"><div class="inside"><p>${esc(x.caption||'DAGC activity')}</p></div></article>`).join('')||'<div class="empty">Gallery photographs and videos will appear here when uploaded.</div>';}
 async function loadCountdown(){
  const box=$('#countdownBox'),section=$('#upcoming');
  if(!box)return;
  if(!db){box.classList.add('hidden');section?.classList.add('hidden');return;}
  const asDate=value=>{
   if(value&&typeof value.toDate==='function')return value.toDate();
   const date=new Date(value);
   return Number.isNaN(date.getTime())?null:date;
  };
  try{
   let cfg=null;
   // A custom homepage countdown takes priority, but a permission issue here
   // must not prevent checking published programme records below.
   try{
    const custom=await db.collection('siteSettings').doc('homeCountdown').get();
    if(custom.exists){
     const x=custom.data();
     if(x.active===true&&x.endAt&&x.formId){
      const form=await db.collection('forms').doc(x.formId).get();
      if(form.exists&&form.data().published===true&&form.data().active===true){
       cfg={title:x.title,description:x.description,registrationEnd:x.endAt,formId:x.formId,link:`register.html?form=${encodeURIComponent(x.formId)}`,buttonText:x.buttonText};
      }
     }
    }
   }catch(error){console.warn('Custom homepage countdown unavailable; checking published programmes.',error);}
   if(!cfg){
    const snap=await db.collection('programmes').where('published','==',true).get();
    const now=new Date();
    cfg=snap.docs.map(doc=>({id:doc.id,...doc.data()}))
     .filter(item=>item.registrationOpen!==false&&asDate(item.registrationEnd)&&asDate(item.registrationEnd)>now)
     .sort((a,b)=>asDate(a.registrationEnd)-asDate(b.registrationEnd))[0]||null;
   }
   if(!cfg){box.classList.add('hidden');section?.classList.add('hidden');return;}
   const end=asDate(cfg.registrationEnd);
   if(!end){box.classList.add('hidden');section?.classList.add('hidden');return;}
   section?.classList.remove('hidden');
   box.classList.remove('hidden');
   $('#countTitle').textContent=cfg.title||'Upcoming programme';
   $('#countDescription').textContent=cfg.description||'';
   $('#countLink').href=cfg.link||(cfg.formId?`register.html?form=${encodeURIComponent(cfg.formId)}`:'programmes.html');
   if(cfg.buttonText)$('#countLink').textContent=cfg.buttonText;
   const tick=()=>{
    const ms=Math.max(0,end.getTime()-Date.now());
    const values=[Math.floor(ms/86400000),Math.floor(ms/3600000)%24,Math.floor(ms/60000)%60,Math.floor(ms/1000)%60];
    $('#countdown').innerHTML=values.map((value,index)=>`<div><b>${String(value).padStart(2,'0')}</b><small>${['DAYS','HOURS','MINS','SECS'][index]}</small></div>`).join('');
   };
   tick();
   setInterval(tick,1000);
  }catch(error){
   console.warn('Upcoming programme data unavailable:',error);
   box.classList.add('hidden');
   section?.classList.add('hidden');
  }
 }
 async function loadForms(){const list=$('#formsList');if(!list||!db)return;try{let s=await db.collection('forms').where('published','==',true).where('active','==',true).get();let forms=s.docs.map(d=>({id:d.id,...d.data()})).filter(f=>f.active!==false);const requested=new URLSearchParams(location.search).get('form');list.innerHTML=forms.map(f=>`<article class="news-card"><div class="inside"><div class="eyebrow">REGISTRATION</div><h3>${esc(f.title)}</h3><p>${esc(f.description||'Register your interest in this DAGC programme.')}</p><a class="btn" href="${f.externalUrl?esc(f.externalUrl):'register.html?form='+encodeURIComponent(f.id)}" ${f.externalUrl?'target="_blank" rel="noopener noreferrer"':''}>${f.externalUrl?'Open external form':'Open form'}</a></div></article>`).join('')||'<div class="empty">No open registration forms at the moment. Please contact DAGC for upcoming opportunities.</div>';if(requested){const f=forms.find(x=>x.id===requested);if(f)renderDynamicForm(f)}else if(forms.length===1)renderDynamicForm(forms[0]);}catch(e){console.warn(e)}}
 function renderDynamicForm(f){const mount=$('#dynamicFormMount');if(!mount)return;if(f.externalUrl){const safeUrl=/^https:\/\//i.test(f.externalUrl)?f.externalUrl:'';if(!safeUrl){mount.innerHTML='<div class="empty">This external registration link is invalid. Please contact DAGC.</div>';return;}mount.innerHTML=`<section class="section"><div class="container"><div class="form-card"><div class="eyebrow">EXTERNAL REGISTRATION</div><h2 style="font:800 26px Manrope">${esc(f.title)}</h2><p class="muted">${esc(f.description||'Complete your registration using the secure external form below.')}</p><div style="width:100%;min-height:850px"><iframe title="${esc(f.title)}" src="${esc(safeUrl)}" loading="lazy" style="width:100%;height:850px;border:0" referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="muted">If the form does not appear, <a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">open it in a new tab</a>.</p></div></div></section>`;return;}const fields=Array.isArray(f.fields)?f.fields:[];const fieldHtml=(x,i)=>{const name=`f${i}`,required=x.required?'required':'';const opts=(x.options||[]).map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('');let control='';if(x.type==='textarea')control=`<textarea name="${name}" ${required}></textarea>`;else if(x.type==='select')control=`<select name="${name}" ${required}><option value="">Choose an option</option>${opts}</select>`;else if(x.type==='radio')control=`<div class="choice-options">${(x.options||[]).map((o,j)=>`<label><input type="radio" name="${name}" value="${esc(o)}" ${required} ${j===0?'':''}> ${esc(o)}</label>`).join('')}</div>`;else if(x.type==='checkbox')control=`<div class="choice-options">${(x.options||[]).map(o=>`<label><input type="checkbox" name="${name}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</div>`;else control=`<input name="${name}" type="${({email:'email',tel:'tel',number:'number',date:'date',time:'time'})[x.type]||'text'}" ${required}>`;return `<div class="field ${x.type==='textarea'||x.type==='radio'||x.type==='checkbox'?'full':''}"><label>${esc(x.label)}${x.required?' *':''}</label>${control}</div>`};mount.innerHTML=`<section class="section"><div class="container"><div class="form-card"><div class="eyebrow">DAGC REGISTRATION</div><h2 style="font:800 26px Manrope">${esc(f.title)}</h2><p class="muted">${esc(f.description||'Complete the form below.')}</p><form id="dynamicRegForm" data-form="${esc(f.id)}"><div class="form-grid">${fields.map(fieldHtml).join('')}<div class="field full"><button class="btn" type="submit">Submit registration</button><p class="muted" id="regStatus"></p></div></div></form></div></div></section>`;$('#dynamicRegForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;if(!db){$('#regStatus').textContent='Registration service is not configured yet.';return}const fd=new FormData(form),answers={};for(let i=0;i<fields.length;i++){const x=fields[i],values=fd.getAll(`f${i}`);if(x.required&&x.type==='checkbox'&&!values.length){$('#regStatus').textContent=`Please answer: ${x.label}`;return}answers[x.label]=x.type==='checkbox'?values:(values[0]||'')}try{await db.collection('submissions').add({formId:f.id,formTitle:f.title,answers,status:'new',createdAt:firebase.firestore.FieldValue.serverTimestamp()});form.reset();$('#regStatus').textContent='Thank you. Your registration has been submitted.'}catch(err){console.error(err);$('#regStatus').textContent='Unable to submit right now. Please contact DAGC.'}})}
 async function loadPostDetail(){
  const mount=$('#postDetail');if(!mount)return;const id=new URLSearchParams(location.search).get('id');if(!id||!db){mount.innerHTML='<div class="empty">This article link is incomplete or the publishing service is unavailable.</div>';return;}
  try{const snap=await db.collection('posts').doc(id).get();if(!snap.exists||snap.data().published!==true){mount.innerHTML='<div class="empty">This article is not available. It may have been unpublished or removed.</div>';return;}
   const p={id,...snap.data()},url=location.href,body=safeArticleHtml(p.body||''),date=dateLabel(p.publishedDate||p.createdAt),read=articleReadTime(body);document.title=`${p.title} | DAGC News & Blog`;const desc=document.querySelector('meta[name="description"]');if(desc)desc.content=(p.excerpt||plainHtml(body).slice(0,155)).slice(0,160);
   mount.innerHTML=`<article class="article-page"><a class="article-back" href="news.html">← Back to News &amp; Blog</a><header class="article-header"><div class="eyebrow">${esc(p.category||'DAGC NEWS')}${p.subcategory?' · '+esc(p.subcategory):''}</div><h1>${esc(p.title||'DAGC Article')}</h1><p class="article-deck">${esc(p.excerpt||'')}</p><div class="article-byline"><span>By ${esc(p.author||'DAGC Editorial Team')}</span><span>${esc(date)}</span><span>${read} min read</span></div></header>${p.image?`<figure class="article-cover-wrap"><img class="article-cover" src="${esc(p.image)}" alt="${esc(p.title||'Article cover')}"></figure>`:''}<div class="article-content">${body}</div><div class="post-interactions"><button id="likePostBtn" type="button" aria-pressed="false">♡ Like <span id="likeCount">0</span></button><button id="sharePostBtn" type="button">Share article</button><button id="copyPostBtn" type="button">Copy link</button><a href="https://wa.me/?text=${encodeURIComponent((p.title||'DAGC article')+' '+url)}" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener">Facebook</a><a href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener">LinkedIn</a><a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title||'DAGC article')}" target="_blank" rel="noopener">X</a></div><section class="article-comments" id="articleComments"><div class="section-head article-comments-head"><div class="eyebrow">Join the conversation</div><h2>Comments</h2><p>Share a respectful response or reflection. You do not need an account to comment.</p></div><form class="comment-form" id="publicCommentForm"><div class="comment-form-grid"><input name="name" maxlength="80" placeholder="Your name" required><textarea name="body" maxlength="1500" rows="4" placeholder="Write your comment…" required></textarea><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="comment-honeypot"><button class="btn" type="submit">Post comment</button></div><p class="muted" id="commentStatus" role="status">Comments appear immediately. DAGC administrators may hide comments that violate community standards.</p></form><div id="publicCommentList" aria-live="polite"></div></section><section class="related-articles" id="relatedArticles"></section></article>`;
   // Optional engagement features must never prevent the article itself from displaying.
   let visitor='';
   try{
    const visitorKey='dagcVisitorKey';
    visitor=localStorage.getItem(visitorKey)||'';
    if(!visitor){
     visitor=(window.crypto&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2));
     localStorage.setItem(visitorKey,visitor);
    }
   }catch(e){
    console.warn('Visitor storage unavailable:',e);
    visitor=(window.crypto&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2));
   }
   const likeRef=db.collection('postLikes').doc(id+'_'+visitor);
   async function refreshLikes(){
    const s=await db.collection('postLikes').where('postId','==',id).get();
    let own=null;
    try{own=await likeRef.get();}catch(e){console.warn('Visitor like lookup unavailable:',e);}
    $('#likeCount').textContent=s.size;
    $('#likePostBtn').innerHTML=(own&&own.exists?'♥ Liked':'♡ Like')+' <span id="likeCount">'+s.size+'</span>';
    $('#likePostBtn').disabled=!!(own&&own.exists);
    $('#likePostBtn').setAttribute('aria-pressed',String(!!(own&&own.exists)));
   }
   try{await refreshLikes();}catch(e){console.warn('Article likes unavailable:',e);}
   $('#likePostBtn').addEventListener('click',async()=>{
    try{await likeRef.set({postId:id,createdAt:firebase.firestore.FieldValue.serverTimestamp()});await refreshLikes();}
    catch(e){console.warn('Like action failed:',e);toast('Unable to record your like. Please try again.');}
   });
   $('#sharePostBtn').addEventListener('click',async()=>{try{if(navigator.share)await navigator.share({title:p.title,url});else{await navigator.clipboard.writeText(url);toast('Article link copied.');}}catch(e){}});
   $('#copyPostBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(url);toast('Article link copied.');}catch(e){toast('Copy is unavailable in this browser.');}});
   async function refreshComments(){
    const cs=await db.collection('postComments').where('postId','==',id).where('hidden','==',false).limit(100).get();
    const comments=cs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>{const ta=a.createdAt?.toDate?a.createdAt.toDate().getTime():0,tb=b.createdAt?.toDate?b.createdAt.toDate().getTime():0;return tb-ta;});
    $('#publicCommentList').innerHTML=comments.map(c=>`<article class="comment-item"><div class="comment-author">${esc(c.name||'Visitor')}</div><time class="comment-admin-meta">${esc(c.createdAt?.toDate?c.createdAt.toDate().toLocaleString():'Just now')}</time><p>${esc(c.body||'')}</p></article>`).join('')||'<p class="muted">Be the first to comment on this article.</p>';
   }
   try{await refreshComments();}catch(e){console.warn('Article comments unavailable:',e);$('#publicCommentList').innerHTML='<p class="muted">Comments are temporarily unavailable.</p>';}
   $('#publicCommentForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const f=e.currentTarget,name=f.elements.name.value.trim(),comment=f.elements.body.value.trim();
    if(f.elements.website.value)return;
    if(!name||!comment)return;
    let last=0;
    try{last=Number(localStorage.getItem('dagcCommentLast')||0);}catch(e){console.warn('Comment rate-limit storage unavailable:',e);}
    if(Date.now()-last<20000){$('#commentStatus').textContent='Please wait a little before posting another comment.';return;}
    const submit=f.querySelector('button[type="submit"]');
    submit.disabled=true;$('#commentStatus').textContent='Posting your comment…';
    try{
     await db.collection('postComments').add({postId:id,postTitle:p.title,name,body:comment,hidden:false,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
     try{localStorage.setItem('dagcCommentLast',String(Date.now()));}catch(storageError){console.warn('Comment rate-limit storage unavailable:',storageError);}
     f.reset();$('#commentStatus').textContent='Your comment has been posted.';
     try{await refreshComments();}catch(refreshError){console.warn('Comment refresh failed:',refreshError);}
    }catch(err){console.warn(err);$('#commentStatus').textContent='Comment could not be posted. Please try again later.';}
    finally{submit.disabled=false;}
   });
   const related=await getDocs('posts',100),matches=related.filter(x=>x.id!==id&&x.category&&x.category===p.category).slice(0,3);const relatedMount=$('#relatedArticles');if(relatedMount)relatedMount.innerHTML=matches.length?`<div class="eyebrow">Continue reading</div><h2>Related articles</h2><div class="news-grid">${matches.map(articleCard).join('')}</div>`:'';
  }catch(e){console.error('Public article error:',e);mount.innerHTML='<div class="empty">Unable to load this article right now. Please refresh the page.</div>';}
 }
 const cf=$('#contactForm');cf?.addEventListener('submit',async e=>{e.preventDefault();const status=$('#contactStatus');if(!db){status.textContent='Contact form service is not configured yet. Please email DAGC directly.';return}const v=Object.fromEntries(new FormData(cf).entries());try{await db.collection('inquiries').add({...v,status:'new',createdAt:firebase.firestore.FieldValue.serverTimestamp()});cf.reset();status.textContent='Your message has been sent. Thank you for contacting DAGC.'}catch(err){console.error(err);status.textContent='Message could not be sent. Please email dunamisiag@gmail.com.'}});

 // Structure dropdown works with pointer, keyboard and touch.
 $$('.nav-dropdown').forEach(dropdown=>{const toggle=dropdown.querySelector('.nav-dropdown-toggle');toggle?.addEventListener('click',()=>{const open=dropdown.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});document.addEventListener('click',e=>{if(!dropdown.contains(e.target)){dropdown.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}});});
 // Five-frame visual introduction: vertical slide + gentle zoom, with manual controls.
 const slider=$('#dagcSlider');
 if(slider){const slides=[...slider.querySelectorAll('.dagc-slide')];const count=$('#sliderCount'),progress=$('#sliderProgress');let current=0,timer=null;const duration=6000;function showSlide(n){current=(n+slides.length)%slides.length;slides.forEach((el,i)=>el.classList.toggle('is-active',i===current));if(count)count.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');slider.classList.remove('is-playing');void slider.offsetWidth;slider.classList.add('is-playing');if(progress){progress.style.animation='none';void progress.offsetWidth;progress.style.animation='';} }function stop(){if(timer)clearInterval(timer);timer=null;slider.classList.remove('is-playing');}function start(){stop();if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){showSlide(current);timer=setInterval(()=>showSlide(current+1),duration);}}$('#sliderNext')?.addEventListener('click',()=>{showSlide(current+1);startTimer();});$('#sliderPrev')?.addEventListener('click',()=>{showSlide(current-1);startTimer();});function startTimer(){stop();timer=setInterval(()=>showSlide(current+1),duration);}slider.addEventListener('mouseenter',stop);slider.addEventListener('mouseleave',start);slider.addEventListener('focusin',stop);slider.addEventListener('focusout',start);document.addEventListener('visibilitychange',()=>document.hidden?stop():start());if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){showSlide(0);timer=setInterval(()=>showSlide(current+1),duration);} }

 loadMedia();loadSiteSettings();loadTicker();loadSponsors();loadPosts();loadProgrammes();loadResources();loadResearch();loadGallery();loadCountdown();loadForms();loadPostDetail();
})();
