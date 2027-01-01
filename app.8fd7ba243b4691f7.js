const escapeHtml=value=>String(value??"").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
const label=value=>String(value||"unknown").replaceAll("_"," ").replace(/\b\w/g,char=>char.toUpperCase());
const known=value=>value&&value!=="unknown"?value:"";
const dateLabel=value=>{const date=new Date(value);return Number.isNaN(date.valueOf())?String(value||""):date.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})};
const relativeUpdate=value=>{const date=new Date(value);if(Number.isNaN(date.valueOf()))return "Updated date unavailable";const today=new Date();today.setHours(0,0,0,0);const observed=new Date(date);observed.setHours(0,0,0,0);const days=Math.max(0,Math.round((today-observed)/86400000));return days===0?"Updated today":days===1?"Updated yesterday":`Updated ${days} days ago`};
// A first_seen_at is a New York calendar day, "2026-09-02". Noon keeps it that day in every visitor's time zone.
const dayParts=(day,parts)=>{const date=new Date(`${day}T12:00`);return date.toLocaleDateString("en-US",date.getFullYear()===new Date().getFullYear()?parts:{...parts,year:"numeric"})};
const since=day=>day?dayParts(day,{month:"long",day:"numeric"}):"";
const safeHttps=value=>{try{const url=new URL(value);return url.protocol==="https:"?url.href:""}catch{return ""}};
const heartIcon='<svg class="heart-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 2.5 12.2 2.5 8.6A5 5 0 0 1 12 6.4a5 5 0 0 1 9.5 2.2c0 3.6-2.5 7-9.5 11.9Z"/></svg>';
const favoriteStorageKey="just-rescues:favorites:v1";
const readFavorites=()=>{try{const value=JSON.parse(localStorage.getItem(favoriteStorageKey)||"[]");return new Set(Array.isArray(value)?value.filter(item=>typeof item==="string"):[])}catch{return new Set()}};
const writeFavorites=favorites=>localStorage.setItem(favoriteStorageKey,JSON.stringify([...favorites]));
const favoriteButton=dog=>`<button class="favorite-button" type="button" data-favorite-id="${escapeHtml(dog.id)}" data-favorite-name="${escapeHtml(dog.name)}" aria-pressed="false" aria-label="Add ${escapeHtml(dog.name)} to your list">${heartIcon}</button>`;
const syncFavoriteButton=(button,favorites=readFavorites())=>{const saved=favorites.has(button.dataset.favoriteId);button.setAttribute("aria-pressed",String(saved));if("favoriteText" in button.dataset){button.textContent=saved?"Saved":"Save";return}button.setAttribute("aria-label",`${saved?"Remove":"Add"} ${button.dataset.favoriteName||"this pet"} ${saved?"from":"to"} your list`)};
const syncFavoriteButtons=root=>{const favorites=readFavorites();root.querySelectorAll("[data-favorite-id]").forEach(button=>syncFavoriteButton(button,favorites))};
const photo=(dog,source=dog.image_url)=>{const url=safeHttps(source);return url?`<div class="photo"><img data-rescue-image loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${escapeHtml(url)}" alt="${escapeHtml(dog.name)}"><span data-photo-fallback class="hidden" hidden>No photo available</span></div>`:`<div class="photo"><span>No photo available</span></div>`};
const outboundAttributes=(rescue,dog,surface,kind)=>`data-outbound-referral data-outbound-rescue="${escapeHtml(rescue)}"${dog?` data-outbound-dog="${escapeHtml(dog)}"`:""} data-outbound-surface="${escapeHtml(surface)}" data-outbound-kind="${escapeHtml(kind)}"`;
const rescueLink=(dog,surface)=>{const url=safeHttps(dog.rescue_website_url);const name=escapeHtml(dog.rescue_name);return url?`<a ${outboundAttributes(dog.source_key,dog.id,surface,"rescue_website")} href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="Visit ${name}">${name}</a>`:name};
const sitePath=path=>`/${String(path||"").replace(/^\/+/,"").replace(/(^|\/)index\.html$/,"$1")}`;
const petNoun=(species,count)=>`${species==="cat"?"cat":species==="dog"?"dog":"pet"}${count===1?"":"s"}`;
const ageWord=dog=>dog.species==="cat"&&dog.age_group==="puppy"?"kitten":known(dog.age_group);
const breedName=dog=>dog.breed_display||dog.breed_primary||"";
const traits=dog=>[ageWord(dog),known(dog.size_group),known(dog.sex)].filter(Boolean).map(value=>`<span class="pill">${escapeHtml(label(value))}</span>`).join("");
const soonPill=dog=>dog.availability_detail==="coming_soon"?'<span class="pill soon">Coming soon</span>':"";
const breedAndPlace=dog=>{const text=[breedName(dog),dog.source_location_label].filter(Boolean).map(escapeHtml).join(" · ");return text?`<div class="muted">${text}</div>`:""};
const card=dog=>`<article class="card"><div class="photo-wrap"><a class="photo-link" href="${escapeHtml(sitePath(dog.page_path))}">${photo(dog)}</a>${favoriteButton(dog)}</div><div class="card-body"><div class="eyebrow">${rescueLink(dog,"catalog_card")}</div><h3><a href="${escapeHtml(sitePath(dog.page_path))}">${escapeHtml(dog.name)}</a></h3>${breedAndPlace(dog)}<div class="traits">${soonPill(dog)}${traits(dog)}</div><div class="card-updated">${escapeHtml(relativeUpdate(dog.last_observed_at))}</div></div></article>`;
const revealNoPhoto=image=>{const photo=image.closest(".photo");image.remove();const fallback=photo?.querySelector("[data-photo-fallback]");if(fallback){fallback.classList.remove("hidden");fallback.hidden=false}};
const installImageFallbacks=root=>root.querySelectorAll("img[data-rescue-image]").forEach(image=>{image.addEventListener("error",()=>revealNoPhoto(image),{once:true});if(image.complete&&!image.naturalWidth)revealNoPhoto(image)});
installImageFallbacks(document);
const reducedMotion=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollMotion=()=>reducedMotion()?"auto":"smooth";
const plainClick=event=>!(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey);
const navToggle=document.querySelector("[data-nav-toggle]");
const navMenu=document.querySelector("#main-navigation");
const closeNavMenu=()=>{navMenu.classList.remove("is-open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Open navigation menu")};
navToggle.addEventListener("click",()=>{const open=!navMenu.classList.contains("is-open");navMenu.classList.toggle("is-open",open);navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",`${open?"Close":"Open"} navigation menu`)});
document.addEventListener("click",event=>{if(!navMenu.contains(event.target)&&!navToggle.contains(event.target))closeNavMenu()});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&navMenu.classList.contains("is-open")){closeNavMenu();navToggle.focus()}});
syncFavoriteButtons(document);
// The script adds the heart, so a page's HTML stays the same for search engines.
const savedHeart=document.createElement("a");savedHeart.className="saved-heart";savedHeart.href="/favorites/";navToggle.before(savedHeart);
const favoritesLink=navMenu.querySelector('a[href="/favorites/"]');
const syncSavedCount=()=>{const saved=readFavorites().size;savedHeart.innerHTML=heartIcon+(saved||"");savedHeart.setAttribute("aria-label",`Your list, ${saved||"none"} saved`);savedHeart.classList.toggle("has-saved",saved>0);favoritesLink.textContent=saved?`Your list (${saved})`:"Your list"};
syncSavedCount();
document.addEventListener("favoriteschange",()=>{syncFavoriteButtons(document);syncSavedCount()});
window.addEventListener("pageshow",event=>{if(event.persisted)document.dispatchEvent(new Event("favoriteschange"))});
new IntersectionObserver(([entry])=>savedHeart.classList.toggle("is-floating",!entry.isIntersecting)).observe(document.querySelector("header"));
document.addEventListener("click",event=>{const button=event.target.closest("[data-favorite-id]");if(!button)return;event.preventDefault();const favorites=readFavorites();const id=button.dataset.favoriteId;favorites.has(id)?favorites.delete(id):favorites.add(id);writeFavorites(favorites);document.dispatchEvent(new Event("favoriteschange"))});

const reportOutboundReferral=anchor=>{const destination=new URL(anchor.href);const event={rescue:anchor.dataset.outboundRescue||"",dog:anchor.dataset.outboundDog||"",surface:anchor.dataset.outboundSurface||"",kind:anchor.dataset.outboundKind||"",destination_host:destination.host};const body=JSON.stringify(event);try{if(navigator.sendBeacon?.("/api/outbound-click",new Blob([body],{type:"application/json"})))return;fetch("/api/outbound-click",{method:"POST",body,headers:{"content-type":"application/json"},keepalive:true}).catch(()=>{})}catch{}};
document.addEventListener("click",event=>{if(event.defaultPrevented)return;const anchor=event.target.closest("a[data-outbound-referral]");if(anchor)reportOutboundReferral(anchor)});

// Every data path starts at the root, because an open pet window gives the front page that pet's address.
const getJson=(path,options)=>fetch(`/${path}`,options).then(response=>{if(!response.ok)throw new Error(`${path}: ${response.status}`);return response.json()});
const readManifest=()=>getJson("manifest.json",{cache:"no-store"});
let detailFiles=null;
const detailGroups=new Map();
const readDetailGroup=async group=>{detailFiles??=readManifest().then(manifest=>getJson(manifest.assets.details.path)).then(index=>index.files);const path=(await detailFiles)[group];if(!path)return [];if(!detailGroups.has(path))detailGroups.set(path,getJson(path).then(payload=>payload.dogs));return detailGroups.get(path)};
// A page left open across a release holds paths the new release no longer serves, so one failure starts over from a fresh manifest.
const loadPet=async id=>{const group=id.slice(0,2);const forget=()=>{detailFiles=null;detailGroups.clear()};const dogs=await readDetailGroup(group).catch(()=>{forget();return readDetailGroup(group)}).catch(error=>{forget();throw error});const dog=dogs.find(dog=>dog.id===id);return dog&&{...dog,image_url:(dog.image_urls||[])[0]}};

const app=document.querySelector("[data-catalog-app]");
if(app){
  const FIRST_PETS=15;const MORE_PETS=24;
  const form=document.querySelector("#dog-search");
  const wall=document.querySelector("#dog-results");
  const emptyWall=document.querySelector("#no-results");
  const count=document.querySelector("#result-count");
  const more=document.querySelector("#show-more");
  const others=document.querySelector("#show-others");
  const resultsSection=document.querySelector("#catalog-results");
  const backToFilters=document.querySelector("#back-to-filters");
  const breedWord=document.querySelector("#breed-word");
  const breedPanel=document.querySelector("#breeds");
  const breedInput=breedPanel.querySelector("input");
  const breedList=document.querySelector("#breed-list");
  const searchStateKey="just-rescues:catalog-search:v1";
  const searchParams=new URLSearchParams(location.search);
  const landAtResults=location.hash==="#catalog-results";
  const day=new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"});
  // Rescues take turns, one pet each. Every New York day draws a new order, so no pet always leads.
  const dailyOrder=pets=>{const draw=id=>[...`${day} ${id}`].reduce((hash,character)=>Math.imul(hash^character.charCodeAt(0),16777619)>>>0,2166136261);const turns={};return pets.map(pet=>({pet,drawn:draw(pet.id)})).sort((left,right)=>left.drawn-right.drawn).map(({pet})=>({pet,turn:turns[pet.source_key]=(turns[pet.source_key]||0)+1,rescue:draw(pet.source_key)})).sort((left,right)=>left.turn-right.turn||left.rescue-right.rescue).map(({pet})=>pet)};
  const swap=change=>{if(reducedMotion()||!document.startViewTransition)return change();document.startViewTransition(change).finished.catch(()=>{})};

  // Rescues spell one breed many ways. plainBreed gives each the order and spelling people say: "Retriever, Labrador" and
  // "Labrador Retriever" are one breed, and so are "DSH", "Domestic Short Hair" and "Domestic Shorthair".
  const normalized=value=>String(value||"").trim().toLowerCase();
  const hairLength={s:"short",m:"medium",l:"long"};
  const plainBreed=value=>{const text=normalized(value).replace(/\([^)]*\)?/g," ").replace(/\s+/g," ").trim();const [base,...kind]=text.split(/\s*,\s*/);return [...kind,base].filter(Boolean).join(" ").replace(/^(?:domestic )?(short|medium|long)[ -]?hair(?:ed)?\b|^d([sml])h\b/,(_,length,letter)=>`domestic ${length||hairLength[letter]}hair`).replace(/\bpitbull/g,"pit bull").replace(/\blab\b/g,"labrador")};
  const splitBreeds=value=>String(value||"").split(/\s*\/\s*|\s+&\s+|\s+and\s+/i).map(plainBreed).filter(Boolean);
  const withoutMix=breed=>breed.replace(/\s*\b(?:(?:small|medium|(?:extra[- ])?large) )?(?:mixed breed|mixed|mix|cross)$/,"").trim();
  const isMixQuery=query=>/^mix(?:ed)?(?: breeds?)?$/.test(query);
  const breedIs=(dog,query)=>{if(isMixQuery(query))return dog.mixed;const words=query.split(" ");return dog.breeds.some(breed=>words.every(word=>breed.includes(word)))};
  const words=value=>` ${normalized(value).replace(/['’]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim()}`;
  const nameHas=(name,query)=>words(query)!==" "&&words(name).includes(words(query));
  const withBreeds=dog=>{const breed=normalized(dog.breed_primary);return {...dog,breeds:[...new Set([...splitBreeds(dog.breed_display),...splitBreeds(dog.breed_primary)])],mixed:!breed||breed.includes("mix")||breed.includes("cross")}};

  const NOTHING_CHOSEN={breed:"",species:"",age:"",size:"",sex:"",rescue:""};
  const SELECTS=["species","age","size","sex","rescue"];
  // Old links and /adopt/ pages also say ?query=, for a breed, pet or rescue, and ?mixed=small.
  const readChoices=raw=>{const next={...NOTHING_CHOSEN};for(const name of SELECTS){const value=String(raw[name]??"");if([...form.elements[name].options].some(option=>option.value===value))next[name]=value}next.breed=plainBreed(raw.breed??raw.query);if(["small","medium","large"].includes(raw.mixed)){next.breed="mixed";next.size=raw.mixed}if(next.species==="cat")next.size="";return next};
  const readSaved=()=>{try{const value=JSON.parse(sessionStorage.getItem(searchStateKey)||"null");return value&&typeof value==="object"&&value.filters&&typeof value.filters==="object"?value:null}catch{return null}};
  const saved=readSaved();
  let chosen=readChoices(searchParams.size?Object.fromEntries(searchParams):saved?.filters||{});
  // "Back to results", the browser's back button and a refresh keep the visitor's place. A new visit or a new day's order starts over.
  const returning=landAtResults||["back_forward","reload"].includes(performance.getEntriesByType("navigation")[0]?.type);
  const place=returning&&saved?.day===day&&JSON.stringify(readChoices(saved.filters))===JSON.stringify(chosen)?saved:null;
  let shown=Math.max(FIRST_PETS,Number.isInteger(place?.shown)?place.shown:0);
  let turnedBy=Number.isInteger(place?.turnedBy)?place.turnedBy:0;
  let dogs=null;let matches=[];

  const searched=query=>{if(!query)return dogs;const byBreed=dogs.filter(dog=>breedIs(dog,query));return byBreed.length?byBreed:dogs.filter(dog=>nameHas(dog.name,query))};
  const matching=choices=>searched(choices.breed).filter(dog=>(!choices.species||dog.species===choices.species)&&(!choices.rescue||dog.source_key===choices.rescue)&&(!choices.age||dog.age_group===choices.age)&&(!choices.size||dog.size_group===choices.size)&&(!choices.sex||dog.sex===choices.sex));

  // Browsers without field-sizing give every select the width of its longest option.
  const ruler=CSS.supports("field-sizing","content")?null:document.createElement("canvas").getContext("2d");
  const fitWords=()=>{if(ruler)for(const select of form.querySelectorAll(".ask select")){const style=getComputedStyle(select);ruler.font=`500 ${style.fontSize} ${style.fontFamily}`;select.style.width=`${Math.ceil(ruler.measureText(select.selectedOptions[0].text).width+parseFloat(style.fontSize)*.72)}px`}};
  const writeSentence=()=>{
    for(const name of SELECTS)form.elements[name].value=chosen[name];
    form.elements.age.querySelector('[value="puppy"]').textContent={cat:"kitten",dog:"puppy"}[chosen.species]||"baby";
    document.querySelector("#size-words").hidden=chosen.species==="cat";
    const isName=Boolean(dogs&&chosen.breed&&!dogs.some(dog=>breedIs(dog,chosen.breed))&&dogs.some(dog=>nameHas(dog.name,chosen.breed)));
    document.querySelector("#breed-joint").textContent=isName?"named":"of";
    breedWord.textContent=isName?chosen.breed:chosen.breed?`${chosen.breed.replace(/ breeds?$/,"")} breed`:"any breed";
    fitWords();
  };
  if(ruler){addEventListener("resize",fitWords);document.fonts.ready.then(fitWords)}
  writeSentence();

  const tile=(dog,index)=>`<li class="tile${index?"":" big"}" data-tile="${escapeHtml(dog.id)}"><a class="tile-link" href="${escapeHtml(sitePath(dog.page_path))}" data-pet="${escapeHtml(dog.id)}">${photo(dog)}<span class="tag">${escapeHtml(dog.name)}${soonPill(dog)}<small>${escapeHtml([ageWord(dog)&&label(ageWord(dog)),breedName(dog)].filter(Boolean).join(", "))}</small></span></a>${favoriteButton(dog)}</li>`;
  const tiles=()=>[...wall.children];
  // Pets without a photo, or with one that does not load, come after the others and never take the big first tile.
  // After a few failures the photos are probably blocked or offline, so the order stays put.
  const MOST_LEAD_MOVES=3;
  const brokenPhotos=new Set();
  const lacksPhoto=dog=>!safeHttps(dog.image_url)||brokenPhotos.has(dog.id);
  const moveBrokenLead=()=>{const lead=wall.querySelector(".tile.big img");const dog=matches[0];lead?.addEventListener("error",()=>{if(brokenPhotos.size>=MOST_LEAD_MOVES||matches[0]!==dog||wall.contains(document.activeElement)||matches.slice(1).every(lacksPhoto))return;brokenPhotos.add(dog.id);render()},{once:true})};
  const render=()=>{
    writeSentence();
    if(!dogs)return;
    const all=matching(chosen);const turn=all.length?turnedBy%all.length:0;
    const turned=[...all.slice(turn),...all.slice(0,turn)];
    matches=[...turned.filter(dog=>!lacksPhoto(dog)),...turned.filter(lacksPhoto)];
    wall.innerHTML=matches.slice(0,shown).map(tile).join("");
    for(const item of tiles().slice(0,FIRST_PETS))item.style.viewTransitionName=`pet-${item.dataset.tile.replace(/[^\w-]/g,"-")}`;
    wall.hidden=!matches.length;emptyWall.hidden=matches.length>0;
    count.textContent=`${matches.length.toLocaleString("en-US")} ${petNoun(chosen.species,matches.length)} ${matches.length===1?"is":"are"} waiting today`;
    more.hidden=shown>=matches.length;more.textContent=`Show more ${petNoun(chosen.species,0)}`;
    others.hidden=matches.length<=FIRST_PETS;
    installImageFallbacks(wall);syncFavoriteButtons(wall);moveBrokenLead();
  };
  const writeAddress=()=>{const params=new URLSearchParams(Object.entries(chosen).filter(([,value])=>value));history.replaceState(null,"",params.size?`?${params}`:location.pathname)};
  const choose=changes=>{chosen=readChoices({...chosen,...changes});shown=FIRST_PETS;turnedBy=0;writeAddress();swap(render)};
  const scrollToSearch=()=>form.scrollIntoView({behavior:scrollMotion(),block:"start"});

  const COMMON_BREEDS=["Poodle","Chihuahua","Pit Bull","Staffordshire","Labrador","Golden Retriever","German Shepherd","Husky","Beagle","Terrier","Retriever","Hound","Shepherd","Boxer","Bulldog","French Bulldog","Border Collie","Corgi","Dachshund","Pomeranian","Pug","Shih Tzu","Shiba Inu","Rottweiler","Jindo","Malinois","Cane Corso","Great Pyrenees","Maltese","Yorkshire","Samoyed","Mastiff","Greyhound","Akita","Doberman","Schnauzer","Spaniel","Bichon","Chow Chow","Jack Russell","Malamute","Sheltie","Domestic Shorthair","Domestic Mediumhair","Domestic Longhair","Siamese","Tabby","Tuxedo","Calico","Bombay","Maine Coon"].map(name=>({name,set:{breed:name.toLowerCase()}}));
  const MIXED_BREEDS=[{name:"Mixed",set:{breed:"mixed"}},...["small","medium","large"].map(size=>({name:`${label(size)} mixed`,set:{breed:"mixed",size}}))];
  let choices=[];
  const breedChoices=query=>{
    const offered=[...COMMON_BREEDS,...MIXED_BREEDS.filter(({set})=>!set.size||chosen.species!=="cat")];
    if(!query)return offered;
    const asWords=query.split(" ");const found=offered.filter(({name})=>asWords.every(word=>name.toLowerCase().includes(word)));
    const taken=new Set(found.map(({name})=>name.toLowerCase()));
    const listed=new Set(dogs.flatMap(dog=>dog.breeds).map(withoutMix).filter(breed=>asWords.every(word=>breed.includes(word))));
    for(const breed of [query,...listed])if(breed&&!taken.has(breed)&&!isMixQuery(breed)&&dogs.some(dog=>breedIs(dog,breed))){taken.add(breed);found.push({name:label(breed),set:{breed}})}
    return found;
  };
  const choiceButton=({name,set,total})=>{choices.push(set);return `<button class="choice" type="button" data-choice="${choices.length-1}"${set.breed===chosen.breed&&(set.size??chosen.size)===chosen.size&&!set.rescue?' aria-current="true"':""}>${escapeHtml(name)}${total===undefined?"":` <span>${total.toLocaleString("en-US")}</span>`}</button>`};
  const drawBreeds=()=>{
    choices=[];
    if(!dogs){breedList.innerHTML="<p>Loading breeds…</p>";return}
    const typed=breedInput.value.trim();const query=plainBreed(typed);
    const breeds=breedChoices(query).map(choice=>({...choice,total:matching({...chosen,...choice.set}).length})).filter(({total})=>total).sort((left,right)=>right.total-left.total).slice(0,query?12:undefined);
    const group=(heading,items)=>items.length?`${heading?`<h3>${heading}</h3>`:""}<div class="choices">${items.join("")}</div>`:"";
    const named=typed?dogs.filter(dog=>nameHas(dog.name,typed)):[];
    const isBreed=query&&dogs.some(dog=>breedIs(dog,query));
    const rescues=typed?[...form.elements.rescue.options].filter(option=>option.value&&nameHas(option.text,typed)):[];
    breedList.innerHTML=[
      group("",[...(typed?[]:[choiceButton({name:"Any breed",set:{breed:""}})]),...breeds.map(choiceButton)]),
      group("Pets by name",[...(named.length>1&&!isBreed?[choiceButton({name:`All ${named.length} named ${typed}`,set:{breed:normalized(typed)}})]:[]),...named.slice(0,6).map(dog=>`<a class="choice" href="${escapeHtml(sitePath(dog.page_path))}" data-pet="${escapeHtml(dog.id)}">${escapeHtml(dog.name)} <span>${escapeHtml([breedName(dog),dog.rescue_name].filter(Boolean).join(", "))}</span></a>`)]),
      group("Rescues",rescues.slice(0,4).map(option=>choiceButton({name:option.text,set:{breed:"",rescue:option.value}}))),
    ].join("")||`<p>No ${petNoun(chosen.species,0)} listed as “${escapeHtml(typed)}” today.</p>`;
  };
  const toggleBreeds=open=>{breedPanel.hidden=!open;breedWord.setAttribute("aria-expanded",String(open));if(!open)return;breedInput.value="";drawBreeds();
    // On a touch screen the keyboard would cover the common breeds, so it waits for a tap on the box.
    if(matchMedia("(pointer:fine)").matches)breedInput.focus({preventScroll:true})};
  breedWord.addEventListener("click",()=>toggleBreeds(breedPanel.hidden));
  breedInput.addEventListener("input",drawBreeds);
  breedPanel.addEventListener("click",event=>{const button=event.target.closest("[data-choice]");if(!button)return;const set=choices[Number(button.dataset.choice)];toggleBreeds(false);breedWord.focus({preventScroll:true});choose(set)});
  breedPanel.addEventListener("keydown",event=>{
    if(event.key==="Escape"){toggleBreeds(false);breedWord.focus();return}
    if(event.key==="Enter"&&event.target===breedInput){event.preventDefault();breedList.querySelector(".choice")?.click();return}
    const step={ArrowDown:1,ArrowUp:-1}[event.key];if(!step)return;
    event.preventDefault();const stops=[breedInput,...breedList.querySelectorAll(".choice")];stops[(stops.indexOf(document.activeElement)+step+stops.length)%stops.length].focus();
  });

  const petWindow=document.querySelector("#pet-window");
  const petBody=petWindow.querySelector("#pet-window-body");
  const pageTitle=document.title;
  let openPet=null;let opener=null;
  const petFacts=(dog,rows)=>rows.filter(([,value])=>value).map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join("");
  const petNotice=dog=>`<div class="notice${["possibly_unavailable","unavailable"].includes(dog.availability_detail)?" danger":""}"><strong>${escapeHtml(dog.availability_label)}</strong>${dog.availability_warning?`<br>${escapeHtml(dog.availability_warning)}`:""}<br>Last checked ${escapeHtml(dateLabel(dog.last_observed_at))}. The rescue’s own page has the final word.</div>`;
  const feeBox=(dog,fee)=>`<div class="fee"><b>${escapeHtml(fee.amount)}</b><span>${escapeHtml(fee.detail)}${safeHttps(fee.source_url)?` <a ${outboundAttributes(dog.source_key,dog.id,"pet_window","rescue_website")} href="${escapeHtml(safeHttps(fee.source_url))}" target="_blank" rel="noopener">See their prices</a>`:""}</span></div>`;
  // details is null while the pet's record loads and false when it could not.
  const drawPet=(dog,details)=>{
    const focusKey=petWindow.contains(document.activeElement)?document.activeElement.dataset.key:"";
    const pet={...dog,...details};const page=escapeHtml(sitePath(pet.page_path));
    const listing=safeHttps(pet.detail_url);const apply=safeHttps(pet.application_url)||listing;
    const breed=breedName(pet);
    const link=(kind,url,attributes,text)=>url?`<a ${outboundAttributes(pet.source_key,pet.id,"pet_window",kind)} target="_blank" rel="noopener" href="${escapeHtml(url)}" ${attributes}>${text}</a>`:"";
    petBody.querySelector(".pet-info").innerHTML=`<h2 id="pet-window-name">${escapeHtml(pet.name)}</h2>${details?feeBox(pet,details.fee)+petNotice(details):details===false?`<div class="notice">The rest did not load. <a href="${page}">Open ${escapeHtml(pet.name)}’s page</a></div>`:""}<dl class="facts">${petFacts(pet,[
      ["Breed",breed&&`<button type="button" data-key="breed" data-show-breed="${escapeHtml(withoutMix(splitBreeds(breed)[0]||"")||"mixed")}">${escapeHtml(breed)}</button>`],
      ["Age",ageWord(pet)&&label(ageWord(pet))],["Sex",known(pet.sex)&&label(pet.sex)],["Size",known(pet.size_group)&&label(pet.size_group)],
      ["Weight",pet.weight_lb!=null?`${Number(pet.weight_lb.toFixed(1))} lb`:""],["Where",escapeHtml(pet.source_location_label)],["Rescue",rescueLink(pet,"pet_window")],["On our list since",since(pet.first_seen_at)],
    ])}</dl>${details?`<h3>In the rescue’s words</h3><p class="story">${escapeHtml(details.description_text?.trim()||"We have no description yet. The rescue’s own page may say more.")}</p>${listing&&listing!==apply?`<p>${link("original_listing",listing,"","See the rescue’s own listing")}</p>`:""}`:""}<div class="pet-actions">${link("application",apply,'class="button" data-key="apply"',"Apply")}<button class="quiet" type="button" data-key="save" data-favorite-text data-favorite-id="${escapeHtml(pet.id)}" aria-pressed="false">Save</button>${matches.length>1?'<button class="quiet" type="button" data-key="next">Next</button>':""}</div>`;
    const shots=(details?.image_urls||[]).filter(safeHttps);
    petBody.querySelector(".thumbs").innerHTML=shots.length>1?shots.map((url,index)=>`<button type="button" data-shot="${escapeHtml(url)}" aria-current="${index===0}" aria-label="Photo ${index+1} of ${shots.length}"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${escapeHtml(url)}" alt=""></button>`).join(""):"";
    petBody.querySelectorAll(".thumbs img").forEach(image=>image.addEventListener("error",()=>image.parentElement.remove(),{once:true}));
    syncFavoriteButtons(petBody);
    if(focusKey)petBody.querySelector(`[data-key="${focusKey}"]`)?.focus({preventScroll:true});
  };
  const showShot=(dog,url)=>{const frame=petBody.querySelector(".shot");frame.innerHTML=photo(dog,url);installImageFallbacks(frame)};
  const showPet=dog=>{
    openPet=dog;document.title=`${dog.name} · Just Rescues`;
    if(!petBody.querySelector(".pet-info"))petBody.innerHTML='<div class="shots"><div class="shot"></div><div class="thumbs"></div></div><div class="pet-info"></div>';
    showShot(dog,dog.image_url);drawPet(dog,null);
    if(!petWindow.open)petWindow.showModal();
    petWindow.scrollTop=0;
    loadPet(dog.id).then(details=>details||false,()=>false).then(details=>{if(openPet!==dog)return;if(details&&!safeHttps(dog.image_url)&&details.image_url)showShot(dog,details.image_url);drawPet(dog,details)});
  };
  // An open window is a history entry with the pet's own address, so Back closes it and a copied link opens the pet's page.
  const petState=dog=>[{pet:dog.id},"",sitePath(dog.page_path)];
  const findPet=async id=>dogs?.find(dog=>dog.id===id)||loadPet(id).catch(()=>null);
  // The skip link leaves its #fragment in the address, and going back to one makes the browser jump there.
  const openPetWindow=(dog,from)=>{opener=from;writeAddress();history.pushState(...petState(dog));showPet(dog)};
  const closePetWindow=()=>new Promise(resolve=>{addEventListener("popstate",resolve,{once:true});petWindow.close()});
  petWindow.addEventListener("close",()=>{
    const last=openPet;openPet=null;document.title=pageTitle;
    const from=opener?.isConnected?opener:breedWord;
    (from.dataset.pet===last?.id?from:tiles().find(item=>item.dataset.tile===last?.id)?.querySelector("a")||from).focus({preventScroll:true});
    if(history.state?.pet)history.back();
  });
  addEventListener("popstate",async event=>{const id=event.state?.pet;if(!id){if(petWindow.open)petWindow.close();return}const dog=await findPet(id);dog?showPet(dog):location.reload()});
  document.addEventListener("click",async event=>{
    const link=event.target.closest("a[data-pet]");if(!link||!plainClick(event))return;
    event.preventDefault();const dog=await findPet(link.dataset.pet);
    if(!dog){location.href=link.href;return}
    if(breedPanel.contains(link)){toggleBreeds(false);openPetWindow(dog,breedWord)}else openPetWindow(dog,link);
  });
  petWindow.addEventListener("click",async event=>{
    if(event.target===petWindow||event.target.closest(".close-pet")){petWindow.close();return}
    const shot=event.target.closest("[data-shot]");
    if(shot){showShot(openPet,shot.dataset.shot);petBody.querySelectorAll("[data-shot]").forEach(button=>button.setAttribute("aria-current",String(button===shot)));return}
    if(event.target.closest('[data-key="next"]')){const next=matches[(matches.findIndex(dog=>dog.id===openPet.id)+1)%matches.length];history.replaceState(...petState(next));showPet(next);return}
    const breed=event.target.closest("[data-show-breed]");
    if(breed){await closePetWindow();choose({...NOTHING_CHOSEN,breed:breed.dataset.showBreed});breedWord.focus({preventScroll:true});scrollToSearch()}
  });

  const listed=document.querySelector("#side-by-side");const wholeList=document.querySelector("#whole-list");
  let listDraw=0;
  const drawList=async()=>{
    const draw=++listDraw;const ids=[...readFavorites()];
    wholeList.textContent=ids.length?`See your whole list (${ids.length})`:"See your whole list";
    const pets=(await Promise.all(ids.slice(-3).map(id=>loadPet(id).catch(()=>dogs?.find(dog=>dog.id===id))))).filter(Boolean);
    if(draw!==listDraw)return;
    listed.innerHTML=pets.map(dog=>`<article><div class="photo-wrap">${photo(dog)}${favoriteButton(dog)}</div><h3>${escapeHtml(dog.name)}</h3><dl>${petFacts(dog,[["Age",ageWord(dog)?label(ageWord(dog)):"Not listed"],["Size",known(dog.size_group)?label(dog.size_group):"Not listed"],["Breed",escapeHtml(breedName(dog)||"Not listed")],["Rescue",escapeHtml(dog.rescue_name)],["Fee",escapeHtml(dog.fee?.amount)],["Listed since",since(dog.first_seen_at)]])}</dl><a class="button secondary" href="${escapeHtml(sitePath(dog.page_path))}" data-pet="${escapeHtml(dog.id)}">See ${escapeHtml(dog.name)}</a></article>`).join("")+'<div class="room">Room for one more</div>'.repeat(3-pets.length);
    installImageFallbacks(listed);syncFavoriteButtons(listed);
  };
  const drawWaiting=()=>{
    const longest=dogs.filter(dog=>dog.first_seen_at&&safeHttps(dog.image_url)).sort((left,right)=>left.first_seen_at.localeCompare(right.first_seen_at)).slice(0,9);
    if(!longest.length)return;
    document.querySelector("#waiting-title").textContent=`Still waiting since ${dayParts(longest.at(-1).first_seen_at,{month:"long"})}`;
    const reel=document.querySelector("#waiting-pets");
    reel.innerHTML=longest.map(dog=>`<li><a href="${escapeHtml(sitePath(dog.page_path))}" data-pet="${escapeHtml(dog.id)}">${photo(dog)}<b>${escapeHtml(dog.name)}</b><small>${escapeHtml([...[ageWord(dog),known(dog.size_group),known(dog.sex)].filter(Boolean).map(label),dog.rescue_name].join(", "))}<br>Since ${since(dog.first_seen_at)}</small></a></li>`).join("");
    installImageFallbacks(reel);document.querySelector("#waiting").hidden=false;
  };

  const savePlace=()=>{const focused=openPet?tiles().find(item=>item.dataset.tile===openPet.id):document.activeElement?.closest("#dog-results .tile");const item=focused||tiles().find(item=>item.getBoundingClientRect().bottom>0);sessionStorage.setItem(searchStateKey,JSON.stringify({filters:chosen,shown,turnedBy,day,...(item?.dataset.tile&&{pet:item.dataset.tile,top:item.getBoundingClientRect().top,focused:Boolean(focused)})}))};
  const restorePlace=()=>{const item=place?.pet&&tiles().find(item=>item.dataset.tile===place.pet);if(!item)return false;scrollBy({top:item.getBoundingClientRect().top-place.top,behavior:"instant"});if(place.focused)item.querySelector("a").focus({preventScroll:true});return true};

  form.addEventListener("submit",event=>event.preventDefault());
  form.addEventListener("change",event=>{if(event.target.name)choose({[event.target.name]:event.target.value})});
  document.querySelector("#clear-filters").addEventListener("click",()=>{toggleBreeds(false);choose(NOTHING_CHOSEN)});
  others.addEventListener("click",()=>{turnedBy+=shown;shown=FIRST_PETS;swap(render)});
  more.addEventListener("click",()=>{const first=shown;shown+=MORE_PETS;render();if(more.hidden)tiles()[first]?.querySelector("a").focus({preventScroll:true})});
  backToFilters.addEventListener("click",()=>{breedWord.focus({preventScroll:true});scrollToSearch()});
  document.querySelector("#rescue-names").addEventListener("click",event=>{const link=event.target.closest("a[data-rescue]");if(!link||!dogs||!plainClick(event))return;event.preventDefault();choose({...NOTHING_CHOSEN,rescue:link.dataset.rescue});form.elements.rescue.focus({preventScroll:true});scrollToSearch()});
  document.addEventListener("favoriteschange",drawList);
  new IntersectionObserver(([entry])=>{backToFilters.hidden=entry.isIntersecting||entry.boundingClientRect.top>0}).observe(form);

  // Fetching the catalog index only after the page has loaded and painted keeps it off the first paint.
  if(document.readyState!=="complete")await new Promise(resolve=>addEventListener("load",resolve,{once:true}));
  await new Promise(resolve=>{setTimeout(resolve,3000);try{new PerformanceObserver((list,observer)=>{if(list.getEntriesByName("first-contentful-paint").length){observer.disconnect();resolve()}}).observe({type:"paint",buffered:true})}catch{resolve()}});
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve)));
  const index=await readManifest().then(manifest=>getJson(manifest.assets.index.path)).catch(()=>null);
  if(!index){count.textContent="Pets could not load";wall.hidden=true;emptyWall.hidden=false;emptyWall.textContent="The listings did not load. Check your connection, then refresh the page."}
  else{
    dogs=dailyOrder(index.dogs).map(withBreeds);
    if(chosen.breed&&!searched(chosen.breed).length){const rescue=[...form.elements.rescue.options].find(option=>option.value&&nameHas(option.text,chosen.breed));if(rescue)chosen={...chosen,breed:"",rescue:rescue.value}}
    writeAddress();render();
    if(!restorePlace()&&landAtResults){resultsSection.focus({preventScroll:true});resultsSection.scrollIntoView({block:"start"})}
    if(!breedPanel.hidden)drawBreeds();
    drawWaiting();
    window.addEventListener("pagehide",savePlace);
    document.addEventListener("visibilitychange",savePlace);
  }
  drawList();
}
else{
  // Refreshing an open pet window loads the pet's page, and Back from it may change only the address. Load what the address says.
  const loaded=location.pathname;addEventListener("popstate",()=>{if(location.pathname!==loaded)location.reload()});
  const petPhotos=document.querySelector(".detail .shots");
  petPhotos?.querySelectorAll("[data-shot] img").forEach(image=>{const drop=()=>image.parentElement?.remove();image.addEventListener("error",drop,{once:true});if(image.complete&&image.currentSrc&&!image.naturalWidth)drop()});
  petPhotos?.addEventListener("click",event=>{
    const shot=event.target.closest("[data-shot]");if(!shot||!plainClick(event))return;
    event.preventDefault();
    petPhotos.querySelector(".photo").outerHTML=photo({name:document.querySelector(".detail h1").textContent},shot.href);installImageFallbacks(petPhotos);
    petPhotos.querySelectorAll("[data-shot]").forEach(link=>link.setAttribute("aria-current",String(link===shot)));
  });
}
const favoritesApp=document.querySelector("[data-static-favorites-app]");
if(favoritesApp){
  const results=favoritesApp.querySelector("[data-favorites-results]");const saved=[...readFavorites()];
  const notice=text=>{results.innerHTML=`<div class="notice">${text} <a href="/">Find pets to save.</a></div>`};
  if(!saved.length)notice("You haven’t saved any pets yet.");
  else await Promise.all(saved.map(loadPet)).then(pets=>{const dogs=pets.filter(Boolean);if(!dogs.length)return notice("Your saved pets are no longer in this catalog.");results.innerHTML=dogs.map(card).join("");installImageFallbacks(results);syncFavoriteButtons(results)},()=>notice("Your list did not load. Refresh the page to try again."));
}
