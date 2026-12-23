/* Données de démonstration : personnes, établissements et montants inventés */
const DAY=864e5,HR=36e5,MIN=6e4;
const today0=()=>new Date().setHours(0,0,0,0);
const at=(d,h=0,m=0)=>{const x=new Date();x.setHours(h,m,0,0);x.setDate(x.getDate()+d);return+x};
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const JOBS=['Éducateur spécialisé','Éducatrice spécialisée','Moniteur éducateur','Monitrice éducatrice','Accompagnant éducatif et social','Surveillant de nuit','Éducateur sportif'];
const DOCS=[['id','Pièce d\'identité'],['dip','Diplôme'],['hon','Attestation d\'honorabilité'],['rc','Assurance responsabilité civile'],['urs','Attestation de vigilance Urssaf'],['sir','Avis de situation Siren'],['rib','RIB']];
const DISPO={full:['Disponible 24 h/24','D'],day:['En journée','J'],nig:['La nuit','N'],off:['Indisponible','']};
const PSTAT=['À contacter','Contacté','Rendez-vous pris','Proposition envoyée','Partenaire'];
const STAFF={pres:{n:'Samuel Diakité',r:'Président',mail:'president@demo.fr'},sec:{n:'Julie Moreau',r:'Secrétaire',mail:'secretaire@demo.fr'},cpt:{n:'Olivier Caron',r:'Comptable',mail:'comptable@demo.fr'},mut:{n:'Mutuelle Horizon',r:'Mutuelle',mail:'mutuelle@demo.fr'},ass:{n:'Assurances Rivage',r:'Assurance',mail:'assurance@demo.fr'}};
function seed(){
 const now=Date.now(),half=30*MIN,soon=Math.ceil((now+12*MIN)/half)*half,rd=t=>Math.round(t/half)*half,d24=at(new Date().getHours()>=10?0:-1,10);
 const D=(o={})=>{const r={};DOCS.forEach(d=>r[d[0]]={s:'ok',exp:d[0]==='urs'?now+120*DAY:d[0]==='rc'?now+200*DAY:0});Object.entries(o).forEach(([k,v])=>r[k]={...r[k],...v});return r};
 const E=(id,fn,ln,job,av,city,km,tel,x={})=>({id,fn,ln,job,av,city,km,tel,mail:fn.toLowerCase()+'@demo.fr',pw:'demo',since:2021,exp:6,bio:'',docs:D(),base:(x.exp||6)*3+id.length,dis:{},opt:{},nt:{sms:1,push:1,mail:0},siret:'',...x});
 const edus=[
  E('e1','Moussa','Traoré','Éducateur spécialisé','a1','Ivry-sur-Seine',25,'06 39 98 00 12',{exp:9,since:2022,bio:'Adolescents en foyer, médiation par le sport, gestion de crise.',docs:D({urs:{s:'ok',exp:now+18*DAY}}),dis:{[dkey(at(1))]:'day',[dkey(at(3))]:'off',[dkey(at(8))]:'off',[dkey(at(9))]:'off'}}),
  E('e2','Karim','Benali','Éducateur spécialisé','a4','Pantin',20,'06 39 98 00 10',{exp:12,bio:'Protection de l\'enfance, prises en charge individuelles.',opt:{mut:'demande'}}),
  E('e3','Sofia','Lamrani','Monitrice éducatrice','a2','Vitry-sur-Seine',30,'06 39 98 00 11',{exp:4,bio:'Soutien scolaire, ateliers cuisine, petits groupes.',opt:{mut:'demande',ass:'demande'}}),
  E('e4','Claire','Dubreuil','Éducatrice spécialisée','a3','Versailles',35,'06 39 98 00 13',{exp:15,bio:'Fratries, visites médiatisées, travail avec les familles.'}),
  E('e5','Awa','Sarr','Accompagnant éducatif et social','a5','Créteil',15,'06 39 98 00 14',{exp:5,bio:'Autonomie au quotidien, handicap, accompagnement aux soins.'}),
  E('e6','Lucas','Perrin','Moniteur éducateur','a6','Montreuil',20,'06 39 98 00 15',{exp:2,bio:'Séjours, activités de plein air, animation.',docs:D({rc:{s:'exp',exp:now-6*DAY}})}),
  E('e7','Philippe','Roche','Surveillant de nuit','a7','Melun',50,'06 39 98 00 16',{exp:21,bio:'Nuits en foyer, prévention des fugues.'}),
  E('e8','Anita','Menon','Éducatrice spécialisée','a8','Paris 13e',20,'06 39 98 00 17',{exp:8,bio:'Mineurs non accompagnés, anglais et tamoul courants.'}),
  E('e9','Elsa','Vidal','Monitrice éducatrice','a9','Vincennes',25,'06 39 98 00 18',{exp:3,bio:'Ateliers artistiques, petite enfance.',docs:D({hon:{s:'wait'}})}),
  E('e10','Yanis','Ouadah','Éducateur sportif','','Saint-Denis',30,'06 39 98 00 19',{exp:6,bio:'Boxe éducative, sorties, remobilisation.',docs:D({dip:{s:'miss'}})})];
 const T=(id,n,ty,ad,city,im,x,y,who,fct,tel)=>({id,n,ty,ad,city,im,x,y,who,fct,tel,mail:id==='t1'?'tilleuls@demo.fr':id+'@demo.fr',pw:'demo',fav:[],nt:{sms:1,push:1,mail:1}});
 const etabs=[
  T('t1','Foyer Les Tilleuls','Foyer éducatif','14 allée des Tilleuls','94000 Créteil','e4',70,58,'Nathalie Garnier','Directrice','01 99 00 10 01'),
  T('t2','La Passerelle','Maison d\'enfants','8 rue des Ateliers','93100 Montreuil','e3',66,42,'Marc Aubert','Chef de service','01 99 00 10 02'),
  T('t3','Maison Belle-Étoile','Maison d\'enfants','27 rue du Parc','78000 Versailles','e1',17,58,'Inès Fabre','Directrice','01 99 00 10 03'),
  T('t4','Foyer du Canal','Foyer d\'urgence','3 quai des Mariniers','93500 Pantin','e5',57,26,'Denis Colin','Chef de service','01 99 00 10 04'),
  T('t5','Résidence Arc-en-Seine','Semi-autonomie','41 avenue du Port','94400 Vitry-sur-Seine','e2',42,80,'Leïla Haddad','Coordinatrice','01 99 00 10 05'),
  T('t6','Ferme des Quatre-Vents','Lieu de vie','Chemin des Quatre-Vents','77170 Brie-Comte-Robert','e6',84,82,'Paul Mercier','Responsable','01 99 00 10 06')];
 const forfaits=[
  {id:'f1',n:'Journée',h:8,d:'Collectif, en journée',e:165,t:235,s:9},
  {id:'f2',n:'Nuit',h:10,d:'Veille éducative',e:190,t:265,s:21},
  {id:'f3',n:'24 h individuel',h:24,d:'Prise en charge d\'un seul jeune',e:320,t:440,s:10},
  {id:'f4',n:'24 h groupe',h:24,d:'Encadrement d\'un groupe',e:360,t:495,s:10},
  {id:'f5',n:'Demi-journée',h:4,d:'Accompagnement, sortie, rendez-vous',e:90,t:130,s:14},
  {id:'f6',n:'Jour de séjour',h:24,d:'Encadrement en séjour',e:210,t:290,s:8}];
 let k=100;const M=(et,s,f,st,o={})=>{const F=forfaits.find(x=>x.id===f);return{id:'m'+(++k),et,s,e:s+F.h*HR,f,n:f==='f3'?1:6,pe:F.e,pt:F.t,st,c:[],note:'',...o}};
 const done=(et,d,f,ed,o={})=>{const F=forfaits.find(x=>x.id===f),s=at(d,F.s);return M(et,s,f,'done',{ed,in:s-4*MIN,out:s+F.h*HR+3*MIN,hv:'ok',...o})};
 const missions=[
  M('t1',soon,'f1','ok',{ed:'e1',n:6,note:'Relève avec Awa à l\'arrivée. Atelier cuisine prévu dans l\'après-midi, rendez-vous dentiste d\'Enzo à accompagner.'}),
  M('t3',rd(now-3*HR),'f1','on',{ed:'e4',in:rd(now-3*HR)-3*MIN}),
  M('t4',rd(now-4*HR),'f1','on',{ed:'e2',in:rd(now-4*HR)-6*MIN}),
  M('t2',d24,'f4','on',{ed:'e7',n:8,in:d24-4*MIN}),
  M('t5',Math.floor((now-12*MIN)/(15*MIN))*15*MIN,'f1','ok',{ed:'e9',n:4}),
  M('t4',at(2,10),'f3','prop',{to:'e1',note:'Accueil d\'urgence d\'un jeune de 16 ans. Chambre individuelle, présence continue.'}),
  M('t6',at(4,14),'f5','prop',{to:'e1',n:3,note:'Accompagnement de trois jeunes à l\'atelier maraîchage.'}),
  M('t1',at(1,21),'f2','open',{c:['e4','e2'],urg:1,n:7,note:'Remplacement du veilleur. Ronde toutes les deux heures, cahier de nuit à tenir.'}),
  M('t2',at(3,10),'f4','open',{n:8,note:'Week-end, sortie patinoire samedi après-midi.'}),
  M('t3',at(3,9),'f1','open',{re:1,n:5,note:'Mission remise en ligne après une annulation. Aide aux devoirs le matin.'}),
  M('t5',at(6,21),'f2','open',{n:4,note:'Public semi-autonome, 16 à 18 ans.'}),
  M('t1',at(7,9),'f1','val',{n:6,note:'Renfort pour la sortie au musée, départ à 10 h.'}),
  M('t1',at(2,9),'f1','ok',{ed:'e5',n:6}),
  M('t1',at(5,21),'f2','ok',{ed:'e1',n:7,note:'Nuit calme, deux arrivées récentes.'}),
  M('t4',at(1,9),'f1','ok',{ed:'e8'}),M('t2',at(1,9),'f1','ok',{ed:'e6',n:8}),M('t5',at(2,21),'f2','ok',{ed:'e7',n:4}),M('t3',at(4,9),'f1','ok',{ed:'e3'}),
  done('t1',-1,'f1','e3',{hv:'wait',late:0}),done('t1',-2,'f2','e1',{}),done('t3',-4,'f1','e1',{}),
  done('t4',-1,'f1','e8',{hv:'wait'}),done('t2',-3,'f4','e2',{b:'F-118'}),done('t5',-2,'f1','e5',{hv:'ok'}),done('t1',-9,'f1','e1',{b:'F-116'}),done('t2',-11,'f4','e1',{b:'F-116'}),done('t1',-6,'f1','e4',{b:'F-117'}),done('t4',-14,'f3','e4',{b:'F-115'}),done('t1',-16,'f2','e1',{b:'F-112'})];
 const bills=[
  {id:'F-118',ed:'e2',at:now-1*DAY,s:'due',l:[['La Passerelle, 24 h groupe',360]]},
  {id:'F-117',ed:'e4',at:now-4*DAY,s:'due',l:[['Foyer Les Tilleuls, journée',165]]},
  {id:'F-116',ed:'e1',at:now-7*DAY,s:'due',l:[['Foyer Les Tilleuls, journée',165],['La Passerelle, 24 h groupe',360]]},
  {id:'F-115',ed:'e4',at:now-12*DAY,s:'paid',pd:now-8*DAY,l:[['Foyer du Canal, 24 h individuel',320]]},
  {id:'F-112',ed:'e1',at:now-15*DAY,s:'paid',pd:now-11*DAY,l:[['Foyer Les Tilleuls, nuit',190]]}];
 const inv=[
  {id:'R-2042',et:'t1',at:now-2*DAY,due:now+28*DAY,s:'due',l:[['Nuit du '+new Date(at(-2)).toLocaleDateString('fr-FR'),265]]},
  {id:'R-2041',et:'t2',at:now-3*DAY,due:now+27*DAY,s:'due',l:[['24 h groupe',495]]},
  {id:'R-2036',et:'t4',at:now-44*DAY,due:now-14*DAY,s:'due',l:[['24 h individuel, 2 missions',880]]},
  {id:'R-2035',et:'t1',at:now-9*DAY,due:now+21*DAY,s:'due',l:[['Journée',235]]},
  {id:'R-2031',et:'t1',at:now-38*DAY,due:now-8*DAY,s:'paid',pd:now-10*DAY,l:[['Nuit, 3 missions',795]]}];
 const jeunes=[{id:'j1',et:'t1',n:'Enzo R.',a:15,al:'Allergie aux arachides'},{id:'j2',et:'t1',n:'Inaya B.',a:14},{id:'j3',et:'t1',n:'Mathis L.',a:16},{id:'j4',et:'t1',n:'Fatou N.',a:13},{id:'j5',et:'t1',n:'Noé C.',a:15},{id:'j6',et:'t1',n:'Lina T.',a:17}];
 const prises=[{id:'p1',j:'j1',x:'1 comprimé, selon ordonnance',h:rd(now-2*HR)},{id:'p2',j:'j3',x:'1 gélule après le repas',h:rd(now-1*HR)},{id:'p3',j:'j2',x:'Inhalateur, 1 bouffée',h:rd(now+1*HR)},{id:'p4',j:'j1',x:'1 comprimé, selon ordonnance',h:rd(now+5*HR)},{id:'p5',j:'j5',x:'10 ml de sirop',h:rd(now+6*HR)}];
 const trans=[{et:'t1',ed:'e5',j:'j2',k:'Scolarité',x:'Réunion parents-professeurs positive. Inaya souhaite rejoindre la chorale du collège.',at:now-4*HR},{et:'t1',ed:'e3',j:'j3',k:'Quotidien',x:'Mathis a préparé le dîner avec le groupe. Coucher à 22 h 15 sans difficulté.',at:now-17*HR},{et:'t1',ed:'e3',j:'j1',k:'Santé',x:'Douleur dentaire signalée, rendez-vous confirmé cet après-midi.',at:now-20*HR}];
 const sejours=[
  {id:'s1',n:'Séjour neige en Savoie',im:'s1',pl:'Chalet Les Marmottes, Savoie',s:at(12,8),d:6,et:'t2',nb:8,team:[['e1',0,2],['e6',0,5],['e3',3,5]],rdv:[[0,'07:15','Gare de Lyon, hall 1','Rassemblement et appel'],[0,'13:40','Gare d\'arrivée','Navette vers le chalet'],[2,'18:00','Chalet','Relève entre Moussa et Sofia'],[3,'10:00','Cabinet médical','Consultation d\'un jeune'],[5,'16:20','Gare de Lyon','Retour et remise aux référents']],docs:[['Autorisations parentales',6,8],['Fiches sanitaires',8,8],['Ordres de mission',2,3],['Assurance du séjour',1,1]]},
  {id:'s2',n:'Ferme pédagogique',im:'s3',pl:'Ferme des Quatre-Vents, Seine-et-Marne',s:at(24,9),d:3,et:'t5',nb:5,team:[['e8',0,2]],rdv:[[0,'09:00','Résidence Arc-en-Seine','Départ en minibus']],docs:[['Autorisations parentales',1,5],['Fiches sanitaires',2,5],['Ordres de mission',0,2]]},
  {id:'s3',n:'Stage de voile en Bretagne',im:'s2',pl:'Centre nautique, Finistère',s:at(110,8),d:7,et:'t1',nb:7,team:[],rdv:[],docs:[['Autorisations parentales',0,7],['Tests d\'aisance aquatique',0,7]]}];
 const pros=[['Association Les Horizons','Bobigny','Mme Lefort',1,'Rappeler après les congés'],['Maison des Alizés','Évry','M. Kone',0,'Trouvée via l\'annuaire'],['Foyer Pierre-Levée','Meaux','Mme Aubry',2,'Rendez-vous sur place'],['Le Relais des Lilas','Les Lilas','M. Santos',3,'Attend le conseil d\'administration'],['Association Traverse','Argenteuil','Mme Diaz',0,''],['Résidence du Moulin','Corbeil','M. Weber',1,'Intéressé par les nuits'],['Foyer L\'Escale','Nanterre','Mme Petitjean',4,'Première mission en janvier']].map((p,i)=>({id:'a'+i,n:p[0],city:p[1],who:p[2],st:p[3],note:p[4],nx:now+(i+1)*2*DAY,tel:'01 99 00 20 0'+i}));
 return{v:7,day:dkey(now),me:null,adm:null,pend:null,num:119,rnum:2043,edus,etabs,forfaits,missions,bills,inv,jeunes,prises,trans,sejours,pros,
  acc:[{id:'x1',n:'Thomas Nguyen',r:'edu',tel:'06 39 98 00 31',mail:'thomas@demo.fr',at:now-5*HR,s:'wait',u:{fn:'Thomas',ln:'Nguyen',job:'Moniteur éducateur',city:'Bagnolet',km:20}},{id:'x2',n:'Foyer La Source',r:'et',tel:'01 99 00 10 09',mail:'lasource@demo.fr',at:now-26*HR,s:'wait',u:{n:'Foyer La Source',ty:'Foyer éducatif',ad:'5 rue des Fontaines',city:'92000 Nanterre',who:'Céline Roy'}}],
  msgs:[{u:'edu:e1',f:'r',x:'Bonjour Moussa, merci pour la nuit de lundi. Le Foyer du Canal cherche quelqu\'un pour vendredi, je vous ai envoyé la proposition.',at:now-3*HR,rd:0},{u:'et:t1',f:'r',x:'Bonjour Mme Garnier, deux éducateurs sont disponibles pour votre nuit de demain. Vous pouvez choisir dans vos annonces.',at:now-2*HR,rd:0},{u:'edu:e9',f:'u',x:'Bonjour Julie, je suis bloquée dans les transports, j\'arrive au plus vite.',at:now-9*MIN,rd:0}],
  sms:[],notifs:[{to:'edu:e1',t:'Nouvelle mission proposée',x:'Foyer du Canal, 24 h individuel',a:'tab:missions',at:now-3*HR},{to:'edu:e1',t:'Attestation Urssaf à renouveler',x:'Elle expire dans 18 jours',a:'go:docs',at:now-22*HR,rd:1},{to:'et:t1',t:'Deux éducateurs disponibles',x:'Pour votre nuit de demain',a:'tab:eads',at:now-2*HR},{to:'et:t1',t:'Heures à valider',x:'Sofia Lamrani, journée d\'hier',a:'tab:ehome',at:now-14*HR}],
  log:[{at:now-20*MIN,w:'Système',x:'Alerte de retard : Elsa Vidal à la Résidence Arc-en-Seine',k:'r'},{at:now-3*HR,w:'Claire Dubreuil',x:'Arrivée pointée à la Maison Belle-Étoile',k:'g'},{at:now-4*HR,w:'Nathalie Garnier',x:'Nouvelle annonce : journée au Foyer Les Tilleuls',k:'o'},{at:now-5*HR,w:'Karim Benali',x:'Arrivée pointée au Foyer du Canal',k:'g'},{at:now-23*HR,w:'Julie Moreau',x:'Mission remise en ligne : Maison Belle-Étoile',k:'o'}]}
}
