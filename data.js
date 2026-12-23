/* Données de démonstration : personnes, établissements et montants inventés */
const DAY=864e5,HR=36e5,MIN=6e4;
const today0=()=>new Date().setHours(0,0,0,0);
const at=(d,h=0,m=0)=>{const x=new Date();x.setHours(h,m,0,0);x.setDate(x.getDate()+d);return+x};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const PROF={es:'Éducateur spécialisé',me:'Moniteur-éducateur',ie:'Intervenant éducatif sans diplôme d\'État',sn:'Surveillant de nuit'};
const FITS={es:['es'],me:['me','es'],ie:['ie','me','es'],sn:['sn','me','es']};
const TYPES=[['Individuel','Un seul jeune','user-round'],['Collectif','Un groupe de jeunes','users-round'],['Renfort d\'équipe','En appui de l\'équipe en place','handshake']];
const DOCS=[['hon','Attestation d\'honorabilité'],['id','Pièce d\'identité'],['dip','Diplôme'],['act','Justificatif d\'activité'],['rc','Attestation d\'assurance'],['per','Permis de conduire']];
const PSTAT=['À contacter','Contacté','Rendez-vous pris','Proposition envoyée','Partenaire'];
const NOWHY=['Le jeune a refusé','Le jeune était absent','Traitement introuvable','Autre raison'];
const DOCX={hon:365,id:3650,act:180,rc:365,per:5475};
const STAFF={pres:{n:'Samuel Diakité',r:'Président',mail:'president@demo.fr'},sec:{n:'Julie Moreau',r:'Secrétaire',mail:'secretaire@demo.fr'},cpt:{n:'Olivier Caron',r:'Comptable',mail:'comptable@demo.fr'},mut:{n:'Mutuelle Horizon',r:'Mutuelle',mail:'mutuelle@demo.fr'},ass:{n:'Assurances Rivage',r:'Assurance',mail:'assurance@demo.fr'}};
function seed(){
 const now=Date.now(),half=30*MIN,soon=Math.ceil((now+12*MIN)/half)*half,rd=t=>Math.round(t/half)*half,d24=at(new Date().getHours()>=10?0:-1,10),late0=Math.floor((now-12*MIN)/(15*MIN))*15*MIN;
 const D=(o={})=>{const r={};DOCS.forEach(d=>r[d[0]]={s:'ok',exp:{hon:now+240*DAY,rc:now+200*DAY,act:now+120*DAY,id:now+1400*DAY,per:now+2600*DAY}[d[0]]||0});Object.entries(o).forEach(([k,v])=>r[k]={...r[k],...v});return r};
 const E=(id,fn,ln,jb,job,av,city,km,tel,x={})=>({id,fn,ln,jb,job,av,city,km,tel,mail:fn.toLowerCase()+'@demo.fr',pw:'demo',exp:6,bio:'',docs:D(),base:(x.exp||6)*3+id.length,dis:{},opt:{},nt:{push:1,sms:1},...x});
 const k=d=>dkey(at(d)),all=(n,v)=>Object.fromEntries(Array.from({length:n},(_,i)=>[k(i),v]));
 const edus=[
  E('e1','Moussa','Traoré','es','Éducateur spécialisé','a1','Ivry-sur-Seine',25,'06 39 98 00 12',{exp:9,bio:'Adolescents en foyer, médiation par le sport, gestion de crise.',docs:D({act:{s:'ok',exp:now+18*DAY}}),dis:{[k(0)]:{k:'full'},[k(1)]:{k:'h',a:8,b:20},[k(2)]:{k:'full'},[k(3)]:{k:'full'},[k(4)]:{k:'h',a:8,b:20},[k(6)]:{k:'off'}}}),
  E('e2','Karim','Benali','es','Éducateur spécialisé','a4','Pantin',20,'06 39 98 00 10',{exp:12,bio:'Protection de l\'enfance, prises en charge individuelles.',opt:{mut:'demande',cpt:'demande'},dis:all(8,{k:'full'})}),
  E('e3','Sofia','Lamrani','me','Monitrice-éducatrice','a2','Vitry-sur-Seine',30,'06 39 98 00 11',{exp:4,bio:'Soutien scolaire, ateliers cuisine, petits groupes.',opt:{mut:'demande',ass:'demande'},dis:all(6,{k:'h',a:8,b:21})}),
  E('e4','Claire','Dubreuil','es','Éducatrice spécialisée','a3','Versailles',35,'06 39 98 00 13',{exp:15,bio:'Fratries, visites médiatisées, travail avec les familles.',dis:all(9,{k:'full'})}),
  E('e5','Awa','Sarr','ie','Intervenante éducative','a5','Créteil',15,'06 39 98 00 14',{exp:5,bio:'Autonomie au quotidien, accompagnement aux rendez-vous.'}),
  E('e6','Lucas','Perrin','me','Moniteur-éducateur','a6','Montreuil',20,'06 39 98 00 15',{exp:4,bio:'Séjours, activités de plein air, animation.'}),
  E('e7','Philippe','Roche','sn','Surveillant de nuit','a7','Melun',50,'06 39 98 00 16',{exp:21,bio:'Nuits en foyer, prévention des fugues.',dis:all(9,{k:'h',a:20,b:9})}),
  E('e8','Anita','Menon','es','Éducatrice spécialisée','a8','Paris 13e',20,'06 39 98 00 17',{exp:8,bio:'Mineurs non accompagnés, anglais et tamoul courants.',dis:all(5,{k:'full'})}),
  E('e9','Elsa','Vidal','me','Monitrice-éducatrice','a9','Vincennes',25,'06 39 98 00 18',{exp:3,bio:'Ateliers artistiques, petite enfance.',docs:D({per:{s:'wait'}})}),
  E('e10','Yanis','Ouadah','ie','Intervenant éducatif','','Saint-Denis',30,'06 39 98 00 19',{exp:6,bio:'Boxe éducative, sorties, remobilisation.',docs:D({hon:{s:'exp',exp:now-4*DAY}})}),
  E('e11','Bintou','Keita','es','Éducatrice spécialisée','','Nanterre',40,'06 39 98 00 20',{exp:10,bio:'Séjours de rupture, accompagnement individuel.'}),
  E('e12','Julien','Marchand','me','Moniteur-éducateur','','Sceaux',25,'06 39 98 00 21',{exp:7,bio:'Internat, montagne, vie quotidienne.',dis:all(5,{k:'h',a:7,b:19})})];
 const T=(id,n,sur,asso,ty,ad,city,im,x,y,who,fct,tel)=>({id,n,sur,asso,ty,ad,city,im,x,y,who,fct,tel,mail:id==='t1'?'tilleuls@demo.fr':id+'@demo.fr',pw:'demo',fav:['e1'],nt:{push:1,sms:1}});
 const etabs=[
  T('t1','Foyer Les Tilleuls','La Villa','Association Cap Avenir','Foyer éducatif','14 allée des Tilleuls','94000 Créteil','e4',70,58,'Nathalie Garnier','Directrice','01 99 00 10 01'),
  T('t2','La Passerelle','L\'Atelier','Association Passerelles','Maison d\'enfants','8 rue des Ateliers','93100 Montreuil','e3',66,42,'Marc Aubert','Chef de service','01 99 00 10 02'),
  T('t3','Maison Belle-Étoile','Belle-Étoile','Fondation Belle-Étoile','Maison d\'enfants','27 rue du Parc','78000 Versailles','e1',17,58,'Inès Fabre','Directrice','01 99 00 10 03'),
  T('t4','Foyer du Canal','Le Canal','Association Passerelles','Foyer d\'urgence','3 quai des Mariniers','93500 Pantin','e5',57,26,'Denis Colin','Chef de service','01 99 00 10 04'),
  T('t5','Résidence Arc-en-Seine','L\'Arc','Association Cap Avenir','Semi-autonomie','41 avenue du Port','94400 Vitry-sur-Seine','e2',42,80,'Leïla Haddad','Coordinatrice','01 99 00 10 05'),
  T('t6','Ferme des Quatre-Vents','La Ferme','Association Terre et Lien','Lieu de vie','Chemin des Quatre-Vents','77170 Brie-Comte-Robert','e6',84,82,'Paul Mercier','Responsable','01 99 00 10 06')];
 /* [honoraires, tarif facturé] : j et n à l'heure, h au forfait ; d diplômé, n non diplômé ; u urgence */
 const tar={j:{d:[21,30],n:[17,24],du:[26,37],nu:[21,30]},n:{d:[20,28],n:[17,24],du:[25,35],nu:[21,30]},h:{d:[330,450],n:[280,385]},dim:0};
 let c=100;const M=(et,s,f,pr,st,o={})=>{const h=+f.slice(1),l=['es','me'].includes(pr)?'d':'n',u=st!=='done'&&o.urg,b=f[0]==='h'?tar.h[l]:tar[f[0]][l+(u?'u':'')].map(x=>x*h);return{id:'m'+(++c),et,s,e:s+h*HR,f,pr,ty:'Collectif',n:6,ne:1,pe:b[0],pt:b[1],st,note:'',hist:[],...o}};
 const dn=(et,d,h0,f,pr,ed,o={})=>{const s=at(d,h0),h=+f.slice(1);return M(et,s,f,pr,'done',{ed,in:s-4*MIN,out:s+h*HR+3*MIN,hv:'ok',...o})};
 const missions=[
  M('t1',soon,'j8','es','ok',{ed:'e1',note:'Relève avec Awa à l\'arrivée. Atelier cuisine dans l\'après-midi, un rendez-vous extérieur à accompagner.'}),
  M('t3',rd(now-3*HR),'j8','es','on',{ed:'e4',in:rd(now-3*HR)-3*MIN}),
  M('t4',rd(now-4*HR),'j8','es','on',{ed:'e2',in:rd(now-4*HR)-6*MIN}),
  M('t2',d24,'h24','sn','on',{ed:'e7',n:8,in:d24-4*MIN}),
  M('t5',late0,'j8','me','ok',{ed:'e9',n:4}),
  M('t4',at(2,10),'h24','es','prop',{to:'e1',wish:'e1',ty:'Individuel',n:1,note:'Accueil d\'urgence. Chambre individuelle, présence continue.'}),
  M('t6',at(4,14),'j4','me','prop',{to:'e1',wish:'e1',n:3,note:'Accompagnement de trois jeunes à l\'atelier maraîchage.'}),
  M('t1',at(1,21),'n10','sn','open',{urg:1,n:7,note:'Remplacement du veilleur. Ronde toutes les deux heures, cahier de nuit à tenir.'}),
  M('t2',at(3,10),'j10','es','open',{n:8,note:'Sortie patinoire l\'après-midi.'}),
  M('t3',at(3,9),'j8','me','open',{re:1,n:5,race:1,note:'Aide aux devoirs le matin, sortie au parc ensuite.'}),
  M('t5',at(5,9),'j6','ie','open',{n:4,ty:'Renfort d\'équipe',note:'Public semi-autonome, 16 à 18 ans.'}),
  M('t1',at(7,9),'j8','es','val',{note:'Renfort pour la sortie au musée, départ à 10 h.',ty:'Renfort d\'équipe'}),
  M('t4',at(1,8),'j6','me','val',{urg:1,n:5,wish:'e12',note:'Absence imprévue ce matin.'}),
  M('t1',at(2,9),'j8','ie','ok',{ed:'e5'}),M('t1',at(5,21),'n10','es','ok',{ed:'e1',n:7,note:'Nuit calme, deux arrivées récentes.'}),
  M('t4',at(1,9),'j8','es','ok',{ed:'e8'}),M('t2',at(1,9),'j6','ie','ok',{ed:'e5',n:8}),M('t5',at(2,21),'n10','sn','ok',{ed:'e7',n:4}),M('t3',at(4,9),'j8','me','ok',{ed:'e3'}),
  dn('t1',-1,9,'j8','me','e3',{hv:'wait'}),dn('t4',-1,9,'j8','es','e8',{hv:'wait',out:at(-1,18,24)}),
  dn('t1',-2,21,'n10','es','e1'),dn('t3',-4,9,'j8','es','e1'),dn('t2',-3,10,'h24','es','e2',{b:'F-118'}),dn('t5',-2,9,'j8','ie','e5'),dn('t1',-9,9,'j8','es','e1',{b:'F-116'}),dn('t2',-11,10,'h24','es','e1',{b:'F-116'}),dn('t1',-6,9,'j8','es','e4',{b:'F-117'}),dn('t4',-14,10,'h24','es','e4',{b:'F-115'}),dn('t1',-16,21,'n10','es','e1',{b:'F-112'})];
 const bills=[
  {id:'F-118',ed:'e2',at:now-1*DAY,s:'new',l:[['La Passerelle, 24 heures',330]]},
  {id:'F-117',ed:'e4',at:now-4*DAY,s:'due',l:[['Foyer Les Tilleuls, journée 8 h',168]]},
  {id:'F-116',ed:'e1',at:now-7*DAY,s:'due',l:[['Foyer Les Tilleuls, journée 8 h',168],['La Passerelle, 24 heures',330]]},
  {id:'F-115',ed:'e4',at:now-12*DAY,s:'paid',pd:now-8*DAY,l:[['Foyer du Canal, 24 heures',330]]},
  {id:'F-112',ed:'e1',at:now-15*DAY,s:'paid',pd:now-11*DAY,l:[['Foyer Les Tilleuls, nuit 10 h',200]]}];
 const pm=new Date();pm.setDate(1);pm.setMonth(pm.getMonth()-1);const pmo=pm.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
 const inv=[['t1',9,86,2570,'due',12],['t2',6,96,2350,'paid',12],['t3',7,56,1680,'paid',12],['t4',11,148,3980,'due',-6],['t5',4,38,1010,'due',12]].map(([et,j,h,m,s,d],i)=>({id:'R-20'+(36+i),et,mo:pmo,j,h,at:+new Date(new Date().setDate(1)),due:now+d*DAY,s,pd:s==='paid'?now-3*DAY:0,l:[[`Missions de ${pmo}, ${j} jours, ${h} heures`,m]]}));
 const J=(id,n,a,o)=>({id,n,a,cons:[],files:[],...o});
 const jeunes=[
  J('j1','Enzo R.',15,{et:'t1',al:'Allergie aux arachides',cons:[['Se confie plus facilement en activité qu\'en entretien. Prévenir 10 minutes avant chaque changement.','Nathalie Garnier',now-6*DAY]],files:[['Problématique du jeune','PDF'],['Protocole médical','PDF'],['Ordonnance','Photo']]}),
  J('j2','Inaya B.',14,{et:'t1',cons:[['Peut gérer son inhalateur seule, en présence d\'un adulte.','Nathalie Garnier',now-20*DAY]],files:[['Protocole médical','PDF'],['Ordonnance','PDF']]}),
  J('j3','Mathis L.',16,{et:'t1',files:[['Problématique du jeune','PDF'],['Ordonnance','PDF']]}),J('j4','Fatou N.',13,{et:'t1',files:[['Problématique du jeune','PDF']]}),J('j5','Noé C.',15,{et:'t1',files:[['Ordonnance','Photo']]}),J('j6','Lina T.',17,{et:'t1'}),
  J('j7','Sami K.',16,{sj:'s1',cons:[['Appel à la famille le dimanche à 18 h.','RASP',now-30*DAY]],files:[['Projet de séjour','PDF'],['Ordonnance','PDF'],['Autorisation parentale','PDF']]}),J('j8','Jules M.',15,{sj:'s1',files:[['Projet de séjour','PDF'],['Autorisation parentale','PDF']]}),J('j9','Maya D.',14,{sj:'s2',files:[['Projet de séjour','PDF']]})];
 const TR=(id,j,med,dose,hs,o={})=>({id,j,med,dose,hs,from:now-10*DAY,to:now+20*DAY,ord:1,st:'on',by:'Nathalie Garnier',...o});
 const h=x=>new Date(rd(now+x*HR)).getHours();
 const trt=[TR('q1','j1','Médicament A','1 comprimé',[h(-2),h(5)]),TR('q2','j3','Médicament B','1 gélule après le repas',[h(-1)]),TR('q3','j2','Médicament C','1 bouffée',[h(1)]),TR('q4','j5','Médicament D','Injection',[h(3)],{inf:1}),TR('q5','j7','Médicament E','1 comprimé',[h(2)],{by:'RASP'})];
 const P=(id,q,j,x,o={})=>({id,q,j,h:rd(now+x*HR),hist:[],...o});
 const prises=[P('p1','q1','j1',-2),P('p2','q2','j3',-1),P('p3','q3','j2',1),P('p4','q4','j5',3),P('p5','q1','j1',5),P('p7','q5','j7',2),P('p0','q1','j1',-26,{st:'ok',at:rd(now-26*HR)+4*MIN,by:'Sofia Lamrani'})];
 const trans=[{et:'t1',ed:'e5',j:'j2',k:'Scolarité',x:'Réunion parents-professeurs positive. Souhaite rejoindre la chorale du collège.',at:now-4*HR},{et:'t1',ed:'e3',j:'j3',k:'Quotidien',x:'A préparé le dîner avec le groupe. Coucher à 22 h 15 sans difficulté.',at:now-17*HR},{et:'t1',ed:'e3',j:'j1',k:'Santé',x:'Rendez-vous extérieur confirmé cet après-midi.',at:now-20*HR}];
 const sejours=[
  {id:'s1',n:'Séjour de remobilisation en Savoie',im:'s1',pl:'Chalet Les Marmottes, Savoie',ty:'Collectif',s:at(-32,9),d:60,et:'t2',nb:2,ne:2,team:[['e3','e8'],['e6','e11'],['e1']],rdv:[['j7',at(1,10,30),'Consultation','Cabinet médical du village'],['j8',at(3,14),'Entretien scolaire','Collège de la vallée'],['j7',at(9,9),'Contrôle','Cabinet médical du village']]},
  {id:'s2',n:'Séjour à la ferme',im:'s3',pl:'Ferme des Quatre-Vents, Seine-et-Marne',ty:'Individuel',s:at(24,9),d:40,et:'t5',nb:1,ne:1,team:[['e12'],[]],rdv:[['j9',at(24,9),'Arrivée et installation','Ferme des Quatre-Vents']]},
  {id:'s3',n:'Séjour voile en Bretagne',im:'s2',pl:'Centre nautique, Finistère',ty:'Collectif',s:at(110,8),d:90,et:'t1',nb:4,ne:2,team:[[],[],[],[],[]],rdv:[]}];
 const ORG='Association Les Horizons|Bobigny,Maison des Alizés|Évry,Foyer Pierre-Levée|Meaux,Le Relais des Lilas|Les Lilas,Association Traverse|Argenteuil,Résidence du Moulin|Corbeil,Foyer L\'Escale|Nanterre,Association Rivages|Cergy,Maison du Verger|Rambouillet,Foyer des Deux-Ponts|Melun,Association Boussole|Aulnay,La Maison Ouverte|Antony,Foyer Grand-Large|Poissy,Association Tremplins|Villejuif,Les Ateliers du Lien|Saint-Ouen,Maison Sainte-Lucie|Sèvres'.split(',').map(x=>x.split('|'));
 const wh=['Mme Lefort','M. Kone','Mme Aubry','M. Santos','Mme Diaz','M. Weber','Mme Petitjean'],sts=[1,0,2,3,0,1,4],nts=['Rappeler après les congés','','Rendez-vous sur place','Attend le conseil d\'administration','','Intéressé par les nuits','Première mission en janvier'];
 const pros=ORG.map((p,i)=>({id:'a'+i,n:p[0],city:p[1],who:wh[i]||'',st:sts[i]??0,note:nts[i]||'',nx:now+(i+1)*2*DAY,tel:'01 99 00 20 '+String(i).padStart(2,'0'),on:i<7?1:0}));
 return{v:10,tva:0,sn:{},usr:[{id:'u1',et:'t1',n:'Hugo Lemoine',mail:'hugo.lemoine@demo.fr',s:'ok'}],day:dkey(now),me:null,adm:null,pend:null,num:119,rnum:2041,edus,etabs,tar,missions,bills,inv,jeunes,trt,prises,trans,sejours,pros,alerts:[],frais:[{id:'k1',ed:'e2',x:'Train aller-retour',a:18.4,at:now-2*DAY,s:'wait'}],bil:[{id:'b1',ed:'e4',at:now-3*DAY,s:'ask'}],
  acc:[{id:'x1',n:'Thomas Nguyen',r:'edu',tel:'06 39 98 00 31',mail:'thomas@demo.fr',at:now-5*HR,s:'wait',docs:['hon','id','dip'],u:{fn:'Thomas',ln:'Nguyen',jb:'me',job:PROF.me,city:'Bagnolet',km:20}},{id:'x2',n:'Foyer La Source',r:'et',tel:'01 99 00 10 09',mail:'lasource@demo.fr',at:now-26*HR,s:'wait',u:{n:'Foyer La Source',sur:'La Source',asso:'Association Rivages',ty:'Foyer éducatif',ad:'5 rue des Fontaines',city:'92000 Nanterre',who:'Céline Roy'}}],
  msgs:[{u:'edu:e1',f:'r',x:'Bonjour Moussa, merci pour la nuit de lundi. Le Foyer du Canal vous a demandé pour une mission, je vous ai envoyé la proposition.',at:now-3*HR,rd:0},{u:'edu:e9',f:'u',x:'Bonjour Julie, je suis bloquée dans les transports, j\'arrive au plus vite.',at:now-9*MIN,rd:0}],
  sms:[],notifs:[{to:'edu:e1',t:'Mission proposée',x:'Foyer du Canal, 24 heures',a:'tab:missions',at:now-3*HR},{to:'edu:e1',t:'Pièce bientôt expirée',x:'Justificatif d\'activité, dans 18 jours',a:'go:docs',at:now-22*HR,rd:1},{to:'et:t1',t:'Éducateur confirmé',x:'Moussa Traoré, aujourd\'hui',a:'tab:ehome',at:now-20*HR,rd:1},...['pres','sec'].flatMap(r=>[{to:'st:'+r,t:'Fin de séjour dans 28 jours',x:'Séjour de remobilisation en Savoie',a:'go:sejour|s1',at:now-6*HR},{to:'st:'+r,t:'Urgent : annonce déposée',x:'Foyer du Canal, demain',a:'go:gads',at:now-1*HR},{to:'st:'+r,t:'Début de service non pointé',x:'Elsa Vidal, Résidence Arc-en-Seine',a:'tab:pres',at:now-10*MIN}]),{to:'st:sec',t:'Pièce bientôt expirée',x:'Moussa Traoré, justificatif d\'activité',a:'go:edu|e1',at:now-22*HR}],
  log:[{at:now-10*MIN,w:'Système',x:'Début de service non pointé : Elsa Vidal, Résidence Arc-en-Seine',k:'r'},{at:now-1*HR,w:'Denis Colin',x:'Annonce urgente déposée : Foyer du Canal',k:'o'},{at:now-3*HR,w:'Claire Dubreuil',x:'Début de service : Maison Belle-Étoile',k:'g'},{at:now-4*HR,w:'Karim Benali',x:'Début de service : Foyer du Canal',k:'g'},{at:now-23*HR,w:'Julie Moreau',x:'Heures corrigées : Awa Sarr, 09:12 au lieu de 08:56, badge oublié',k:'o'}]}
}
