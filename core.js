/* État partagé app / admin, règles métier, SMS, notifications, navigation */
const KEY='rasp-demo';
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===10&&s.day===dkey(new Date()))return s}catch(e){}return seed()})();
const STAFF0=Object.fromEntries(Object.entries(STAFF).map(([k,v])=>[k,v.n]));const setSn=()=>Object.keys(STAFF).forEach(k=>STAFF[k].n=(S.sn||{})[k]||STAFF0[k]);setSn();
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},80)};
const V={view:'ios',mode:'home',st:[{n:'welcome',p:{}}],F:{},sheet:null,adm:'pres',dr:null,seg:{},dark:0};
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
const E=id=>S.edus.find(e=>e.id===id),T=id=>S.etabs.find(e=>e.id===id),Mi=id=>S.missions.find(m=>m.id===id),Fo=f=>{const h=+f.slice(1);return{h,n:f[0]==='h'?'24 heures':f[0]==='n'?'Nuit':h===1?'Remplacement 1 h':`Journée ${h} h`,ic:f[0]==='n'?'moon':f[0]==='h'?'sun-moon':'sun'}};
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
const docLbl=d=>d.s==='miss'?['r','Manquant']:d.s==='exp'?['r','Expiré']:d.s==='wait'?['o','En vérification']:d.exp&&d.exp<Date.now()?['r','Expiré']:d.exp&&d.exp<Date.now()+30*DAY?['o','Expire le '+fs(d.exp)]:['g',d.exp?'Valable jusqu\'au '+fs(d.exp):'Validé'];
const MST={br:['','Brouillon'],rf:['r','Refusée'],val:['o','À valider'],open:['b','En ligne'],prop:['b','Proposée'],ok:['g','Acceptée'],on:['g','En cours'],done:['','Terminée'],x:['r','Annulée']};
const tag=(c,t)=>`<em class="t ${c}">${t}</em>`;
const mst=m=>late(m)?tag('r',`Retard ${Math.round((Date.now()-m.s)/MIN)} min`):m.st==='done'?tag(...{wait:['o','Heures à valider'],ok:['g','Heures validées'],no:['r','Contestée']}[m.hv]):tag(...MST[m.st]);
const busy=(ed,m)=>S.missions.some(x=>x.id!==m.id&&x.ed===ed&&['ok','on'].includes(x.st)&&x.s<m.e&&x.e>m.s);
const okAt=(e,t)=>{const x=new Date(t),h=x.getHours()+x.getMinutes()/60,d=e.dis[dkey(t)],p=e.dis[dkey(t-DAY)];if(p&&p.k==='h'&&p.b<p.a&&h<p.b)return true;if(!d||d.k==='full')return true;if(d.k==='off')return false;return d.b>d.a?h>=d.a&&h<d.b:h>=d.a};
const fitsH=(e,m)=>{for(let t=m.s;t<m.e;t+=30*MIN)if(!okAt(e,t))return false;return true};
const per=(s,i)=>[s.s+i*20*DAY,Math.min(s.s+(i+1)*20*DAY,s.s+s.d*DAY)],nper=s=>Math.ceil(s.d/20);
const onSej=(id,a,b)=>S.sejours.find(s=>s.team.some((t,i)=>{const p=per(s,i);return t.includes(id)&&p[0]<b&&p[1]>a}));
const honOk=e=>e.docs.hon.s==='ok'&&(!e.docs.hon.exp||e.docs.hon.exp>Date.now());
const avail=(e,m)=>!busy(e.id,m)&&!onSej(e.id,m.s,m.e)&&fitsH(e,m);
const docOk=d=>d.s==='ok'&&(!d.exp||d.exp>Date.now());const dosOk=e=>['hon','id','act','rc',...(['es','me'].includes(e.jb)?['dip']:[])].every(k=>docOk(e.docs[k]));
const elig=(e,m)=>dosOk(e)&&!(m.no||[]).includes(e.id)&&FITS[m.pr].includes(e.jb)&&avail(e,m);
const whyNot=(e,m)=>!honOk(e)?'Honorabilité à fournir':!dosOk(e)?'Dossier incomplet':!FITS[m.pr].includes(e.jb)?'Autre profil':busy(e.id,m)?'Déjà en mission':onSej(e.id,m.s,m.e)?'En séjour':!fitsH(e,m)?'Hors de ses heures':'';
const disL=d=>!d?'Non renseigné':d.k==='full'?'24 h/24':d.k==='off'?'Pas disponible':`${String(d.a).padStart(2,'0')}:00 à ${String(d.b).padStart(2,'0')}:00`;
const isUrg=t=>t-Date.now()<2*DAY;
const price=(f,pr,urg,s)=>{const l=['es','me'].includes(pr)?'d':'n',h=+f.slice(1),k=1+(new Date(s).getDay()===0?S.tar.dim/100:0);return(f[0]==='h'?S.tar.h[l]:S.tar[f[0]][l+(urg?'u':'')].map(x=>x*h)).map(x=>Math.round(x*k*100)/100)};
const isSec=()=>(V.view==='admin'?S.adm:role())==='sec';
const mny=n=>isSec()?'':eur(n);
const actor=()=>V.view==='admin'&&S.adm?STAFF[S.adm].n:S.me?(role()==='edu'?nm(me()):role()==='et'?me().who:me().n):'RASP';
const nbM=e=>(e.base||0)+S.missions.filter(m=>m.ed===e.id&&m.st==='done').length;
const kmOf=(e,t)=>4+((e.id.charCodeAt(1)*7+t.id.charCodeAt(1)*5+e.id.length*3)%12);

/* journal, notifications, SMS */
const log=(w,x,k='')=>{S.log.unshift({at:Date.now(),w,x,k});S.log.length>80&&S.log.pop()};
const cur=()=>S.me||'new';
function show(b){if(V.view==='admin'){V.pending=b;return}banner(b)}
function banner(b){const o=$('#ban');if(!o)return;if(V.mode==='lock')return drawPhone();o.innerHTML=`<div class="nbw"><button class="nb" data-a="${b.a}"><span class="nbi ${b.k}">${b.k==='sms'?I('message-circle',22):'<img src="img/icon.png" alt="">'}</span><span class="nbt"><b>${esc(b.t)}<small>maintenant</small></b><span>${esc(b.x)}</span></span></button>${b.b?`<div class="nba">${b.b.map(x=>`<button data-a="${x[1]}">${x[0]}</button>`).join('')}</div>`:''}</div>`;o.className='on';clearTimeout(o._t);o._t=setTimeout(()=>o.className='',b.b?12000:b.code?6000:4600)}
function sms(to,x,o={}){S.sms.push({to,x,at:Date.now(),rd:0});if(to===cur())setTimeout(()=>{if(to!==cur())return;show({k:'sms',t:'RASP',x,a:o.code?'fillotp':'opensms',code:o.code});if(o.code&&top_().n==='otp'){V.hint=o.code;paint()}},o.d??900);save()}
function push(to,t,x,a='go:notifs'){S.notifs.unshift({to,t,x,a,at:Date.now(),rd:0});if(to===cur())setTimeout(()=>to===cur()&&show({k:'app',t,x,a}),700);save()}

/* règles métier : chaque action met à jour l'app, l'établissement et RASP. Aucun prix ni nom de jeune dans une notification. */
const team=(t,x,a)=>['pres','sec'].forEach(r=>push('st:'+r,t,x,a));
const dl=m=>`${low(rel(m.s))} à ${hm(m.s)}`;
const R={
 newMission(o){const m={id:'m'+Date.now(),st:'val',hist:[],note:'',ne:1,...o};m.e=m.s+Fo(m.f).h*HR;m.urg=isUrg(m.s)?1:0;[m.pe,m.pt]=price(m.f,m.pr,m.urg,m.s);S.missions.push(m);if(m.st==='val')R.sent(m);save();return m},
 sent(m){const t=T(m.et);team(m.urg?'Urgent : annonce déposée':'Annonce déposée',`${t.n}, ${dl(m)}`,'go:gads');log(actor(),`Annonce ${m.urg?'urgente ':''}déposée : ${t.n}, ${low(Fo(m.f).n)}`,'o')},
 publish(id,to){const m=Mi(id),t=T(m.et);if(m.st==='val'){for(let i=1;i<(m.ne||1);i++)S.missions.push({...m,id:m.id+'_'+i,ne:1,wish:null,st:'open',hist:[]});m.ne=1;push('et:'+m.et,'Annonce validée',`${Fo(m.f).n}, ${low(rel(m.s))}`,'ann:'+id)}
  const w=to||(m.wish&&elig(E(m.wish),m)?m.wish:null);m.to=w;m.st=w?'prop':'open';
  if(w){push('edu:'+w,m.urg?'Urgent : mission proposée':'Mission proposée',`${t.n}, ${dl(m)}`,'mis:'+id);log(actor(),`Mission proposée à ${nm(E(w))} : ${t.n}`,'g')}
  else{const l=S.edus.filter(e=>elig(e,m));l.forEach(e=>push('edu:'+e.id,m.urg?'Urgent : mission en ligne':'Nouvelle mission en ligne',`${t.n}, ${dl(m)}`,'mis:'+id));log(actor(),`Mission en ligne : ${t.n}, ${pl(l.length,'éducateur prévenu','éducateurs prévenus')}`,'g');if(!l.length)team('Aucun éducateur disponible',`${t.n}, ${dl(m)}`,'mis2:'+id)}save();return w},
 reject(id,why){const m=Mi(id);m.st='rf';m.msg=why;push('et:'+m.et,'Annonce refusée',`${low(rel(m.s))} : ${low(why)}`,'ann:'+id);log(actor(),`Annonce refusée (${low(why)}) : ${T(m.et).n}`,'r');save()},
 take(id,ed){const m=Mi(id);if(!['open','prop'].includes(m.st))return 0;if(m.race){m.race=0;R.assign(id,'e12',1);return 0}R.assign(id,ed);return 1},
 assign(id,ed,q){const m=Mi(id),t=T(m.et),e=E(ed);m.st='ok';m.ed=ed;m.to=null;m.re=0;S.alerts=S.alerts.filter(a=>a.m!==id);if(!q&&'edu:'+ed!==S.me)push('edu:'+ed,'Mission confirmée',`${t.n}, ${dl(m)}`,'mis:'+id);push('et:'+m.et,'Éducateur confirmé',`${nm(e)}, ${dl(m)}`,'ann:'+id);log(q?nm(e):actor(),`Mission acceptée : ${nm(e)}, ${t.n}`,'g');save()},
 refuse(id){const m=Mi(id),e=E(m.to);m.to=null;m.wish=null;m.no=[...(m.no||[]),e.id];log(nm(e),`Proposition refusée : ${T(m.et).n}`);R.publish(id)},
 cancel(id){const m=Mi(id),e=E(m.ed),t=T(m.et),u=isUrg(m.s);m.ed=null;m.st='open';m.re=1;m.wish=null;m.urg=u?1:m.urg;m.no=[e.id];team(u?'Urgent : mission annulée':'Mission annulée',`${t.n}, ${dl(m)}`,u?'go:galt':'mis2:'+id);if(u){S.alerts.unshift({id:'z'+Date.now(),m:id,by:e.id,at:Date.now()});sms('st:pres',`Urgent : mission annulée au ${t.n}, ${dl(m)}. Ouvrez RASP pour trouver un remplaçant.`);sms('st:sec',`Urgent : mission annulée au ${t.n}, ${dl(m)}. Ouvrez RASP pour trouver un remplaçant.`)}S.edus.filter(x=>x.id!==e.id&&elig(x,m)).forEach(x=>push('edu:'+x.id,u?'Urgent : mission en ligne':'Nouvelle mission en ligne',`${t.n}, ${dl(m)}`,'mis:'+id));log(nm(e),`Mission annulée, remise sur le marché : ${t.n}`,'r');save()},
 clockIn(id){const m=Mi(id);m.st='on';m.in=Date.now();push('et:'+m.et,'Début de service',`${nm(E(m.ed))} est sur place`,'tab:eedu');log(nm(E(m.ed)),`Début de service : ${T(m.et).n}`,'g');save()},
 clockOut(id,note){const m=Mi(id);m.st='done';m.hv='wait';m.out=Math.max(Date.now(),m.e+2*MIN);if(note)S.trans.unshift({et:m.et,ed:m.ed,k:'Quotidien',x:note,at:Date.now()});team('Heures à valider',`${nm(E(m.ed))}, ${T(m.et).n}`,'go:ghrs');log(nm(E(m.ed)),`Fin de mission : ${T(m.et).n}, ${dur(m.out-m.in)}`,'g');save()},
 late(id,n){const m=Mi(id);m.ln=n;push('st:sec','Retard déclaré',`${nm(E(m.ed))}, environ ${n} min`,'tab:pres');push('et:'+m.et,'Retard déclaré',`${nm(E(m.ed))}, environ ${n} min`,'tab:eedu');log(nm(E(m.ed)),`Retard déclaré : ${n} min, ${T(m.et).n}`,'r');save()},
 hours(id){const m=Mi(id);m.hv='ok';push('edu:'+m.ed,'Heures validées',`${T(m.et).n} : vous pouvez facturer`,'go:newbill');log(actor(),`Heures validées : ${nm(E(m.ed))}, ${T(m.et).n}`,'g');save()},
 fix(id,a,b,why){const m=Mi(id);m.hist.push({at:Date.now(),w:actor(),o:[m.in,m.out],n:[a,b],why});log(actor(),`Heures corrigées : ${nm(E(m.ed))}, ${hm(a)} à ${hm(b)} au lieu de ${hm(m.in)} à ${hm(m.out)}, ${low(why)}`,'o');m.in=a;m.out=b;push('edu:'+m.ed,'Horaires corrigés',T(m.et).n,'mis:'+id);save()},
 bill(ed,ids){const id='F-'+S.num++,l=ids.map(i=>{const m=Mi(i);m.b=id;return[`${T(m.et).n}, ${low(Fo(m.f).n)}, ${fs(m.s)}`,m.pe]});const b={id,ed,at:Date.now(),s:'new',l};S.bills.unshift(b);push('st:cpt','Facture reçue',nm(E(ed)),'tab:fac');log(nm(E(ed)),`Facture ${id} déposée`,'o');save();return b},
 okbill(id){const b=S.bills.find(x=>x.id===id);b.s='due';log(actor(),`Facture ${id} rapprochée des missions : ${nm(E(b.ed))}`,'g');save()},
 pay(id){const b=S.bills.find(x=>x.id===id);b.s='paid';b.pd=Date.now();push('edu:'+b.ed,'Facture payée',`Facture ${id}`,'tab:bills');log(actor(),`Facture ${id} payée : ${nm(E(b.ed))}`,'g');save()},
 month(et){const l=S.missions.filter(m=>m.et===et&&m.st==='done'&&m.hv==='ok'&&!m.iv&&new Date(m.s).getMonth()===new Date().getMonth());return{l,j:new Set(l.map(m=>dkey(m.s))).size,h:l.reduce((a,m)=>a+Fo(m.f).h,0),a:l.reduce((a,m)=>a+m.pt,0)}},
 prep(et){const x=R.month(et),id='R-'+S.rnum++,mo=fd(Date.now(),{month:'long',year:'numeric'});x.l.forEach(m=>m.iv=id);const b={id,et,mo,j:x.j,h:x.h,at:Date.now(),due:Date.now()+30*DAY,s:'due',tva:S.tva,l:x.l.map(m=>[`${Fo(m.f).n} du ${fs(m.s)}`,m.pt])};S.inv.unshift(b);push('et:'+et,'Nouvelle facture',cap(mo),'go:ebills');log(actor(),`Facture ${id} préparée : ${T(et).n}, ${mo}`,'g');save();return b},
 cash(id){const b=S.inv.find(x=>x.id===id);b.s='paid';b.pd=Date.now();push('et:'+b.et,'Règlement reçu',`Facture ${id}`,'go:ebills');log(actor(),`Règlement reçu : facture ${id}, ${T(b.et).n}`,'g');save()},
 remind(id){const b=S.inv.find(x=>x.id===id);b.rl=Date.now();push('et:'+b.et,'Facture en attente',`Facture ${id}`,'go:ebills');log(actor(),`Relance envoyée : ${T(b.et).n}, facture ${id}`,'o');save()},
 doc(ed,k,s,exp){const e=E(ed),n=DOCS.find(d=>d[0]===k)[1];e.docs[k]={s,exp:exp||0};if(s==='wait'){push('st:sec','Pièce à contrôler',`${nm(e)}, ${low(n)}`,'go:edu|'+ed);log(nm(e),`Pièce déposée : ${low(n)}`,'o')}if(s==='ok'){push('edu:'+ed,'Pièce validée',n,'go:docs');log(actor(),`Pièce validée : ${low(n)}, ${nm(e)}`,'g')}if(s==='miss'){push('edu:'+ed,'Pièce à renvoyer',n,'go:docs');log(actor(),`Pièce refusée : ${low(n)}, ${nm(e)}`,'r')}save()},
 ask(o){const a={id:'x'+Date.now(),at:Date.now(),s:'wait',...o};S.acc.unshift(a);push('st:pres','Demande d\'accès',a.n,'go:gacc');log(a.n,'Demande d\'accès','o');save();return a},
 access(id,ok){const a=S.acc.find(x=>x.id===id);a.s=ok?'ok':'no';if(!ok&&a.r==='usr')S.usr.find(x=>x.id===id).s='no';const mine=S.pend===id;if(ok){if(a.r==='edu'){const i='e'+Date.now(),docs={};DOCS.forEach(d=>docs[d[0]]=(a.docs||[]).includes(d[0])?{s:'ok',exp:DOCX[d[0]]?Date.now()+DOCX[d[0]]*DAY:0}:{s:'miss',exp:0});S.edus.push({id:i,av:'',exp:1,bio:'',dis:{},opt:{},nt:{push:1,sms:1},pw:a.pw||'demo',tel:a.tel,mail:a.mail,...a.u,docs});a.uid='edu:'+i}else if(a.r==='usr'){const u=S.usr.find(x=>x.id===id);if(u)u.s='ok'}else if(a.r==='st'){a.uid='st:'+a.u.role;S.sn[a.u.role]=a.n;STAFF[a.u.role].n=a.n}else{const i='t'+Date.now();S.etabs.push({id:i,im:'e2',x:40,y:48,fct:'Direction',fav:[],nt:{push:1,sms:1},pw:a.pw||'demo',tel:a.tel,mail:a.mail,...a.u});a.uid='et:'+i}}if(mine)sms('new',ok?`Bonjour ${a.u.fn||a.u.who}, votre accès RASP est ouvert. Vous pouvez entrer dans l'application.`:'Votre demande d\'accès RASP n\'a pas été retenue. Contactez-nous pour en savoir plus.');log(actor(),`Accès ${ok?'ouvert':'refusé'} : ${a.n}`,ok?'g':'r');save()},
 opt(ed,k){const e=E(ed);e.opt[k]=e.opt[k]?null:'demande';if(e.opt[k])push('st:'+k,'Nouveau contact',nm(e),k==='cpt'?'tab:cont':'tab:cont');log(nm(e),`${e.opt[k]?'Souhaite être contacté par':'Ne souhaite plus être contacté par'} ${k==='cpt'?'l\'expert-comptable':STAFF[k].n}`);save()},
 contacted(ed,k){E(ed).opt[k]='contacté';push('edu:'+ed,k==='cpt'?'Expert-comptable':STAFF[k].n,'Votre demande a été prise en charge','go:opts');save()},
 say(u,f,x){S.msgs.push({u,f,x,at:Date.now(),rd:0});if(f==='r')push(u,'Nouveau message','Secrétariat RASP','go:chat');else push('st:sec','Nouveau message',nm(who(u)),'go:gth|'+u);save()},
 dose(id,s,why){const p=S.prises.find(x=>x.id===id),q=S.trt.find(x=>x.id===p.q),w=actor();if(p.st)p.hist.push({at:p.at,by:p.by,st:p.st,why:p.why});Object.assign(p,{st:s,why,at:Date.now(),by:w});if(s==='no'){const j=S.jeunes.find(x=>x.id===p.j),et=j.et||S.sejours.find(x=>x.id===j.sj).et;team('Prise de traitement non donnée',T(et).n,'go:gmed');push('et:'+et,'Prise de traitement non donnée','Ouvrez le suivi pour voir le détail','ejt')}log(w,`Suivi des traitements : ${s==='ok'?'prise donnée':s==='inf'?'passage de l\'infirmier noté':'prise non donnée, RASP et établissement prévenus'}`,s==='no'?'r':'g');save()}
};

/* navigation du téléphone */
const P={},A={};
const TABS={edu:[['home','Accueil','house'],['missions','Missions','calendar-days'],['clock','Pointer','clock-check'],['bills','Factures','receipt-text'],['me','Profil','user-round']],
 et:[['ehome','Annonces','clipboard-list'],['eedu','Éducateurs','users-round'],['newad','Déposer','plus'],['ejn','Suivi','heart-pulse'],['eme','Profil','building-2']],
 pres:[['pres','Présence','clock'],['gest','Gestion','house'],['plan','Planning','calendar-days'],['dos','Dossiers','user-round'],['fac','Factures','receipt-text']],
 cpt:[['fac','Factures','receipt-text'],['ptg','Pointages','clock'],['cont','Contacts','users-round'],['sme','Profil','user-round']],mut:[['cont','Contacts','users-round'],['sme','Profil','user-round']]};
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
A.mis=id=>{if(role()==='edu')go('mission',{id})};A.ann=id=>go('ad',{id});A.mis2=()=>go('gopen');A.ejt=()=>{V.seg.jn='pr';tab('ejn')};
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
function paper(b,k){const out=k==='out',e=out?null:E(b.ed),t=out?T(b.et):null;return`<div class="paper"><div class="ph1">${out?'<img src="img/logo.png" alt="">':`<b>${nm(e)}</b>`}<span><b>${b.s==='av'?'Avoir':'Facture'} ${b.id}</b><small>${fy(b.at)}</small></span></div><div class="ph2"><p><small>De</small>${out?'RASP<br>28 avenue des Pépinières<br>94260 Fresnes':`${nm(e)}<br>${e.job}<br>${e.city}`}</p><p><small>À</small>${out?`${t.n}<br>${t.ad}<br>${t.city}`:'RASP<br>28 avenue des Pépinières<br>94260 Fresnes'}</p></div>${b.l.map(l=>row(l[0],eur(l[1]))).join('')}${out&&b.tva?row('Total hors taxes',eur(tot(b)))+row(`TVA ${String(b.tva).replace('.',',')} %`,eur(Math.round(tot(b)*b.tva)/100)):''}<div class="rowl tot"><span>${b.s==='av'?'Total de l\'avoir':out&&b.tva?'Total TTC':'Total'}</span><b>${eur(out&&b.tva?Math.round(tot(b)*(100+b.tva))/100:tot(b))}</b></div><small>${b.s==='av'?`Annule la facture ${b.ref}.`:out?`Échéance le ${fy(b.due)}. Règlement par virement.${b.tva?'':' TVA : régime à confirmer par le comptable.'}`:'TVA non applicable, article 293 B du CGI. Règlement par virement.'}</small></div>`}
