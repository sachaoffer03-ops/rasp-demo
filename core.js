/* État partagé app / admin, règles métier, SMS, notifications, navigation */
const KEY='rasp-demo';
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===7&&s.day===dkey(new Date()))return s}catch(e){}return seed()})();
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},80)};
const V={view:'ios',mode:'home',st:[{n:'welcome',p:{}}],F:{},sheet:null,adm:'dash',dr:null,seg:{},dark:0};
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I=(n,s=22)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const img=n=>`img/${n}.jpg`;
const eur=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0});
const fd=(t,o={weekday:'long',day:'numeric',month:'long'})=>new Date(t).toLocaleDateString('fr-FR',o);
const fs=t=>fd(t,{day:'numeric',month:'short'}),fy=t=>fd(t,{day:'numeric',month:'long',year:'numeric'});
const hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),low=s=>s.charAt(0).toLowerCase()+s.slice(1);
const dd=t=>Math.round((new Date(t).setHours(0,0,0,0)-today0())/DAY);
const rel=t=>{const d=dd(t);return d===0?'Aujourd\'hui':d===1?'Demain':d===-1?'Hier':cap(fd(t,{weekday:'long',day:'numeric',month:'short'}))};
const slot=m=>`${hm(m.s)} à ${hm(m.e)}${dd(m.e)!==dd(m.s)?' le lendemain':''}`;
const dur=ms=>{const m=Math.max(0,Math.round(ms/MIN));return`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`};
const pl=(n,a,b)=>`${n} ${n>1?(b||a+'s'):a}`;
const ago=t=>{const m=Math.round((Date.now()-t)/MIN);return m<1?'à l\'instant':m<60?`il y a ${m} min`:m<1440?`il y a ${Math.floor(m/60)} h`:rel(t).toLowerCase()};

/* accès aux données */
const E=id=>S.edus.find(e=>e.id===id),T=id=>S.etabs.find(e=>e.id===id),Mi=id=>S.missions.find(m=>m.id===id),Fo=id=>S.forfaits.find(f=>f.id===id);
const nm=e=>e.fn+' '+e.ln,sh=e=>e.fn+' '+e.ln[0]+'.';
const role=()=>S.me?S.me.split(':')[0]==='st'?S.me.split(':')[1]:S.me.split(':')[0]:null;
const uid=()=>S.me&&S.me.split(':')[1];
const me=()=>{const r=role();return r==='edu'?E(uid()):r==='et'?T(uid()):r?STAFF[r]:null};
const ava=(e,s=44)=>e.av?`<img class="av" src="${img(e.av)}" alt="" style="width:${s}px;height:${s}px">`:`<span class="av ini" style="width:${s}px;height:${s}px;font-size:${s*.38}px">${esc(e.fn?e.fn[0]+e.ln[0]:e.n.split(' ').map(x=>x[0]).slice(0,2).join(''))}</span>`;
const late=m=>m.st==='ok'&&Date.now()>m.s+5*MIN;
const isToday=m=>dd(m.s)===0||(m.s<Date.now()&&m.e>Date.now()&&m.st==='on');
const byS=(a,b)=>a.s-b.s;
const tot=b=>b.l.reduce((a,x)=>a+x[1],0);
const docSt=e=>{const v=Object.values(e.docs),bad=v.filter(d=>d.s==='miss'||d.s==='exp').length,w=v.filter(d=>d.s==='wait').length;return bad?['r',pl(bad,'pièce')+' à fournir']:w?['o','À vérifier']:['g','Complet']};
const docLbl=d=>d.s==='miss'?['r','Manquant']:d.s==='exp'?['r','Expiré']:d.s==='wait'?['o','En vérification']:d.exp&&d.exp<Date.now()+30*DAY?['o','Expire le '+fs(d.exp)]:['g',d.exp?'Valable jusqu\'au '+fs(d.exp):'Validé'];
const MST={val:['o','À valider'],open:['b','En ligne'],prop:['b','Proposée'],ok:['g','Confirmée'],on:['g','En cours'],done:['','Terminée'],x:['r','Annulée']};
const tag=(c,t)=>`<em class="t ${c}">${t}</em>`;
const mst=m=>late(m)?tag('r',`Retard ${Math.round((Date.now()-m.s)/MIN)} min`):m.re&&m.st==='open'?tag('o','Remise en ligne'):tag(...MST[m.st]);
const busy=(ed,m)=>S.missions.some(x=>x.id!==m.id&&x.ed===ed&&['ok','on'].includes(x.st)&&x.s<m.e&&x.e>m.s);
const avail=(e,m)=>{const d=e.dis[dkey(m.s)]||'full';return!busy(e.id,m)&&d!=='off'&&!(m.f==='f2'&&d==='day')&&!(m.f!=='f2'&&d==='nig')};
const nbM=e=>(e.base||0)+S.missions.filter(m=>m.ed===e.id&&m.st==='done').length;
const kmOf=(e,t)=>4+((e.id.charCodeAt(1)*7+t.id.charCodeAt(1)*5+e.id.length*3)%12);

/* journal, notifications, SMS */
const log=(w,x,k='')=>{S.log.unshift({at:Date.now(),w,x,k});S.log.length>80&&S.log.pop()};
const cur=()=>S.me||'new';
function show(b){if(V.view==='admin'){V.pending=b;return}banner(b)}
function banner(b){const o=$('#ban');if(!o)return;o.innerHTML=`<button class="nb" data-a="${b.a}"><span class="nbi ${b.k}">${b.k==='sms'?I('message-circle',22):'<img src="img/icon.png" alt="">'}</span><span class="nbt"><b>${esc(b.t)}<small>maintenant</small></b><span>${esc(b.x)}</span></span></button>`;o.className='on';clearTimeout(o._t);o._t=setTimeout(()=>o.className='',b.code?6000:5200)}
function sms(to,x,o={}){S.sms.push({to,x,at:Date.now(),rd:0});if(to===cur())setTimeout(()=>{show({k:'sms',t:'RASP',x,a:o.code?'fillotp':'opensms',code:o.code});if(o.code&&top_().n==='otp'){V.hint=o.code;paint()}},o.d??900);save()}
function push(to,t,x,a='go:notifs'){S.notifs.unshift({to,t,x,a,at:Date.now(),rd:0});if(to===cur())setTimeout(()=>show({k:'app',t,x,a}),700);save()}

/* règles métier : chaque action met à jour l'app, l'établissement et l'admin */
const R={
 newMission(o){const F=Fo(o.f),m={id:'m'+Date.now(),et:o.et,s:o.s,e:o.s+F.h*HR,f:o.f,n:o.n,pe:F.e,pt:F.t,st:'val',c:[],note:o.note||'',urg:o.urg?1:0};S.missions.push(m);log(T(o.et).who||T(o.et).n,`Nouvelle annonce : ${low(F.n)} au ${T(o.et).n}`,'o');save();return m},
 publish(id,to){const m=Mi(id),F=Fo(m.f),t=T(m.et);m.to=to||null;m.st=to?'prop':'open';if(to){push('edu:'+to,'Nouvelle mission proposée',`${t.n}, ${low(rel(m.s))}, ${eur(m.pe)}`,'mis:'+id);sms('edu:'+to,`RASP : mission proposée, ${F.n} au ${t.n}, ${low(rel(m.s))} de ${slot(m)}. Répondez dans l'application.`,{d:2600})}else S.edus.filter(e=>avail(e,m)).forEach(e=>push('edu:'+e.id,m.urg?'Mission urgente':'Nouvelle mission en ligne',`${t.n}, ${low(rel(m.s))}, ${eur(m.pe)}`,'mis:'+id));push('et:'+m.et,'Annonce validée',`${F.n}, ${low(rel(m.s))}`,'ann:'+id);log('RASP',`${to?'Mission proposée à '+nm(E(to)):'Mission mise en ligne'} : ${t.n}`,'g');save()},
 assign(id,ed,by){const m=Mi(id),t=T(m.et),e=E(ed),F=Fo(m.f);m.st='ok';m.ed=ed;m.to=null;m.re=0;const w=`${low(rel(m.s))} de ${slot(m)}`;sms('edu:'+ed,`Mission confirmée : ${F.n} au ${t.n}, ${w}. Adresse : ${t.ad}, ${t.city}. RASP`);sms('et:'+m.et,`${nm(e)} interviendra ${w}. Son dossier est consultable dans l'application. RASP`);push('et:'+m.et,'Mission pourvue',`${nm(e)}, ${low(rel(m.s))}`,'ann:'+id);m.c.filter(x=>x!==ed).forEach(x=>push('edu:'+x,'Mission pourvue',`${t.n}, ${low(rel(m.s))} : un autre éducateur a été retenu`,'tab:missions'));log(by||nm(e),`Mission confirmée : ${nm(e)} au ${t.n}`,'g');save()},
 refuse(id){const m=Mi(id),e=E(m.to);m.to=null;m.st='open';m.re=1;log(nm(e),`Proposition refusée, mission remise en ligne : ${T(m.et).n}`,'o');save()},
 apply(id,ed){const m=Mi(id);if(!m.c.includes(ed)){m.c.push(ed);push('et:'+m.et,'Un éducateur est disponible',`${nm(E(ed))}, ${low(rel(m.s))}`,'ann:'+id);log(nm(E(ed)),`Candidature : ${T(m.et).n}, ${low(rel(m.s))}`)}save()},
 cancel(id,why){const m=Mi(id),e=E(m.ed),t=T(m.et);m.ed=null;m.st='open';m.re=1;m.urg=m.s-Date.now()<2*DAY?1:0;m.c=[];sms('et:'+m.et,`${nm(e)} ne peut plus assurer la mission ${low(rel(m.s))}. Elle est déjà remise en ligne, nous cherchons un remplaçant. RASP`);push('et:'+m.et,'Mission remise en ligne',`${nm(e)} indisponible (${low(why)})`,'ann:'+id);S.edus.filter(x=>x.id!==e.id&&avail(x,m)).forEach(x=>push('edu:'+x.id,'Mission à reprendre',`${t.n}, ${low(rel(m.s))}, ${eur(m.pe)}`,'mis:'+id));log(nm(e),`Annulation (${low(why)}), mission remise en ligne : ${t.n}`,'r');save()},
 clockIn(id){const m=Mi(id);m.st='on';m.in=Date.now();push('et:'+m.et,'Arrivée pointée',`${nm(E(m.ed))} est sur place`,'tab:ehome');log(nm(E(m.ed)),`Arrivée pointée : ${T(m.et).n}`,'g');save()},
 clockOut(id,note){const m=Mi(id);m.st='done';m.hv='wait';m.out=Math.max(Date.now(),m.e+2*MIN);if(note)S.trans.unshift({et:m.et,ed:m.ed,k:'Quotidien',x:note,at:Date.now()});push('et:'+m.et,'Heures à valider',`${nm(E(m.ed))}, ${dur(m.out-m.in)}`,'hrs:'+id);log(nm(E(m.ed)),`Départ pointé : ${T(m.et).n}, ${dur(m.out-m.in)}`,'g');save()},
 late(id,n,why){const m=Mi(id);m.ln=n;sms('et:'+m.et,`${nm(E(m.ed))} aura environ ${n} min de retard (${low(why)}). RASP`);log(nm(E(m.ed)),`Retard annoncé : ${n} min, ${T(m.et).n}`,'r');save()},
 hours(id,ok,msg,by){const m=Mi(id),t=T(m.et);if(ok){m.hv='ok';m.msg='';push('edu:'+m.ed,'Heures validées',`${t.n} : vous pouvez facturer ${eur(m.pe)}`,'go:newbill');const F=Fo(m.f);S.inv.unshift({id:'R-'+S.rnum++,et:m.et,at:Date.now(),due:Date.now()+30*DAY,s:'due',l:[[`${F.n} du ${fd(m.s,{day:'2-digit',month:'2-digit',year:'numeric'})}, ${nm(E(m.ed))}`,m.pt]]})}else{m.hv='no';m.msg=msg;push('edu:'+m.ed,'Heures à corriger',`${t.n} : ${msg}`,'mis:'+id)}log(by||t.who,`Heures ${ok?'validées':'contestées'} : ${nm(E(m.ed))}, ${t.n}`,ok?'g':'r');save()},
 bill(ed,ids){const id='F-'+S.num++,l=ids.map(i=>{const m=Mi(i);m.b=id;return[`${T(m.et).n}, ${low(Fo(m.f).n)} du ${fs(m.s)}`,m.pe]});const b={id,ed,at:Date.now(),s:'due',l};S.bills.unshift(b);log(nm(E(ed)),`Facture ${id} déposée : ${eur(tot(b))}`,'o');save();return b},
 pay(id){const b=S.bills.find(x=>x.id===id);b.s='paid';b.pd=Date.now();sms('edu:'+b.ed,`Votre facture ${id} de ${eur(tot(b))} a été réglée par virement. RASP`);push('edu:'+b.ed,'Facture réglée',`${id}, ${eur(tot(b))}`,'tab:bills');log(STAFF.cpt.n,`Facture ${id} réglée : ${nm(E(b.ed))}`,'g');save()},
 cash(id){const b=S.inv.find(x=>x.id===id);b.s='paid';b.pd=Date.now();push('et:'+b.et,'Règlement reçu',`Facture ${id}`,'tab:ebills');log(STAFF.cpt.n,`Règlement reçu : facture ${id}, ${T(b.et).n}`,'g');save()},
 remind(id){const b=S.inv.find(x=>x.id===id);b.rl=Date.now();push('et:'+b.et,'Facture en attente',`${id}, ${eur(tot(b))}`,'tab:ebills');log(STAFF.cpt.n,`Relance envoyée : ${T(b.et).n}, facture ${id}`,'o');save()},
 doc(ed,k,s,exp){const e=E(ed),n=DOCS.find(d=>d[0]===k)[1];e.docs[k]={s,exp:exp||0};if(s==='wait')log(nm(e),`Document déposé : ${low(n)}`,'o');if(s==='ok'){push('edu:'+ed,'Document validé',n,'go:docs');log(STAFF.sec.n,`Document validé : ${low(n)}, ${nm(e)}`,'g')}if(s==='miss'){push('edu:'+ed,'Document à renvoyer',n,'go:docs');log(STAFF.sec.n,`Document refusé : ${low(n)}, ${nm(e)}`,'r')}save()},
 ask(o){const a={id:'x'+Date.now(),at:Date.now(),s:'wait',...o};S.acc.unshift(a);log(a.n,'Demande d\'accès','o');save();return a},
 access(id,ok){const a=S.acc.find(x=>x.id===id);a.s=ok?'ok':'no';const mine=S.pend===id;if(ok){if(a.r==='edu'){const i='e'+Date.now(),docs={};DOCS.forEach(d=>docs[d[0]]=(a.docs||[]).includes(d[0])?{s:'wait',exp:0}:{s:a.docs?'miss':'wait',exp:0});S.edus.push({id:i,av:'',since:new Date().getFullYear(),exp:1,bio:'',dis:{},opt:{},nt:{sms:1,push:1,mail:0},siret:'',pw:a.pw||'demo',tel:a.tel,mail:a.mail,...a.u,docs});a.uid='edu:'+i}else if(a.r==='et'){const i='t'+Date.now();S.etabs.push({id:i,im:'e2',x:40,y:48,fct:'Direction',fav:[],nt:{sms:1,push:1,mail:1},pw:a.pw||'demo',tel:a.tel,mail:a.mail,...a.u});a.uid='et:'+i}}if(mine)sms('new',ok?`Bonjour ${a.u.fn||a.u.who}, votre accès RASP est ouvert. Vous pouvez entrer dans l'application.`:'Votre demande d\'accès RASP n\'a pas été retenue. Contactez-nous pour en savoir plus.');log(STAFF.pres.n,`Accès ${ok?'ouvert':'refusé'} : ${a.n}`,ok?'g':'r');save()},
 opt(ed,k){const e=E(ed);e.opt[k]=e.opt[k]?null:'demande';log(nm(e),`${e.opt[k]?'Souhaite être contacté par':'Ne souhaite plus être contacté par'} ${STAFF[k].n}`);save()},
 contacted(ed,k){E(ed).opt[k]='contacté';push('edu:'+ed,STAFF[k].n,'Votre demande a été prise en charge','go:opts');save()},
 say(u,f,x){S.msgs.push({u,f,x,at:Date.now(),rd:0});if(f==='r')push(u,'Message de RASP',x,'go:chat');save()}
};

/* navigation du téléphone */
const P={},A={};
const TABS={edu:[['home','Accueil','house'],['missions','Missions','calendar-days'],['clock','Pointer','clock-check'],['bills','Factures','receipt-text'],['me','Profil','user-round']],
 et:[['ehome','Accueil','house'],['eads','Annonces','clipboard-list'],['newad','Déposer','plus'],['ebills','Factures','receipt-text'],['eme','Profil','building-2']],
 pres:[['pres','Présence','clock'],['gest','Gestion','house'],['plan','Planning','calendar-days'],['dos','Dossiers','user-round'],['fac','Factures','receipt-text']],
 cpt:[['fac','Factures','receipt-text'],['pres','Présence','clock'],['sme','Profil','user-round']],mut:[['cont','Contacts','users-round'],['sme','Profil','user-round']]};
TABS.sec=TABS.pres;TABS.ass=TABS.mut;
const MID=['clock','newad'];
const top_=()=>V.st[V.st.length-1];
const isTab=()=>V.st.length===1&&S.me&&TABS[role()].some(t=>t[0]===top_().n);
const home0=()=>TABS[role()][0][0];
function go(n,p={},d='fwd'){V.sheet=null;V.st.push({n,p});paint(d)}
function back(){if(V.st.length>1){V.st.pop();V.sheet=null;paint('back')}else if(S.me&&!isTab())tab(home0());else if(!S.me&&top_().n!=='welcome'){V.st=[{n:'welcome',p:{}}];paint('back')}else homeScreen()}
function tab(n){V.sheet=null;V.st=[{n,p:{}}];paint('fade')}
function homeScreen(){V.mode='home';V.sheet=null;drawPhone()}
function sheet(h){V.sheet=h;drawSheet()}
function ref(){V.sheet=null;V.view==='admin'?drawAdmin():paint()}
function toast(t){const o=$('#toast');if(!o)return;o.textContent=t;o.className='on';clearTimeout(o._t);o._t=setTimeout(()=>o.className='',2600)}
A.go=a=>{const[n,...r]=a.split('|');go(n,r.length?{id:r[0],x:r[1]}:{})};
A.back=back;A.tab=tab;A.close=()=>{V.sheet=null;drawSheet()};A.toast=toast;
A.mis=id=>{if(role()==='edu')go('mission',{id})};A.ann=id=>go('ad',{id});A.hrs=id=>{A.ehours(id)};
A.seg=a=>{const[k,v]=a.split('|');V.seg[k]=v;V.view==='admin'?drawAdmin():paint()};
A.set=(a)=>{const i=a.indexOf('|');V.F[a.slice(0,i)]=a.slice(i+1);paint()};
A.opensms=()=>{V.mode='sms';$('#ban').className='';drawPhone()};A.openapp=()=>{V.mode='app';drawPhone(1)};
function enter(k){S.me=k;V.F={};V.sheet=null;V.mode='app';V.st=[{n:home0(),p:{}}];save();paint('fwd')}

/* code reçu par SMS */
function askOtp(o){const code=String(100000+Math.floor(Math.random()*9e5));V.otp={...o,code,val:'',err:0};V.hint='';sms(cur(),`${code} est votre code RASP. Ne le partagez avec personne.`,{code,d:1500});go('otp')}
A.key=k=>{const o=V.otp;if(!o)return;o.err=0;if(k==='x')o.val=o.val.slice(0,-1);else if(o.val.length<6)o.val+=k;paint();if(o.val.length===6)setTimeout(chk,260)};
A.fillotp=()=>{if(V.mode!=='app'){V.mode='app';drawPhone()}if(top_().n!=='otp')return;$('#ban').className='';V.otp.val=V.otp.code;V.otp.err=0;paint();setTimeout(chk,420)};
A.resend=()=>{const o=V.otp;V.st.pop();askOtp(o);toast('Nouveau code envoyé')};
function chk(){const o=V.otp;if(!o||o.val.length<6)return;if(o.val===o.code){V.otp=null;$('#ban').className='';V.st.pop();o.next()}else{o.val='';o.err=1;paint()}}

/* gabarits */
const btn=(l,a,c='')=>`<button class="btn ${c}" data-a="${a}">${l}</button>`;
const bk=()=>`<button class="ib" data-a="back" aria-label="Retour">${I(V.view==='ios'?'chevron-left':'arrow-left',24)}</button>`;
function pg({t='',back:b=1,right='',body,foot='',over,cls=''}){return`<div class="hd ${over?'over':''}">${b?bk():'<span class="ib"></span>'}<b>${t}</b><span class="hr">${right||'<span class="ib"></span>'}</span></div><div class="scroll ${cls}">${body}</div>${foot?`<div class="foot">${foot}</div>`:''}`}
const bell=()=>{const n=S.notifs.filter(x=>x.to===S.me&&!x.rd).length;return`<button class="ib" data-a="go:notifs" aria-label="Notifications">${I('bell',22)}${n?`<i class="bdg">${n}</i>`:''}</button>`};
function big(t,s,{right='',more=''}={}){return`<div class="top"><div class="tr"><img class="lg" src="img/logo.png" alt="RASP"><span class="hr">${right||bell()}</span></div><h1>${t}</h1>${s?`<p>${s}</p>`:''}${more}</div>`}
const fld=(k,l,o={})=>`<label class="fl"><span>${l}</span>${o.area?`<textarea id="f-${k}" data-f="${k}" rows="3" placeholder="${esc(o.ph||'')}">${esc(V.F[k]??o.v??'')}</textarea>`:`<input id="f-${k}" data-f="${k}" type="${o.t||'text'}" value="${esc(V.F[k]??o.v??'')}" placeholder="${esc(o.ph||'')}" ${o.im?`inputmode="${o.im}"`:''} autocomplete="off">`}</label>`;
const li=(ic,t,s,a,r)=>`<button class="li" data-a="${a}">${ic?`<span class="lic">${I(ic,20)}</span>`:''}<span class="lt"><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${r??I('chevron-right',18)}</button>`;
const sw=(on,a,l='')=>`<button class="sw ${on?'on':''}" role="switch" aria-checked="${!!on}" aria-label="${l}" data-a="${a}"><i></i></button>`;
const seg=(k,o,d)=>{const v=V.seg[k]||d;return`<div class="tog" style="grid-template-columns:repeat(${o.length},auto)">${o.map(x=>`<button class="${v===x[0]?'on':''}" data-a="seg:${k}|${x[0]}">${x[1]}${x[2]?`<i>${x[2]}</i>`:''}</button>`).join('')}</div>`};
const row=(a,b)=>`<div class="rowl"><span>${a}</span><b>${b}</b></div>`;
const emp=(ic,t,x,b='')=>`<div class="emp">${I(ic,34)}<b>${t}</b><p>${x}</p>${b}</div>`;
/* carte stylisée */
function map(h,pins,o={}){return`<div class="map" style="height:${h}px"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="pk" d="M30 40h70v50H30zM290 160l70-14 14 60-66 12zM150 196h54v40h-54z"/><path class="rv" d="M-10 214C70 170 120 226 190 166S260 70 330 78s60-20 90-34"/><g class="rd"><path d="M-10 120 410 96M120-10l30 280M-10 40l200 30 220-40M260-10l-40 280M330-10l40 280M-10 180l180-20 240 40M60-10 40 270"/></g><g class="rs"><path d="M0 80h400M0 150h400M0 240h400M90 0v260M190 0v260M300 0v260"/></g>${o.route?'<path class="rt" d="M96 200 L118 152 L176 140 L200 92 L252 84"/>':''}</svg>${pins.map(p=>`<${p.a?`button data-a="${p.a}"`:'span'} class="pin ${p.c||''}" style="left:${p.x}%;top:${p.y}%" ${p.l?`title="${esc(p.l)}"`:''}>${p.h||''}</${p.a?'button':'span'}>`).join('')}</div>`}
/* feuille de facture */
function paper(b,k){const out=k==='out',e=out?null:E(b.ed),t=out?T(b.et):null;return`<div class="paper"><div class="ph1">${out?'<img src="img/logo.png" alt="">':`<b>${nm(e)}</b>`}<span><b>Facture ${b.id}</b><small>${fy(b.at)}</small></span></div><div class="ph2"><p><small>De</small>${out?'RASP<br>28 avenue des Pépinières<br>94260 Fresnes':`${nm(e)}<br>${e.job}<br>${e.city}`}</p><p><small>À</small>${out?`${t.n}<br>${t.ad}<br>${t.city}`:'RASP<br>28 avenue des Pépinières<br>94260 Fresnes'}</p></div>${b.l.map(l=>row(l[0],eur(l[1]))).join('')}<div class="rowl tot"><span>Total</span><b>${eur(tot(b))}</b></div><small>${out?`Échéance le ${fy(b.due)}. Règlement par virement.`:'TVA non applicable, article 293 B du CGI. Règlement par virement.'}</small></div>`}
