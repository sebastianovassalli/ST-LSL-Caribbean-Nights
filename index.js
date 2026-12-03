// Caribbean Nights 1.2.3 — archive loader, browser installer and HUD.
const KEY='caribbean_nights_v1', WORLD='CaribbeanNights_SantaPalmera', TITLE='Leisure Suit Larry — Caribbean Nights';
const ZIP='Caribbean_Nights_Extension_v1.1.0.zip', SHA='fe52a7f14ea5f66bc5e1769c99cdb4d4f58fee13edd576bacce8084ea8333fb9';
const PREFIX='Caribbean_Nights_Extension/';
const C=()=>globalThis.SillyTavern?.getContext?.();
const PEOPLE=[['Sofía Marín','sofia'],['Maya Delcourt','maya'],['Kiara Baptiste','kiara'],['Vanessa Sterling','vanessa'],['Elena Cruz','elena'],['Rico Mendez','rico']];
const LOC=['Bahía Azul Resort','Coral Bay','Coco Loco Beach Club','La Perla Marina','San Esteban','Playa Canela','Isla Chiquita','Monte Verde','Casino Mar del Sol'];
const decoder=new TextDecoder();
let entries, images={}, panel, content, status, tab='État', collapsed=false, busy=false;
const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const B=(text,fn)=>{const b=E('button',text,'cn12-button');b.type='button';b.onclick=fn;return b};
const game=c=>!c?.groupId && !!c?.characters?.[c.characterId] && (c.characters[c.characterId].data?.extensions?.caribbean_nights || c.characters[c.characterId].name===TITLE);
const get=(name)=>{const b=entries?.get(PREFIX+name);if(!b)throw Error('Ressource absente : '+name);return b};
const txt=n=>decoder.decode(get(n));
const img=(n,alt)=>{const i=E('img');i.src=images[n]||'';i.alt=alt;i.loading='lazy';return i};
function report(s){if(status)status.textContent=s}
async function unpack(buffer){
 if(buffer.byteLength>10000000)throw Error('Archive trop volumineuse.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==SHA)throw Error('Archive non reconnue. Utiliser le ZIP original v1.1.0, sans le recomprimer.');
 const d=new DataView(buffer), out=new Map();let p=0;
 while(p+30<=d.byteLength&&d.getUint32(p,true)===0x04034b50){
  const flags=d.getUint16(p+6,true),method=d.getUint16(p+8,true),size=d.getUint32(p+18,true),raw=d.getUint32(p+22,true),nl=d.getUint16(p+26,true),xl=d.getUint16(p+28,true);
  const start=p+30+nl+xl,end=start+size;
  if(flags&9||end>d.byteLength||raw>10000000)throw Error('ZIP incompatible.');
  const name=decoder.decode(new Uint8Array(buffer,p+30,nl)), data=new Uint8Array(buffer,start,size);
  let bytes=data;
  if(method===8){bytes=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}
  else if(method!==0)throw Error('Compression non supportée.');
  if(bytes.length!==raw)throw Error('Ressource ZIP incomplète.');
  out.set(name,bytes);p=end;
 }
 if(!out.has(PREFIX+'game/card.json')||!out.has(PREFIX+'game/CaribbeanNights_MJ.png'))throw Error('Pack incomplet.');
 entries=out;
 for(const u of Object.values(images))URL.revokeObjectURL(u);images={};
 for(const [k,v] of out)if(k.startsWith(PREFIX+'extension/assets/')&&k.endsWith('.webp'))images[k.split('/').pop().slice(0,-5)]=URL.createObjectURL(new Blob([v],{type:'image/webp'}));
}
function db(){return new Promise((ok,no)=>{const q=indexedDB.open('caribbean-nights-pack',1);q.onupgradeneeded=()=>q.result.createObjectStore('files');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function cache(value){const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('files',value?'readwrite':'readonly'),s=t.objectStore('files'),q=value?s.put(value,ZIP):s.get(ZIP);t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)})}finally{d.close()}}
async function load(){
 try{const b=await cache();if(b){await unpack(b);return true}}catch(e){console.warn('[CN] cache',e)}
 try{const r=await fetch(new URL('./'+ZIP,import.meta.url),{cache:'no-cache'});if(r.ok){await unpack(await r.arrayBuffer());return true}}catch(e){console.warn('[CN] archive',e)}
 return false;
}
async function post(path,payload,multipart=false){
 const r=await fetch(path,{method:'POST',headers:C().getRequestHeaders(multipart?{omitContentType:true}:{}),body:multipart?payload:JSON.stringify(payload)});
 if(!r.ok)throw Error(path+' : HTTP '+r.status);return r.json();
}
function dataUrl(bytes){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(new Blob([bytes],{type:'image/png'}))})}
function personaIds(){return Object.entries(C()?.powerUserSettings?.personas||{}).filter(([,n])=>n==='Larry Laffer').map(([id])=>id)}
async function confirmPersonaSave(){
 const c=C(),expected=personaIds().map(id=>[id,c.powerUserSettings.persona_descriptions?.[id]?.description||'']);
 if(!expected.length)throw Error('Persona Larry absente.');
 // /persona-create resolves before SillyTavern's debounced settings save.
 // Read back the saved profile before allowing an immediate page reload.
 c.saveSettingsDebounced();
 const deadline=Date.now()+10000;
 do{
  const result=await post('/api/settings/get',{}),saved=JSON.parse(result.settings).power_user;
  if(expected.every(([id,description])=>saved?.personas?.[id]==='Larry Laffer'&&saved?.persona_descriptions?.[id]?.description===description))return;
  await new Promise(resolve=>setTimeout(resolve,250));
 }while(Date.now()<deadline);
 throw Error('Sauvegarde de Larry non confirmée. Garder cette page ouverte, vérifier la connexion puis relancer.');
}
async function install(){
 if(busy)return;
 if(!entries){report('Sélectionne d’abord le ZIP original avec le bouton Choisir le ZIP.');return;}
 if(!confirm('Installer la carte, le lorebook et la persona Larry ? Les ressources existantes ne seront pas remplacées.'))return;
 busy=true;
 try{
  const c=C();if(!c?.getRequestHeaders||!c.getCharacters||!c.executeSlashCommandsWithOptions||!c.powerUserSettings||!c.getWorldInfoNames||!c.saveSettingsDebounced)throw Error('API SillyTavern incompatible.');
  report('Installation du lorebook…');
  await c.updateWorldInfoList?.();
  if(!c.getWorldInfoNames().includes(WORLD)){
   const data=JSON.parse(txt('game/CaribbeanNights_SantaPalmera.json'));
   await post('/api/worldinfo/edit',{name:WORLD,data});await c.updateWorldInfoList?.();
   if(!c.getWorldInfoNames().includes(WORLD))throw Error('Lorebook non confirmé.');
  }
  report('Installation de la carte…');
  await c.getCharacters();
  if(!C().characters.some(x=>x.name===TITLE||x.data?.extensions?.caribbean_nights)){
   const f=new FormData();f.append('avatar',new File([get('game/CaribbeanNights_MJ.png')],'CaribbeanNights_MJ.png',{type:'image/png'}));f.append('file_type','png');f.append('user_name',C().name1);
   const res=await post('/api/characters/import',f,true);if(res.error||!res.file_name)throw Error('Import carte non confirmé.');
   await c.getCharacters();
  }
  if(!C().characters.some(x=>x.name===TITLE||x.data?.extensions?.caribbean_nights))throw Error('Carte non visible.');
  report('Installation de la persona…');
  if(!personaIds().length){
   const desc=txt('game/persona.txt').trim().replace(/\s+/g,' '),avatar=await dataUrl(get('game/CaribbeanNights_Larry.png'));
   const createPersona=c.SlashCommandParser?.commands?.['persona-create']?.callback;
   if(typeof createPersona!=='function')throw Error('Commande native /persona-create indisponible.');
   // Keep the full-size image out of the slash parser; use the same native handler.
   await createPersona({name:'Larry Laffer',title:'Caribbean Nights',description:desc,avatar,avatarPromptResize:'false',select:'false'});
   if(!personaIds().length)throw Error('Création persona non confirmée. Vérifier la commande /persona-create.');
  }
  report('Vérification de la sauvegarde de Larry…');
  await confirmPersonaSave();
  report('Ressources présentes. Ouvre la carte Caribbean Nights puis utilise « Jouer Larry ».');
  render();
 }catch(e){report('Installation interrompue : '+e.message+' — relancer pour reprendre, sans écrasement.');console.error('[CN]',e)}finally{busy=false}
}
async function chooseLarry(){
 if(!game(C()))return;
 const ids=personaIds();if(ids.length!==1){alert('Sélectionne manuellement la persona Larry Laffer dans Persona Management.');return}
 if(!confirm('Activer Larry pour cette partie et le lier à cette carte ?'))return;
 try{await C().executeSlashCommandsWithOptions('/persona '+JSON.stringify(ids[0]));if(C().name1!=='Larry Laffer')throw Error('Persona non sélectionnée.');await C().executeSlashCommandsWithOptions('/persona-lock type=character true');report('Larry sélectionné ; vérifier le verrouillage dans Persona Management.')}catch(e){alert(e.message)}
}
function draft(t){const x=document.querySelector('#send_textarea');if(!x)return;if(x.value.trim()&&!confirm('Remplacer le brouillon ?'))return;x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}));x.focus()}
function parse(text){
 for(const l of String(text||'').split(/\r?\n/).reverse()){
 const m=l.trim().replace(/^\*\*|\*\*$/g,'').match(/^État\s*[—–:-]\s*J(\d+)\s*,\s*(\d{1,2}:\d{2})\s*\|\s*([^|]+)\|\s*([\d.,\s]+)\s*\$\s*\|\s*Chambre\s*:\s*([^|]+)\|\s*Inventaire\s*:\s*([^|]+)\|\s*Quêtes\s*:\s*([^|]+)\|\s*Relations\s*:\s*(.+)$/iu);
 if(!m)continue;const cash=Number(m[4].trim().replace(/\s/g,'').replace(',','.')), [h,min]=m[2].split(':').map(Number);
 if(!Number.isFinite(cash)||cash<0||h>23||min>59||Number(m[1])<1)continue;
 return m[0];
 }return null
}
function snapshot(c){for(let i=c.chat.length-1;i>=0;i--){const m=c.chat[i];if(m.is_user||m.is_system)continue;const line=parse(m.mes);if(line)return {line,source:JSON.stringify([i,m.swipe_id??0,m.mes])}}return null}
function render(){
 const c=C();if(!panel||!c)return;panel.hidden=!game(c)||!c.chatId;if(panel.hidden){c.setExtensionPrompt?.(KEY,'',1,0,false,0);return}
 content.hidden=collapsed;content.replaceChildren();
 const nav=E('div',undefined,'cn12-row');for(const t of ['État','Carte','Portraits'])nav.append(B(t,()=>{tab=t;render()}));content.append(nav);
 const snap=snapshot(c),saved=c.chatMetadata?.[KEY],line=snap&&saved?.source===snap.source? saved.override:snap?.line;
 if(line)c.setExtensionPrompt?.(KEY,'Dernier état valide à respecter : '+line+'\nTermine les réponses narratives par le bloc État complet au même format. Ne décide jamais à la place de Larry.',1,0,false,0,()=>!!game(C()));
 else c.setExtensionPrompt?.(KEY,'',1,0,false,0);
 if(collapsed)return;
 if(tab==='État'){
 content.append(E('p',line||'Aucun état complet dans les messages.'));
 if(snap)content.append(B('Corriger état',async()=>{const v=prompt('Bloc État complet :',line);if(v===null)return;const corrected=parse(v);if(!corrected){alert('Format invalide.');return}const now=C();if(!game(now)||now.chatId!==c.chatId||snapshot(now)?.source!==snap.source)return;now.chatMetadata[KEY]={source:snap.source,override:corrected};try{await now.saveMetadata();render()}catch(e){alert('Sauvegarde échouée.')}}));
 const row=E('div',undefined,'cn12-row');for(const t of ['Inventaire','Quêtes','Relations','Récapitulatif'])row.append(B(t,()=>draft('['+t+']')));content.append(row,B('Jouer Larry',chooseLarry));
 }else if(tab==='Carte'){
 if(images.map)content.append(img('map','Carte de Santa Palmera'));
 const row=E('div',undefined,'cn12-row');for(const t of LOC)row.append(B(t,()=>draft('Je me renseigne sur le trajet vers '+t+'.')));content.append(row)
 }else{
 const row=E('div',undefined,'cn12-gallery');for(const [n,k] of PEOPLE){const f=E('figure');if(images[k])f.append(img(k,n));f.append(E('figcaption',n));row.append(f)}content.append(row)
 }
 const latest=[...c.chat].reverse().find(x=>!x.is_user&&!x.is_system);const norm=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();const strip=E('div',undefined,'cn12-current');for(const [n,k] of PEOPLE)if(images[k]&&norm(latest?.mes?.split('État —')[0]).includes(norm(n.split(' ')[0])))strip.append(img(k,n));content.append(strip);
}
async function init(){
 if(document.getElementById('cn12-settings'))return;
 const c=C();if(!c)return;
 const settings=E('section');settings.id='cn12-settings';settings.append(E('h4','Caribbean Nights — 1.2.3'));
 status=E('p','Recherche du pack graphique…');const input=E('input');input.type='file';input.accept='.zip,application/zip';input.onchange=async()=>{try{const file=input.files[0];if(!file)return;report('Vérification de '+file.name+'…');const b=await file.arrayBuffer();await unpack(b);try{await cache(b)}catch(e){console.warn('[CN] cache',e)}report('Pack chargé. Appuie sur Installer le RPG.');render()}catch(e){report(e.message)}};
 input.hidden=true;
 const pick=B('Choisir le ZIP',()=>{input.value='';input.click()});
 const actions=E('div',undefined,'cn12-row');actions.append(pick,B('Installer le RPG',install));
 settings.append(status,E('p','Charge le ZIP v1.1.0 original si le pack n’est pas encore présent.'),input,actions);
 const holder=document.querySelector('#extensions_settings2')||document.querySelector('#extensions_settings');if(holder)holder.append(settings);else document.body.append(settings);
 panel=E('section');panel.id='cn12-panel';panel.hidden=true;
 const head=E('div',undefined,'cn12-head');head.append(E('strong','CARIBBEAN NIGHTS'),B('− / +',()=>{collapsed=!collapsed;render()}));content=E('div',undefined,'cn12-content');panel.append(head,content);document.body.append(panel);
 for(const key of ['CHAT_CHANGED','MESSAGE_RECEIVED','MESSAGE_EDITED','MESSAGE_DELETED','MESSAGE_SWIPED','GENERATION_ENDED','CHARACTER_MESSAGE_RENDERED']){const event=c.eventTypes?.[key];if(event)c.eventSource.on(event,render)}
 if(await load())report('Pack chargé. Appuie sur Installer le RPG.');else report('Sélectionne le ZIP v1.1.0 original dans Fichiers.');
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
