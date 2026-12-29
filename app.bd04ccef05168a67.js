const escapeHtml=value=>String(value??"").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[char]));
const label=value=>String(value||"unknown").replaceAll("_"," ").replace(/\b\w/g,char=>char.toUpperCase());
const dateLabel=value=>{const date=new Date(value);return Number.isNaN(date.valueOf())?String(value||""):date.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})};
const relativeUpdate=value=>{const date=new Date(value);if(Number.isNaN(date.valueOf()))return "Updated date unavailable";const today=new Date();today.setHours(0,0,0,0);const observed=new Date(date);observed.setHours(0,0,0,0);const days=Math.max(0,Math.round((today-observed)/86400000));return days===0?"Updated today":days===1?"Updated yesterday":`Updated ${days} days ago`};
const safeHttps=value=>{try{const url=new URL(value);return url.protocol==="https:"?url.href:""}catch{return ""}};
const favoriteStorageKey="just-rescues:favorites:v1";
const readFavorites=()=>{try{const value=JSON.parse(localStorage.getItem(favoriteStorageKey)||"[]");return new Set(Array.isArray(value)?value.filter(item=>typeof item==="string"):[])}catch{return new Set()}};
const writeFavorites=favorites=>localStorage.setItem(favoriteStorageKey,JSON.stringify([...favorites]));
const favoriteButton=(id,name)=>`<button class="favorite-button" type="button" data-favorite-id="${escapeHtml(id)}" data-favorite-name="${escapeHtml(name)}" aria-pressed="false" aria-label="Add ${escapeHtml(name)} to favorites"><span aria-hidden="true">♡</span></button>`;
const syncFavoriteButton=(button,favorites=readFavorites())=>{const saved=favorites.has(button.dataset.favoriteId);const name=button.dataset.favoriteName||"this pet";button.setAttribute("aria-pressed",String(saved));button.setAttribute("aria-label",`${saved?"Remove":"Add"} ${name} ${saved?"from":"to"} favorites`);button.innerHTML=`<span aria-hidden="true">${saved?"♥":"♡"}</span>`};
const syncFavoriteButtons=root=>{const favorites=readFavorites();root.querySelectorAll("[data-favorite-id]").forEach(button=>syncFavoriteButton(button,favorites))};
const photo=dog=>{const source=safeHttps(dog.image_url);return source?`<div class="photo"><img data-rescue-image loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${escapeHtml(source)}" alt="${escapeHtml(dog.name)}"><span data-photo-fallback class="hidden" hidden>No photo available</span></div>`:`<div class="photo"><span>No photo available</span></div>`};
const outboundAttributes=(rescue,dog,surface,kind)=>`data-outbound-referral data-outbound-rescue="${escapeHtml(rescue)}"${dog?` data-outbound-dog="${escapeHtml(dog)}"`:""} data-outbound-surface="${escapeHtml(surface)}" data-outbound-kind="${escapeHtml(kind)}"`;
const rescueLink=dog=>{const url=safeHttps(dog.rescue_website_url);const name=escapeHtml(dog.rescue_name);return url?`<a ${outboundAttributes(dog.source_key,dog.id,"catalog_card","rescue_website")} href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="Visit ${name}">${name}</a>`:name};
const sitePath=path=>`/${String(path||"").replace(/^\/+/,"").replace(/(^|\/)index\.html$/,"$1")}`;
const petNoun=(species,count)=>`${species==="cat"?"cat":species==="dog"?"dog":"pet"}${count===1?"":"s"}`;
const traits=dog=>[dog.species==="cat"&&dog.age_group==="puppy"?"kitten":dog.age_group,dog.size_group,dog.sex].filter(value=>value&&value!=="unknown").map(value=>`<span class="pill">${escapeHtml(label(value))}</span>`).join("");
const breedAndPlace=dog=>{const text=[dog.breed_display||dog.breed_primary,dog.source_location_label].filter(Boolean).map(escapeHtml).join(" · ");return text?`<div class="muted">${text}</div>`:""};
const card=dog=>`<article class="card"><div class="photo-wrap"><a class="photo-link" href="${escapeHtml(sitePath(dog.page_path))}">${photo(dog)}</a>${favoriteButton(dog.id,dog.name)}</div><div class="card-body"><div class="eyebrow">${rescueLink(dog)}</div><h3><a href="${escapeHtml(sitePath(dog.page_path))}">${escapeHtml(dog.name)}</a></h3>${breedAndPlace(dog)}<div class="traits">${traits(dog)}</div><div class="card-updated">${escapeHtml(relativeUpdate(dog.last_observed_at))}</div></div></article>`;
const revealNoPhoto=image=>{const photo=image.closest(".photo");image.remove();const fallback=photo?.querySelector("[data-photo-fallback]");if(fallback){fallback.classList.remove("hidden");fallback.hidden=false}};
const installImageFallbacks=root=>root.querySelectorAll("img[data-rescue-image]").forEach(image=>{image.addEventListener("error",()=>revealNoPhoto(image),{once:true});if(image.complete&&!image.naturalWidth)revealNoPhoto(image)});
installImageFallbacks(document);
const scrollMotion=()=>matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";
const navToggle=document.querySelector("[data-nav-toggle]");
const navMenu=document.querySelector("#main-navigation");
const closeNavMenu=()=>{if(!navToggle||!navMenu)return;navMenu.classList.remove("is-open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Open navigation menu")};
if(navToggle&&navMenu){navToggle.addEventListener("click",()=>{const open=!navMenu.classList.contains("is-open");navMenu.classList.toggle("is-open",open);navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",`${open?"Close":"Open"} navigation menu`)});document.addEventListener("click",event=>{if(!navMenu.contains(event.target)&&!navToggle.contains(event.target))closeNavMenu()});document.addEventListener("keydown",event=>{if(event.key==="Escape"){closeNavMenu();navToggle.focus()}})}
syncFavoriteButtons(document);
// The script adds the heart, so a page's HTML stays the same for search engines.
const savedHeart=document.createElement("a");savedHeart.className="saved-heart";savedHeart.href="/favorites/";navToggle?.before(savedHeart);
const favoritesLink=navMenu?.querySelector('a[href="/favorites/"]');
const syncSavedCount=()=>{const saved=readFavorites().size;savedHeart.innerHTML=`<span aria-hidden="true">${saved?"♥":"♡"}</span>${saved||""}`;savedHeart.setAttribute("aria-label",`Favorites, ${saved||"none"} saved`);savedHeart.classList.toggle("has-saved",saved>0);if(favoritesLink)favoritesLink.textContent=saved?`Favorites (${saved})`:"Favorites"};
syncSavedCount();
document.addEventListener("favoriteschange",syncSavedCount);
window.addEventListener("pageshow",event=>{if(event.persisted){syncFavoriteButtons(document);syncSavedCount()}});
const siteHeader=document.querySelector("header");
if(siteHeader)new IntersectionObserver(([entry])=>savedHeart.classList.toggle("is-floating",!entry.isIntersecting)).observe(siteHeader);
document.addEventListener("click",event=>{const button=event.target.closest("[data-favorite-id]");if(!button)return;event.preventDefault();const favorites=readFavorites();const id=button.dataset.favoriteId;favorites.has(id)?favorites.delete(id):favorites.add(id);writeFavorites(favorites);syncFavoriteButtons(document);document.dispatchEvent(new Event("favoriteschange"))});
document.addEventListener("click",event=>{const button=event.target.closest("[data-breed-scroll]");if(!button)return;const rail=button.parentElement?.querySelector("[data-breed-choices]");if(!rail)return;rail.scrollBy({left:(button.dataset.breedScroll==="next"?1:-1)*Math.max(rail.clientWidth*.8,180),behavior:scrollMotion()})});

const reportOutboundReferral=anchor=>{const destination=new URL(anchor.href);const event={rescue:anchor.dataset.outboundRescue||"",dog:anchor.dataset.outboundDog||"",surface:anchor.dataset.outboundSurface||"",kind:anchor.dataset.outboundKind||"",destination_host:destination.host};const body=JSON.stringify(event);try{if(navigator.sendBeacon?.("/api/outbound-click",new Blob([body],{type:"application/json"})))return;fetch("/api/outbound-click",{method:"POST",body,headers:{"content-type":"application/json"},keepalive:true}).catch(()=>{})}catch{}};
document.addEventListener("click",event=>{if(event.defaultPrevented)return;const anchor=event.target.closest("a[data-outbound-referral]");if(anchor)reportOutboundReferral(anchor)});

const app=document.querySelector("[data-catalog-app]");
if(app){
  const form=document.querySelector("#dog-search");
  const results=document.querySelector("#dog-results");
  const count=document.querySelector("#result-count");
  const more=document.querySelector("#show-more");
  const searchSection=form.closest(".home-search-section");
  const resultsSection=document.querySelector("#catalog-results");
  const backToFilters=document.querySelector("#back-to-filters");
  const queryInput=form.elements.query;
  const suggestionMenu=document.querySelector("#dog-search-suggestions");
  const clearFilters=document.querySelector("#clear-filters");
  const activeFilters=document.querySelector("#active-filters");
  const moreFiltersToggle=document.querySelector("#more-filters-toggle");
  const moreFilters=document.querySelector("#more-filters");
  const rail=document.querySelector("[data-breed-choices]");
  const chips=rail?[...rail.querySelectorAll(".breed-choice")]:[];
  const searchStateKey="just-rescues:catalog-search:v1";
  const searchParams=new URLSearchParams(location.search);
  const landAtResults=location.hash==="#catalog-results";
  const savedSearch=()=>{try{const value=JSON.parse(sessionStorage.getItem(searchStateKey)||"null");return value&&typeof value==="object"&&value.filters&&typeof value.filters==="object"?value:null}catch{return null}};
  const saved=savedSearch();
  const initialSearch=searchParams.size?{filters:Object.fromEntries(searchParams.entries())}:saved;
  const day=new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"});
  // Rescues take turns, one pet each. Every New York day draws a new order, so no pet always leads.
  const dailyOrder=pets=>{const draw=id=>[...`${day} ${id}`].reduce((hash,character)=>Math.imul(hash^character.charCodeAt(0),16777619)>>>0,2166136261);const turns={};return pets.map(pet=>({pet,drawn:draw(pet.id)})).sort((left,right)=>left.drawn-right.drawn).map(({pet})=>({pet,turn:turns[pet.source_key]=(turns[pet.source_key]||0)+1,rescue:draw(pet.source_key)})).sort((left,right)=>left.turn-right.turn||left.rescue-right.rescue).map(({pet})=>pet)};
  let dogs=[];let shown=24;let mixedSize="";
  let activeSuggestion=-1;
  const readFilters=()=>({...Object.fromEntries(new FormData(form).entries()),mixed:mixedSize});
  const normalized=value=>String(value||"").trim().toLowerCase();
  const applyFilters=filters=>{form.reset();queryInput.value=String(filters.query??filters.breed??"");for(const name of ["species","age","size","sex"])form.elements[name].value=String(filters[name]??"");mixedSize=["small","medium","large"].includes(filters.mixed)?filters.mixed:""};
  const filterKey=filters=>["query","species","age","size","sex","mixed"].map(name=>normalized(name==="query"?filters.query??filters.breed:filters[name])).join("|");
  // "Back to results", the browser's back button and a refresh keep the visitor's place. A new visit or a new day's order starts over.
  const returning=landAtResults||["back_forward","reload"].includes(performance.getEntriesByType("navigation")[0]?.type);
  const place=returning&&saved?.day===day&&filterKey(saved.filters)===filterKey(initialSearch.filters)?saved:null;
  if(Number.isInteger(place?.shown)&&place.shown>24)shown=place.shown;
  const cards=()=>[...results.querySelectorAll(".card")];
  const cardId=card=>card.querySelector("[data-favorite-id]").dataset.favoriteId;
  const savePlace=()=>{const focused=document.activeElement?.closest("#dog-results .card");const card=focused||cards().find(card=>card.getBoundingClientRect().bottom>0);sessionStorage.setItem(searchStateKey,JSON.stringify({filters:readFilters(),shown,day,...(card&&{pet:cardId(card),top:card.getBoundingClientRect().top,focused:Boolean(focused)})}))};
  const restorePlace=()=>{const card=place?.pet&&cards().find(card=>cardId(card)===place.pet);if(!card)return false;scrollBy({top:card.getBoundingClientRect().top-place.top,behavior:"instant"});if(place.focused){card.tabIndex=-1;card.focus({preventScroll:true})}return true};
  const chipFilters=chip=>{const {breed,...picked}=Object.fromEntries(new URL(chip.href).searchParams.entries());return breed?{query:breed,...picked}:picked};
  // The picture that stands for the current choices: Kittens over Cats when both fit.
  const activeChip=filters=>chips.filter(chip=>Object.entries(chipFilters(chip)).every(([name,value])=>normalized(filters[name])===normalized(value))).sort((left,right)=>Object.keys(chipFilters(right)).length-Object.keys(chipFilters(left)).length)[0];
  // A picture replaces the last picture and keeps every other choice. A second tap turns it off.
  const toggleChip=chip=>{const next=readFilters();const active=activeChip(next);if(active)for(const name of Object.keys(chipFilters(active)))next[name]="";if(chip!==active){const picked=chipFilters(chip);if(picked.query||picked.mixed)next.query=next.mixed="";if(picked.mixed)next.size="";Object.assign(next,picked)}applyFilters(next)};
  const showActiveFilters=filters=>{const optionText=name=>form.elements[name].selectedOptions[0].textContent;const chosen=[["query",filters.query.trim()],["mixed",filters.mixed&&`${label(filters.mixed)} mixed breed`],...["species","age","size","sex"].map(name=>[name,filters[name]&&optionText(name)])].filter(([,text])=>text);activeFilters.innerHTML=chosen.map(([name,text])=>`<button class="active-filter" type="button" data-remove-filter="${name}" aria-label="Remove filter: ${escapeHtml(text)}">${escapeHtml(text)} <span aria-hidden="true">×</span></button>`).join("")};
  const breedLabel=breed=>{const value=normalized(breed);const families=[["husky","Husky"],["retriever","Retriever"],["poodle","Poodle"],["shepherd","Shepherd"],["chihuahua","Chihuahua"],["terrier","Terrier"],["beagle","Beagle"],["boxer","Boxer"],["dachshund","Dachshund"],["corgi","Corgi"],["pit bull","Pit Bull"],["bulldog","Bulldog"]];return families.find(([term])=>value.includes(term))?.[1]||String(breed||"").trim()};
  const words=value=>` ${normalized(value).replace(/['’]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim()}`;
  const nameHas=(name,query)=>words(query)!==" "&&words(name).includes(words(query));
  const breedHas=(dog,query)=>normalized(dog.breed_primary).includes(query)||normalized(dog.breed_display).includes(query);
  // A rescue's name counts only when no breed or pet has the text, so "hound" finds hounds and not every pet at Pound Hounds.
  const searched=query=>{if(!query)return dogs;const direct=dogs.filter(dog=>breedHas(dog,query)||nameHas(dog.name,query));return direct.length?direct:dogs.filter(dog=>nameHas(dog.rescue_name,query))};
  const filtered=()=>{const f=readFilters();return searched(normalized(f.query)).filter(dog=>{const sourceBreed=normalized(dog.breed_primary);const isMixed=sourceBreed.includes("mix")||sourceBreed.includes("cross")||!sourceBreed;return (!f.species||dog.species===f.species)&&(!f.mixed||(isMixed&&dog.size_group===f.mixed))&&(!f.rescue||dog.source_key===f.rescue)&&(!f.age||dog.age_group===f.age)&&(!f.size||dog.size_group===f.size)&&(!f.sex||dog.sex===f.sex)})};
  const closeSuggestions=()=>{activeSuggestion=-1;suggestionMenu.hidden=true;queryInput.setAttribute("aria-expanded","false");suggestionMenu.innerHTML=""};
  const suggestions=()=>{const query=normalized(queryInput.value);if(!query)return[];const pick=(kind,limit,labelOf,matches)=>{const labels=new Map();for(const dog of dogs){const label=labelOf(dog);if(label&&matches(label)&&!labels.has(normalized(label)))labels.set(normalized(label),label)}const leads=label=>normalized(label).startsWith(query)?0:1;return [...labels.values()].sort((left,right)=>leads(left)-leads(right)||left.localeCompare(right)).slice(0,limit).map(label=>({label,kind}))};const named=label=>nameHas(label,query);return [...pick("",4,dog=>breedLabel(dog.breed_display||dog.breed_primary),label=>normalized(label).startsWith(query)),...pick("rescue",2,dog=>dog.rescue_name,named),...pick("pet",2,dog=>dog.name,named)]};
  const chooseSuggestion=({label})=>{queryInput.value=label;mixedSize="";shown=24;closeSuggestions();queryInput.blur();render();requestAnimationFrame(scrollToResults)};
  const showSuggestions=()=>{const query=normalized(queryInput.value);const items=suggestions();activeSuggestion=-1;if(!items.length){if(!query){closeSuggestions();return}suggestionMenu.innerHTML='<p class="typeahead-empty" role="status">No breed, rescue, or name matches.</p>';suggestionMenu.hidden=false;queryInput.setAttribute("aria-expanded","true");return}suggestionMenu.innerHTML=items.map(({label,kind},index)=>`<button type="button" class="typeahead-option" role="option" id="dog-search-option-${index}" data-suggestion="${index}" aria-selected="false">${escapeHtml(label)}${kind?` <span class="typeahead-kind">${kind}</span>`:""}</button>`).join("");suggestionMenu.hidden=false;queryInput.setAttribute("aria-expanded","true");suggestionMenu.querySelectorAll("[data-suggestion]").forEach(button=>button.addEventListener("click",()=>chooseSuggestion(items[Number(button.dataset.suggestion)])))};
  const setActiveSuggestion=index=>{const options=[...suggestionMenu.querySelectorAll("[data-suggestion]")];if(!options.length)return;activeSuggestion=(index+options.length)%options.length;options.forEach((option,optionIndex)=>{const active=optionIndex===activeSuggestion;option.classList.toggle("is-active",active);option.setAttribute("aria-selected",String(active))});const active=options[activeSuggestion];queryInput.setAttribute("aria-activedescendant",active.id);active.scrollIntoView({block:"nearest"})};
  const syncSizeFilter=()=>{const size=form.elements.size;const catsOnly=form.elements.species.value==="cat";if(catsOnly){size.value="";mixedSize=""}size.disabled=catsOnly;size.classList.toggle("hidden",catsOnly)};
  const visibleChips=()=>chips.filter(chip=>chip.offsetParent!==null);
  const setRovingChip=current=>chips.forEach(chip=>{chip.tabIndex=chip===current?0:-1});
  const syncRail=filters=>{if(!rail)return;rail.dataset.species=filters.species||"";const active=activeChip(filters);chips.forEach(chip=>chip===active?chip.setAttribute("aria-current","true"):chip.removeAttribute("aria-current"));const visible=visibleChips();setRovingChip(active||visible.find(chip=>chip.tabIndex===0)||visible[0])};
  const render=()=>{syncSizeFilter();const filters=readFilters();const matches=filtered();const visibleDogs=matches.slice(0,shown);results.innerHTML=visibleDogs.map(dog=>card(dog)).join("")||`<div class="notice">No ${petNoun(filters.species,0)} match these filters. Try broadening the search.</div>`;count.textContent=`${matches.length.toLocaleString("en-US")} ${petNoun(filters.species,matches.length)}`;more.textContent=`Show more ${petNoun(filters.species,0)}`;more.classList.toggle("hidden",shown>=matches.length);installImageFallbacks(results);syncFavoriteButtons(results);const hasFilters=Object.values(filters).some(value=>Boolean(value));clearFilters.classList.toggle("hidden",!hasFilters);const folded=["age","size","sex"].filter(name=>filters[name]).length;moreFiltersToggle.textContent=folded?`More filters (${folded})`:"More filters";syncRail(filters);showActiveFilters(filters);const params=new URLSearchParams(Object.entries(filters).filter(([,value])=>value));history.replaceState(null,"",params.size?`?${params}`:location.pathname)};
  const scrollToResults=()=>{resultsSection.focus({preventScroll:true});resultsSection.scrollIntoView({behavior:scrollMotion(),block:"start"})};
  const syncBackToFilters=()=>backToFilters.classList.toggle("hidden",searchSection.getBoundingClientRect().bottom>0);
  // The listings sit below the hero; fetching the 1.4 MB catalog index only after the hero has loaded and painted keeps it off the LCP path.
  if(document.readyState!=="complete")await new Promise(resolve=>addEventListener("load",resolve,{once:true}));
  await new Promise(resolve=>{setTimeout(resolve,3000);try{new PerformanceObserver((list,observer)=>{if(list.getEntriesByName("first-contentful-paint").length){observer.disconnect();resolve()}}).observe({type:"paint",buffered:true})}catch{resolve()}});
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve)));
  const index=await fetch("manifest.json",{cache:"no-store"}).then(response=>{if(!response.ok)throw new Error("Catalog manifest unavailable");return response.json()}).then(manifest=>fetch(manifest.assets.index.path)).then(response=>{if(!response.ok)throw new Error("Catalog index unavailable");return response.json()}).catch(()=>null);
  if(!index){count.textContent="Pets could not load";results.innerHTML='<div class="notice">The listings did not load. Check your connection, then refresh the page.</div>'}
  else{
    dogs=dailyOrder(index.dogs);
    if(initialSearch)applyFilters(initialSearch.filters);
    form.addEventListener("submit",event=>{event.preventDefault();shown=24;closeSuggestions();queryInput.blur();render();requestAnimationFrame(scrollToResults)});
    form.addEventListener("change",event=>{if(event.target.name==="size")mixedSize="";shown=24;render()});
    queryInput.addEventListener("input",()=>{mixedSize="";shown=24;render();showSuggestions()});
    queryInput.addEventListener("keydown",event=>{if(event.key==="ArrowDown"){if(!suggestionMenu.hidden){event.preventDefault();setActiveSuggestion(activeSuggestion+1)}}else if(event.key==="ArrowUp"){if(!suggestionMenu.hidden){event.preventDefault();setActiveSuggestion(activeSuggestion-1)}}else if(event.key==="Enter"&&activeSuggestion>=0&&!suggestionMenu.hidden){event.preventDefault();const item=suggestions()[activeSuggestion];if(item)chooseSuggestion(item)}else if(event.key==="Escape"){closeSuggestions()}});
    queryInput.addEventListener("focus",showSuggestions);
    queryInput.addEventListener("blur",()=>setTimeout(()=>{if(document.activeElement!==queryInput)closeSuggestions()},150));
    moreFiltersToggle.addEventListener("click",()=>{const open=moreFiltersToggle.getAttribute("aria-expanded")!=="true";moreFiltersToggle.setAttribute("aria-expanded",String(open));moreFilters.classList.toggle("is-open",open)});
    clearFilters.addEventListener("click",()=>{form.reset();mixedSize="";shown=24;closeSuggestions();render();resultsSection.focus({preventScroll:true})});
    activeFilters.addEventListener("click",event=>{const button=event.target.closest("[data-remove-filter]");if(!button)return;const position=[...activeFilters.children].indexOf(button);applyFilters({...readFilters(),[button.dataset.removeFilter]:""});shown=24;closeSuggestions();render();(activeFilters.children[position]||activeFilters.lastElementChild||resultsSection).focus({preventScroll:true})});
    rail?.addEventListener("click",event=>{const chip=event.target.closest(".breed-choice");if(!chip||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();toggleChip(chip);shown=24;closeSuggestions();render();requestAnimationFrame(()=>rail.closest(".popular-breeds").scrollIntoView({behavior:scrollMotion(),block:"start"}))});
    rail?.addEventListener("keydown",event=>{const visible=visibleChips();const position=visible.indexOf(document.activeElement);if(position<0)return;const target={ArrowRight:visible[position+1],ArrowLeft:visible[position-1],Home:visible[0],End:visible.at(-1)}[event.key];if(!target)return;event.preventDefault();setRovingChip(target);target.focus()});
    backToFilters.addEventListener("click",()=>{queryInput.focus({preventScroll:true});searchSection.scrollIntoView({behavior:scrollMotion(),block:"start"})});
    window.addEventListener("scroll",syncBackToFilters,{passive:true});
    more.addEventListener("click",()=>{shown+=24;render()});
    render();
    if(!restorePlace()&&landAtResults){resultsSection.focus({preventScroll:true});resultsSection.scrollIntoView({block:"start"})}
    syncBackToFilters();
    window.addEventListener("pagehide",savePlace);
    document.addEventListener("visibilitychange",savePlace);
  }
}
const favoritesApp=document.querySelector("[data-static-favorites-app]");
if(favoritesApp){const results=favoritesApp.querySelector("[data-favorites-results]");const favorites=[...readFavorites()];if(!favorites.length){results.innerHTML='<div class="notice">You haven’t saved any pets yet. <a href="/">Find pets to favorite.</a></div>'}else{const manifest=await fetch("../manifest.json",{cache:"no-store"}).then(response=>response.json());const detailIndex=await fetch(`../${manifest.assets.details.path}`).then(response=>response.json());const groups=[...new Set(favorites.map(id=>detailIndex.files[id.slice(0,2)]))].filter(Boolean);const saved=new Map((await Promise.all(groups.map(async path=>{const response=await fetch(`../${path}`);return response.ok?(await response.json()).dogs:[];}))).flat().map(dog=>[dog.id,dog]));const dogs=favorites.map(id=>saved.get(id)).filter(Boolean).map(dog=>({...dog,image_url:(dog.image_urls||[])[0]}));results.innerHTML=dogs.length?dogs.map(card).join(""):'<div class="notice">Your saved pets are no longer in this catalog. <a href="/">Find pets to favorite.</a></div>';installImageFallbacks(results);syncFavoriteButtons(results)}}
