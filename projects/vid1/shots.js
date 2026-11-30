// Раскадровка: ключ = номер фразы (см. phrases.js). Поля шота:
// s сцена · pl план (w общий, m средний, c крупный, o через плечо, l низкий) · f фокус · u актёры
// m настроение · g жест · r реакции · n неон-числа · b пузыри · th мысль · tag подпись · ti заголовок
// fx эффекты · cr толпа · cam движение · tr переход · ins вставка · at/mv позиции/ходьба · prop предмет
const O={};const o=(k,x)=>{O[k]=x;};
const NOTE=(...l)=>({type:'note',lines:l});
const NOTEX=(...l)=>({type:'note',lines:l,cross:true});
const CNT=(from,to,label,x={})=>Object.assign({type:'counter',from,to,label,dur:1.8},x);
const MSG=(title,msgs,mode='chat')=>({type:'phone',mode,title,msgs});

// ============ 1. КАФЕ: холодное открытие (0–41 с) ============
o(0,{pl:'w',u:['hero','bar','guy','yoga'],at:{hero:[-3.6,6.1]},mv:{hero:[-1.2,5.4]},m:{hero:'worry',bar:'shock',guy:'shock',yoga:'shock'},cr:9,cam:'push',prop:{guy:'book',yoga:'phone'}});
o(1,{pl:'m',f:'yoga',u:['hero','yoga','guy','bar'],m:{hero:'worry',yoga:'wow',guy:'shock',bar:'shock'},cam:'panR'});
o(2,{pl:'c',f:'hero',m:{hero:'wow'},cam:'push',tag:['PALE BLUE','hero',160,-70]});
o(3,{ins:CNT(0,612,'REPUTATION',{dur:1.9})});
o(4,{pl:'m',f:'bar',u:['bar','hero'],m:{bar:'worry',hero:'worry'},g:{bar:'coffee'},cam:'push'});
o(5,{pl:'c',f:'bar',m:{bar:'sad'},cam:'push'});
o(7,{pl:'c',f:'bar',u:['bar','hero'],m:{bar:[[0,'disgust'],[1.3,'sad']]},b:[['bar',2,6,"I thought it'd be higher."]],cam:'pull'});
o(8,{pl:'m',f:'hero',u:['hero','bar'],m:{hero:'worry'},g:{hero:'think'},cam:'push'});
o(9,{pl:'m',f:'bar',u:['bar','hero','guy'],n:{bar:'740'},m:{bar:'smug'},cam:'panR'});
o(10,{pl:'m',f:'guy',u:['guy','hero'],n:{guy:'505'},m:{guy:'tired'},prop:{guy:'book'},cam:'push'});
o(11,{pl:'m',f:'yoga',u:['yoga','hero'],m:{yoga:'angry'},g:{yoga:'phone'},prop:{yoga:'phone'},cam:'panL'});
o(12,{pl:'c',f:'yoga',n:{yoga:'880'},m:{yoga:'wow'},cam:'push'});
o(13,{pl:'w',u:['hero','bar','guy','yoga'],n:{bar:'740',guy:'505',yoga:'880'},m:{hero:'shock',bar:'smug',guy:'tired',yoga:'wow'},cr:8,cam:'pull',tag:['SCOREBOARD','hero',140,-230]});
o(14,{ins:MSG('NEWS ALERT',[[.2,'ALERT: starting this morning','them'],[.9,'every person on earth','them'],[1.6,'has a visible reputation score','them']]),cam:'push'});
o(15,{ins:{type:'tv',title:'EVERYONE HAS A NUMBER',ticker:'BREAKING: every person on earth now has a visible reputation score',channel:'NEWS 6',live:true},cam:'push'});
o(16,{s:'street',pl:'w',u:['hero','wom1','man1','oldlady'],n:{wom1:'455',man1:'703',oldlady:'812'},m:{hero:'wow',wom1:'joy',man1:'smug',oldlady:'joy'},cam:'pull'});
o(17,{ins:CNT(598,612,'LIVE REPUTATION',{dur:2.2}),cam:'push'});
o(18,{pl:'c',f:'hero',m:{hero:'worry'},th:['What do they think of me?','hero'],cam:'push'});
o(19,{ins:NOTEX('WHAT YOU SAY'),cam:'push'});
o(20,{ins:NOTE('WHAT THEY','REALLY THINK'),cam:'push'});

// ============ 2. ПРЕДЫСТОРИЯ: через две недели (59–86 с) ============
o(21,{s:'hall',pl:'w',tr:'whip',ti:'TWO WEEKS LATER',u:['hero','graham','ruiz'],n:{graham:'962',ruiz:'340'},cr:26,m:{hero:'fear',graham:'smug',ruiz:'tired'},cam:'pull'});
o(22,{pl:'w',u:['hero','graham'],cr:44,n:{graham:'962'},m:{hero:'fear'},cam:'pull',tag:['600 PEOPLE','hero',150,-260]});
o(23,{pl:'m',f:'hero',u:['hero','graham'],m:{hero:'angry'},g:{hero:'point'},n:{hero:'612'},cam:'push'});
o(24,{pl:'m',f:'graham',u:['graham','hero'],n:{graham:'962'},m:{graham:'smug'},g:{graham:'hugOpen'},cam:'panL',cr:20});
o(25,{ins:CNT(612,200,'YOUR NUMBER',{dur:2.4,prefix:''}),cam:'push'});
o(26,{pl:'c',f:'hero',n:{hero:[[.1,1.1,'180'],[1.2,2.5,'170']]},m:{hero:'fear'},cam:'pull'});
o(27,{pl:'w',u:['hero','ruiz','graham'],n:{ruiz:'340'},m:{ruiz:'tired',hero:'worry'},cr:30,cam:'panR'});
o(28,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},cam:'push'});
o(29,{ins:NOTE('REMEMBER','THE NUMBER'),cam:'push'});
o(30,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'sad'},cam:'push'});
o(31,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'tired',hero:'worry'},cam:'pull'});

// ============ 3. ДЕНЬ 1: правила (86–105 с) ============
o(33,{s:'bedroom',tr:'flash',pl:'m',f:'hero',ti:'DAY 1',m:{hero:'wow'},g:{hero:'phone'},prop:{hero:'phone'},cam:'push'});
o(34,{ins:{type:'timeline',from:'0',marks:[[.05,'0','#e5262d'],[.95,'1000','#46e08a']],span:[.05,.95],spanLabel:'0 – 1000'},cam:'push'});
o(35,{ins:CNT(500,700,'IT RISES',{dur:1.9}),cam:'push'});
o(36,{ins:CNT(700,420,'IT DROPS',{dur:2.3}),cam:'push'});
o(37,{pl:'c',f:'hero',m:{hero:'tired'},th:["It moves so slowly",'hero'],cam:'push'});
o(38,{ins:NOTE("IT CAN'T BE FAKED"),cam:'push'});

// ============ 4. УЛИЦА: утро наблюдений (105–135 с) ============
o(39,{s:'street',pl:'w',u:['hero','wom1','man1','oldlady'],n:{wom1:'455',man1:'703',oldlady:'812'},m:{hero:'wow'},cam:'pull'});
o(40,{pl:'m',f:'hero',u:['hero','dentist'],mv:{dentist:[.9,5.8]},at:{dentist:[3,6.2]},m:{hero:'wow',dentist:'joy'},cam:'push'});
o(41,{pl:'c',f:'dentist',u:['dentist','hero'],n:{dentist:'890'},m:{dentist:'joy'},cam:'push'});
o(42,{pl:'m',f:'landlord',u:['landlord','hero'],m:{landlord:'joy'},g:{landlord:'wave'},cam:'panL'});
o(43,{pl:'w',u:['hero','landlord','cop'],n:{hero:false,landlord:[[.1,1.7,'310']],cop:[[1.9,3.5,'700']]},m:{landlord:'joy',cop:'smug'},cam:'panR'});
o(44,{pl:'m',f:'yeller',u:['yeller','hero'],n:{yeller:'150'},m:{yeller:'angry'},g:{yeller:'fists'},r:{yeller:[[.8,'jump']]},cam:'push'});
o(45,{pl:'m',f:'boy',u:['boy','wom1','hero'],at:{wom1:[1.6,7.4],boy:[.7,7.6]},m:{boy:'joy',wom1:'joy'},g:{wom1:'pocket'},cam:'pull'});
o(46,{pl:'c',f:'boy',n:{boy:'1000'},m:{boy:'wow'},cam:'push'});
o('47',{pl:'m',f:'boy',u:['boy','wom1'],m:{boy:'joy'},g:{boy:'wave'},cam:'push'});
o('47b',{s:'bath',pl:'c',f:'hero',m:{hero:'worry'},cam:'push'});

// ============ 5. ЗЕРКАЛО и МАМА (136–170 с) ============
o(48,{pl:'c',f:'hero',n:{hero:'612'},m:{hero:'shy'},cam:'push'});
o(49,{pl:'c',f:'hero',m:{hero:'shy'},th:['I forgot the birthday...','hero'],cam:'pull'});
o(50,{ins:NOTEX("FRIEND'S BIRTHDAY"),cam:'push'});
o(51,{pl:'m',f:'hero',m:{hero:'disgust'},th:['That joke was mean...','hero'],cam:'push'});
o(52,{ins:MSG('',[],'call'),cam:'push'});
o('53',{pl:'c',f:'hero',m:{hero:'worry'},cam:'push'});
o('53b',{s:'kitchen',pl:'m',f:'mom',m:{mom:'worry'},g:{mom:'coffee'},cam:'push'});
o(54,{pl:'c',f:'mom',u:['mom','hero'],m:{mom:'worry'},cam:'push'});
o(56,{pl:'m',f:'mom',u:['mom','hero'],m:{mom:'joy',hero:'sad'},b:[['mom',0,1,"It's fine.",55],['mom',2,4,"You'll go up."]],cam:'push'});
o('57',{pl:'c',f:'hero',u:['hero','mom'],m:{hero:'worry'},b:[['hero',0,1,"What's yours?"]],cam:'push'});
o('57b',{pl:'m',f:'mom',u:['mom','hero'],n:{mom:'840',hero:'612'},m:{mom:'joy',hero:'worry'},cam:'pull'});
o(58,{pl:'c',f:'mom',m:{mom:'wink'},b:[['mom',0,2,"Don't be jealous."]],cam:'push'});
o(59,{pl:'c',f:'hero',m:{hero:'smug'},g:{hero:'shrug'},cam:'push'});

// ============ 6. ДЕНЬ 3: все играют (171–195 с) ============
o(60,{s:'street',pl:'w',ti:'DAY 3',u:['hero','wom1','man1','oldlady'],n:{wom1:'470',man1:'715',oldlady:'830'},m:{hero:'wow'},cam:'pull'});
o(61,{pl:'m',f:'hero',u:['hero','man1'],m:{hero:'smug'},g:{hero:'think'},cam:'push'});
o(62,{pl:'c',f:'hero',m:{hero:'wow'},th:['I would do anything to raise it','hero'],cam:'push'});
o(63,{pl:'w',u:['man1','wom1','hero'],at:{man1:[-1.9,5.6],wom1:[-3.6,6.4]},mv:{wom1:[-.2,6]},g:{man1:'hugOpen'},m:{man1:'joy',wom1:'joy',hero:'wow'},n:{man1:'715'},cam:'panR'});
o(64,{pl:'m',f:'wom1',u:['wom1','man1'],g:{wom1:'thumbsUp',man1:'clap'},m:{wom1:'love',man1:'joy'},fx:[[.6,'hearts',{target:'wom1'}]],cam:'push'});
o(65,{pl:'w',u:['man1','oldlady','hero'],mv:{man1:[-.2,5.4],oldlady:[.1,5.6]},at:{man1:[-3.4,5.5],oldlady:[-2.8,5.7]},g:{man1:'flex'},m:{man1:'smug',oldlady:'joy'},cam:'track'});
o(66,{pl:'w',u:['man1','oldlady','hero'],cr:18,m:{man1:'smug',hero:'worry'},cam:'pull'});
o(67,{pl:'w',u:['man1','oldlady','wom1','hero'],g:{man1:'clap',oldlady:'clap',wom1:'clap'},m:{man1:'joy',oldlady:'joy',wom1:'joy',hero:'worry'},cr:14,fx:[[.5,'sparkles']],cam:'pull'});

// ============ 7. ИССЛЕДОВАНИЕ: глаза (194–228 с) ============
o(68,{ins:NOTE('A REAL','STUDY'),cam:'push'});
o(69,{s:'office',pl:'m',f:'emp',u:['emp','man1'],g:{emp:'coffee'},m:{emp:'joy',man1:'tired'},cam:'push'});
o(70,{pl:'m',f:'emp',u:['emp','man1'],tag:['HONESTY BOX','emp',120,-220],m:{emp:'smug'},cam:'panR'});
o(71,{ins:NOTE('WEEK 1:','FLOWERS'),cam:'push'});
o(72,{ins:NOTE('WEEK 2:','A PAIR OF EYES'),cam:'push'});
o(73,{pl:'c',f:'man1',u:['man1','emp'],m:{man1:'shock'},g:{man1:'money'},prop:{man1:'money'},cam:'push'});
o(74,{pl:'m',f:'man1',u:['man1','emp'],m:{man1:'worry'},g:{man1:'money'},prop:{man1:'money'},fx:[[.8,'moneyPop',{target:'man1'}]],cam:'push'});
o(75,{ins:CNT(100,300,'PAID, %',{dur:2.0}),cam:'push'});
o(76,{pl:'c',f:'emp',m:{emp:'fear'},cam:'pull'});
o(77,{pl:'c',f:'hero',u:['hero','emp'],m:{hero:'wow'},th:['The number is a pair of eyes','hero'],cam:'push'});
o(78,{pl:'w',s:'street',u:['hero','wom1','man1','oldlady','farmer'],n:{wom1:'470',man1:'715',oldlady:'830',farmer:'650'},m:{hero:'worry'},cr:10,cam:'pull'});
o(79,{pl:'m',f:'hero',m:{hero:'joy'},g:{hero:'wave'},cam:'push'});
o(80,{pl:'w',u:['hero','wom1','man1','oldlady'],n:{wom1:'480',man1:'720',oldlady:'835'},m:{hero:'joy',wom1:'joy',man1:'joy',oldlady:'joy'},fx:[[.8,'sparkles']],cam:'pan'});
o(81,{pl:'m',f:'man1',u:['man1','farmer'],at:{man1:[-.6,5.6],farmer:[1.6,5.8]},g:{man1:'money'},prop:{man1:'money'},n:{hero:false,man1:[[.2,1.8,'715'],[1.9,3.4,'722']]},m:{man1:'smug',farmer:'joy'},cam:'push'});

// ============ 8. ЧИСЛА ≠ ЛЮДИ (238–280 с) ============
o(82,{pl:'c',f:'hero',m:{hero:'worry'},cam:'push'});
o(83,{pl:'c',f:'hero',m:{hero:'shock'},fx:[[.4,'question',{target:'hero'}]],cam:'push'});
o(84,{s:'living',pl:'m',f:'landlord',u:['landlord','hero'],m:{landlord:'joy'},g:{landlord:'wave'},n:{hero:false},cam:'push'});
o(85,{pl:'m',f:'landlord',u:['landlord','hero'],n:{hero:false,landlord:'310'},m:{landlord:'joy',hero:'wow'},g:{landlord:'cheer'},cam:'pull'});
o(86,{pl:'c',f:'landlord',u:['landlord','hero'],m:{landlord:'wink'},g:{landlord:'thumbsUp'},n:{hero:false,landlord:'310'},cam:'push'});
o('86b',{s:'ceo',pl:'m',f:'boss',u:['boss','hero'],m:{boss:'smug'},cam:'push'});
o(87,{pl:'m',f:'boss',u:['boss','emp'],m:{boss:[[0,'angry'],[2.2,'cry']],emp:'fear'},g:{boss:'point'},r:{boss:[[2.3,'slump']]},cam:'push'});
o(88,{pl:'c',f:'boss',m:{boss:'cry'},n:{boss:[[1.8,3.2,'870']],hero:false},cam:'push'});
o(89,{pl:'w',u:['boss','emp','hero'],g:{emp:'clap',boss:'cheer'},m:{boss:'laugh',emp:'joy',hero:'worry'},n:{boss:'870'},cam:'pull'});
o(90,{ins:NOTE('FREE','DOUGHNUTS'),cam:'push'});
o(91,{pl:'m',f:'emp',u:['emp','boss'],n:{boss:'870',hero:false},m:{emp:'love',boss:'smug'},fx:[[.5,'hearts',{target:'emp'}]],cam:'push'});
o(92,{ins:NOTE('REPUTATION'),cam:'push'});
o(93,{ins:NOTE('≠','CHARACTER'),cam:'push'});
o(94,{pl:'c',f:'hero',m:{hero:'worry'},th:['What people believe','hero'],cam:'push'});
o(95,{pl:'m',f:'boss',u:['boss','hero'],n:{boss:'870',hero:false},m:{boss:'evil'},g:{boss:'money'},prop:{boss:'money'},fx:[[.3,'billRain']],cam:'pull'});

// ============ 9. ДЖОНА (280–300 с) ============
o(96,{s:'park',pl:'w',u:['hero','jonah'],n:{jonah:'540'},m:{jonah:'worry',hero:'worry'},g:{jonah:'think'},tag:['JONAH','jonah',110,-210],cam:'pull'});
o(97,{pl:'c',f:'jonah',u:['jonah','hero'],m:{jonah:'smug'},b:[['jonah',0,3,"It's a popularity contest."]],cam:'push'});
o(98,{pl:'m',f:'jonah',u:['jonah','hero'],m:{jonah:'smug'},b:[['jonah',2,5,"That's all it is."]],cam:'panR'});
o(99,{pl:'m',f:'jonah',u:['jonah','hero'],m:{jonah:'angry'},g:{jonah:'point'},b:[['jonah',0,7,'Those who talk the loudest get the highest score.']],cam:'push'});
o(100,{pl:'c',f:'hero',m:{hero:'worry'},th:['Maybe...','hero'],cam:'push'});
o(101,{pl:'m',f:'jonah',u:['jonah','hero'],m:{jonah:'sad'},b:[['jonah',0,6,'The people who tell the truth? Nobody likes them.']],cam:'pull'});
o(102,{pl:'c',f:'hero',m:{hero:[[0,'laugh'],[1.4,'worry']]},cam:'push'});

// ============ 10. ДЕНЬ 9: Грэм Коул (300–355 с) ============
o(103,{s:'hall',pl:'w',ti:'DAY 9',u:['hero','graham'],n:{graham:'962'},cr:26,m:{hero:'wow',graham:'joy'},cam:'pull'});
o(104,{ins:{type:'map',dots:30,label:'MILBROOK'},cam:'push'});
o(105,{pl:'m',f:'graham',u:['graham'],n:{graham:'962'},m:{graham:'smug'},tag:['GRAHAM COLE','graham',140,-230],cam:'push'});
o(106,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'love'},cam:'push'});
o(107,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'joy'},fx:[[.5,'sparkles',{target:'graham'}]],cam:'pull'});
o(108,{pl:'m',f:'graham',u:['graham','hero'],n:{graham:'962'},m:{graham:'joy'},g:{graham:'hugOpen'},cam:'push'});
o(109,{ins:NOTE('NEW COMMUNITY','CLINIC'),cam:'push'});
o(110,{ins:NOTE('FREE CARE','FOR EVERYONE'),cam:'push'});
o(111,{ins:CNT(0,5000,'DONATIONS',{prefix:'$',icon:'money',dur:2.2}),cam:'push'});
o(112,{pl:'w',u:['hero','graham','oldlady','farmer'],cr:24,m:{hero:'worry',oldlady:'joy',farmer:'joy'},g:{oldlady:'money',farmer:'money'},prop:{oldlady:'money',farmer:'money'},fx:[[.6,'moneyPop',{target:'farmer'}]],cam:'panL'});
o(113,{pl:'m',f:'oldlady',u:['oldlady','farmer'],g:{oldlady:'money'},prop:{oldlady:'money'},m:{oldlady:'joy'},n:{hero:false},cam:'push'});
o(114,{pl:'m',f:'graham',u:['graham'],n:{graham:'962'},m:{graham:'smug'},b:[['graham',2,7,'And we all get something back.']],cam:'push'});
o(115,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'smug'},cam:'push'});
o(116,{pl:'w',u:['graham','hero','odette'],n:{graham:'962'},cr:28,m:{graham:'smug',hero:'worry'},tag:['HIGHEST IN TOWN','graham',160,-260],cam:'panR'});
o(117,{pl:'m',f:'odette',u:['odette','hero'],at:{odette:[-.2,7.2]},m:{odette:'joy'},cam:'push'});
o(118,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'joy'},fx:[[.6,'sparkles',{target:'odette'}]],cam:'push'});
o(119,{pl:'w',u:['wom1','oldlady','man1','hero'],cr:20,m:{wom1:'cry',oldlady:'cry',man1:'sad',hero:'worry'},n:{hero:false},cam:'pull'});
o(120,{pl:'m',f:'oldlady',u:['oldlady','farmer'],g:{oldlady:'money',farmer:'money'},prop:{oldlady:'money',farmer:'money'},m:{oldlady:'sad',farmer:'joy'},n:{hero:false},fx:[[.5,'moneyPop',{target:'oldlady'}]],cam:'push'});
o(121,{pl:'m',f:'wom1',u:['wom1','hero'],m:{wom1:'sad'},g:{wom1:'money'},cam:'push'});
o(122,{pl:'c',f:'wom1',m:{wom1:'cry'},tag:['WEDDING RING','wom1',120,-130],cam:'push'});
o(123,{pl:'c',f:'hero',m:{hero:'sad'},th:['A lump in my throat','hero'],cam:'push'});

// ============ 11. ДОКТОР РУИС (355–424 с) ============
o(124,{pl:'m',f:'ruiz',u:['ruiz','hero'],m:{ruiz:'tired'},g:{ruiz:'wave'},cam:'push'});
o(125,{pl:'c',f:'ruiz',m:{ruiz:'tired'},tag:['DR. TERESA RUIZ','ruiz',140,-210],cam:'push'});
o(126,{ins:NOTE('THE ONLY CLINIC','IN TOWN'),cam:'push'});
o(127,{ins:CNT(0,22,'YEARS',{dur:1.6}),cam:'push'});
o(128,{pl:'m',f:'ruiz',u:['ruiz','hero'],m:{ruiz:'sad'},cam:'pull'});
o(129,{pl:'c',f:'ruiz',m:{ruiz:'tired'},cam:'push',camera:{move:'push',follow:'ruiz',zoom:[1.7,2.3],pan:[[0,120],[0,-60]],bgBlur:3}});
o(130,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'angry'},b:[['ruiz',1,4,'I have some questions.']],cam:'push'});
o(131,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'worry'},b:[['ruiz',2,4,'About the budget.']],cam:'push'});
o(132,{pl:'w',u:['hero','ruiz','graham'],cr:40,n:{ruiz:'340'},m:{hero:'worry',ruiz:'tired',graham:'smug'},cam:'pull'});
o(133,{pl:'m',f:'man1',u:['man1','wom1'],m:{man1:'disgust',wom1:'disgust'},n:{hero:false},cam:'panL'});
o(134,{pl:'m',f:'wom1',u:['wom1','man1'],m:{wom1:'disgust'},b:[['wom1',0,2,'Here she goes again.']],n:{hero:false},cam:'push'});
o(135,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'angry'},b:[['ruiz',3,6,'Where is the building?']],cam:'push'});
o(137,{pl:'m',f:'ruiz',u:['ruiz','graham'],n:{ruiz:'340'},m:{ruiz:'angry',graham:'smug'},b:[['ruiz',0,2,"Who's the contractor?",136],['ruiz',0,14,'Why is the money going to a bank in a state where you don\'t live?',137]],cam:'push'});
o(138,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'smug'},cam:'push'});
o(139,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'sad'},b:[['graham',4,4,'Teresa...']],cam:'pull'});
o(140,{pl:'m',f:'graham',u:['graham','ruiz'],n:{graham:'962'},m:{graham:'sad'},g:{graham:'shrug'},b:[['graham',2,9,"I understand. You're afraid we'll take your patients."]],cam:'push'});
o(141,{pl:'w',u:['hero','ruiz','man1','wom1','boss'],cr:34,m:{man1:'laugh',wom1:'laugh',boss:'laugh',ruiz:'sad',hero:'shock'},n:{ruiz:'340'},cam:'pull'});
o(142,{pl:'c',f:'ruiz',n:{ruiz:[[.1,1.6,'340'],[1.7,3.0,'331']]},m:{ruiz:'sad'},cam:'push'});
o(143,{pl:'c',f:'ruiz',n:{ruiz:'326'},m:{ruiz:'sad'},r:{ruiz:[[.9,'slump']]},cam:'push'});
o(144,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'326'},m:{ruiz:'sad',hero:'worry'},cam:'pull'});
o(145,{pl:'c',f:'hero',m:{hero:'worry'},cam:'push'});
o(146,{pl:'c',f:'ruiz',n:{ruiz:'326'},m:{ruiz:'tired'},r:{ruiz:[[1.2,'nod']]},cam:'push'});
o(147,{pl:'c',f:'ruiz',n:{ruiz:'326'},m:{ruiz:'joy'},r:{ruiz:[[.5,'nod']]},cam:'hold'});
o(148,{pl:'c',f:'hero',m:{hero:'love'},cam:'pull'});

// ============ 12. НОЧЬ: Мэдофф (424–511 с) ============
o(149,{s:'nightbed',pl:'m',f:'hero',m:{hero:'worry'},g:{hero:'think'},cam:'push'});
o(150,{pl:'c',f:'hero',m:{hero:'worry'},th:['The way the room reacted','hero'],cam:'push'});
o(151,{s:'hall',pl:'w',u:['hero','ruiz','graham'],cr:34,n:{ruiz:'340',hero:false},m:{ruiz:'sad'},cam:'pull'});
o(152,{pl:'m',f:'ruiz',u:['ruiz'],n:{ruiz:'340'},m:{ruiz:'sad'},cr:20,cam:'push'});
o(153,{ins:MSG('Search',[[.3,'biggest frauds in history','me'],[1.3,'Bernie Madoff','them']]),cam:'push'});
o(154,{s:'nightbed',pl:'c',f:'hero',m:{hero:'wow'},g:{hero:'phone'},prop:{hero:'phone'},cam:'push'});
o(155,{ins:{type:'tv',title:'BERNIE MADOFF',ticker:'ONE OF THE MOST RESPECTED MEN ON WALL STREET',channel:'ARCHIVE',live:false},cam:'push'});
o(156,{ins:NOTE('MOST RESPECTED','ON WALL STREET'),cam:'push'});
o(157,{pl:'c',f:'hero',m:{hero:'shock'},g:{hero:'phone'},prop:{hero:'phone'},cam:'push'});
o(158,{ins:MSG('Charity',[[.2,'Thank you, Bernie!','them'],[.9,'You are a saint','them']]),cam:'push'});
o(159,{pl:'m',f:'hero',m:{hero:'worry'},th:['Everyone trusted him','hero'],cam:'push'});
o(160,{ins:MSG('Friends',[[.2,"Bernie's a good guy",'them'],[1.0,'Totally trustworthy','them']]),cam:'push'});
o(161,{ins:NOTEX('THE FUND'),cam:'push'});
o(162,{ins:{type:'timeline',from:'DAY 1',marks:[[.05,'FIRST DAY','#3a8af0'],[.95,'LAST DAY','#e5262d']],span:[.05,.95],spanLabel:'ALL A LIE'},cam:'push'});
o(163,{ins:{type:'tv',title:'FUND COLLAPSES',ticker:'BREAKING: investment fund collapses',channel:'NEWS 6',live:true},cam:'push'});
o(164,{pl:'c',f:'hero',m:{hero:'shock'},g:{hero:'phone'},prop:{hero:'phone'},cam:'push'});
o(165,{ins:CNT(0,65000000000,'FRAUD',{prefix:'$',icon:'money',dur:2.1}),cam:'push'});
o(166,{pl:'c',f:'hero',m:{hero:'worry'},cam:'push'});
o(167,{ins:NOTEX('STRANGERS'),cam:'push'});
o(168,{pl:'m',f:'hero',m:{hero:'sad'},th:['He robbed his friends','hero'],cam:'push'});
o(169,{pl:'c',f:'hero',m:{hero:'sad'},cam:'pull'});
o(170,{ins:NOTE('REPUTATION','≠ SIDE EFFECT'),cam:'push'});
o(171,{ins:NOTE('REPUTATION =','THE ENGINE'),cam:'push'});
o(172,{pl:'c',f:'hero',m:{hero:'wow'},fx:[[.6,'bulb',{target:'hero'}]],cam:'push'});
o(173,{ins:NOTE('THE OLDEST TRICK','IS NOT A LIE'),cam:'push'});
o(174,{pl:'c',f:'hero',m:{hero:'shock'},fx:[[.3,'zoomPunch',{target:'hero'}]],cam:'punch'});
o(175,{pl:'m',f:'hero',m:{hero:'worry'},g:{hero:'phone'},prop:{hero:'phone'},cam:'push'});
o(176,{pl:'c',f:'hero',n:{hero:'612'},m:{hero:'worry'},camera:{move:'push',follow:'hero',zoom:[2.3,2.7],bgBlur:4,pan:[[0,160],[0,160]]}});
o(177,{pl:'c',f:'hero',n:{hero:'612'},m:{hero:'sad'},cam:'push'});
o(178,{s:'clinic',pl:'c',f:'ruiz',u:['ruiz'],n:{ruiz:'340'},m:{ruiz:'tired'},cam:'push'});
o(179,{ins:NOTE('3:00 AM'),cam:'push'});
o(180,{s:'nightbed',pl:'m',f:'hero',m:{hero:'tired'},g:{hero:'book'},prop:{hero:'book'},cam:'push'});
o(181,{ins:NOTE('CHECK THE NUMBERS,','NOT THE NUMBER'),cam:'push'});

// ============ 13. ДЕНЬ 12: расследование (511–588 с) ============
o(182,{s:'bank',pl:'m',f:'hero',u:['hero','teller'],ti:'DAY 12',m:{hero:'worry',teller:'tired'},cam:'push'});
o(183,{ins:MSG('',[],'call'),cam:'push'});
o(184,{pl:'w',u:['hero','teller'],m:{hero:'worry',teller:'tired'},g:{hero:'phone'},cam:'pull'});
o(185,{pl:'c',f:'teller',m:{teller:'angry'},cam:'push'});
o(186,{s:'clinic',pl:'m',f:'ruiz',u:['ruiz','hero'],m:{ruiz:'tired',hero:'worry'},cam:'push'});
o(187,{pl:'m',f:'ruiz',u:['ruiz','hero'],m:{ruiz:'joy',hero:'wow'},g:{ruiz:'money'},prop:{ruiz:'book'},cam:'panR'});
o(189,{pl:'c',f:'ruiz',m:{ruiz:'tired'},prop:{ruiz:'book'},cam:'push'});
o(190,{ins:NOTE('REGISTRATIONS','PROPERTY RECORD'),cam:'push'});
o(191,{pl:'m',f:'ruiz',u:['ruiz','hero'],tag:['P.O. BOX','ruiz',150,-230],m:{ruiz:'worry',hero:'shock'},cam:'push'});
o(192,{ins:NOTE('CONTRACTOR:','DOES NOT EXIST'),cam:'push'});
o(193,{pl:'c',f:'hero',m:{hero:'shock'},g:{hero:'book'},prop:{hero:'book'},cam:'push'});
o(194,{ins:MSG('Transfers',[[.2,'$50,000 → account A','them'],[1.0,'account A → account B','them']]),cam:'push'});
o(195,{pl:'w',u:['ruiz','hero'],m:{ruiz:'worry',hero:'shock'},g:{ruiz:'point'},cam:'pull'});
o(196,{ins:{type:'map',dots:6,label:'6 COUNTIES'},cam:'push'});
o(197,{pl:'c',f:'hero',m:{hero:'shock'},th:['Six clinics. None real.','hero'],cam:'push'});
o(199,{pl:'m',f:'ruiz',u:['ruiz','hero'],m:{ruiz:'tired'},r:{ruiz:[[.8,'lean']]},cam:'push'});
o(200,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'sad'},b:[['ruiz',0,7,"I've been saying it for weeks. Nobody listens."]],cam:'push'});
o(201,{pl:'m',f:'hero',u:['hero','ruiz'],m:{hero:'worry',ruiz:'laugh'},b:[['hero',0,1,'Why not?']],cam:'push'});
o(202,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:[[0,'laugh'],[1.2,'tired']]},b:[['ruiz',5,8,'Look at my number.']],cam:'pull'});
o(203,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},b:[['ruiz',0,1,"It's 340."]],cam:'push'});
o(204,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'smug'},b:[['ruiz',0,5,'Do you know how I got it?']],cam:'panL'});
o(205,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'sad'},b:[['ruiz',2,4,'For 22 years...']],cam:'push'});
o(206,{pl:'m',f:'ruiz',u:['ruiz'],n:{ruiz:'340'},m:{ruiz:'angry'},g:{ruiz:'point'},b:[['ruiz',0,10,"I've told people the truth. That their cholesterol is too high."]],cam:'push'});
o(207,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},b:[['ruiz',0,5,'That their drinking is killing them.']],cam:'pull'});
o(208,{pl:'m',f:'ruiz',u:['ruiz'],n:{ruiz:'340'},m:{ruiz:'worry'},b:[['ruiz',0,7,'That their husband needs to see a specialist.']],cam:'push'});
o(209,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},b:[['ruiz',0,6,'And soon. Nobody wants to hear that.']],cam:'push'});
o(210,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'sad'},b:[['ruiz',0,7,'And nobody forgives the person who said it.']],cam:'push'});
o(211,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'sad'},b:[['ruiz',0,7,"I've learned that being honest and being liked"]],cam:'push'});
o(212,{ins:NOTE('BEING HONEST','≠ BEING LIKED'),cam:'push'});
o(213,{pl:'c',f:'hero',m:{hero:'fear'},r:{hero:[[.4,'tremble']]},cam:'push'});
o(214,{pl:'c',f:'hero',m:{hero:'fear'},b:[['hero',0,6,'What happens if I say it out loud?']],cam:'push'});
o(215,{ins:CNT(612,300,'YOUR NUMBER',{dur:1.3}),cam:'push'});
o(216,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},b:[['ruiz',2,5,'A lot. Maybe forever.']],cam:'pull'});

// ============ 14. ДЕНЬ 14: ратуша (599–740 с) ============
o(217,{s:'hall',pl:'w',tr:null,ti:'DAY 14',u:['hero','graham'],cr:40,n:{graham:'962'},m:{hero:'fear',graham:'joy'},cam:'pull'});
o(218,{pl:'w',u:['hero','graham','jonah','mom'],cr:46,n:{graham:'962'},m:{hero:'fear',graham:'joy'},tag:['600 PEOPLE','graham',150,-250],cam:'push'});
o(219,{pl:'m',f:'graham',u:['graham'],n:{graham:'962'},m:{graham:'joy'},fx:[[.6,'sparkles',{target:'graham'}]],cam:'push'});
o(220,{ins:CNT(0,85000,'DONATIONS',{prefix:'$',icon:'money',dur:2.4}),cam:'push'});
o(221,{pl:'m',f:'wom1',u:['wom1','oldlady'],g:{wom1:'hug',oldlady:'money'},prop:{oldlady:'money'},m:{wom1:'joy',oldlady:'joy'},n:{hero:false},cam:'panR'});
o(222,{ins:NOTE('CHECK','$20,000'),cam:'push'});
o(223,{pl:'c',f:'hero',m:{hero:'fear'},r:{hero:[[.3,'jump']]},cam:'push'});
o(224,{pl:'c',f:'hero',m:{hero:'fear'},g:{hero:'book'},prop:{hero:'book'},cam:'push'});
o(225,{pl:'m',f:'hero',u:['hero','graham'],m:{hero:'fear'},b:[['hero',0,1,'Mr. Cole...']],prop:{hero:'book'},cam:'push'});
o(226,{pl:'c',f:'hero',m:{hero:'fear'},b:[['hero',0,3,"There's no clinic."]],cam:'push'});
o(227,{pl:'m',f:'hero',u:['hero','graham'],m:{hero:'angry',graham:'worry'},b:[['hero',0,7,"There's no contractor. There's no building."]],cam:'push'});
o(228,{ins:{type:'map',dots:6,label:'6 OTHER TOWNS'},cam:'push'});
o(229,{pl:'w',u:['hero','graham'],cr:46,m:{hero:'fear',graham:'worry'},cam:'pull'});
o(230,{pl:'c',f:'hero',n:{hero:'612'},m:{hero:'fear'},fx:[[.5,'shake']],cam:'push'});
o(231,{pl:'c',f:'hero',n:{hero:[[.1,.8,'612'],[.9,1.5,'580'],[1.6,2.5,'540']]},m:{hero:'fear'},cam:'punch'});
o(232,{pl:'c',f:'hero',n:{hero:'480'},m:{hero:'sad'},cam:'push'});
o(233,{pl:'w',u:['hero','wom1','man1'],cr:30,n:{hero:'480'},m:{hero:'sad',wom1:'disgust',man1:'disgust'},r:{hero:[[.6,'slump']]},cam:'pull'});
o(234,{pl:'c',f:'wom1',m:{wom1:'sad'},n:{hero:false},cam:'push'});
o(235,{pl:'c',f:'wom1',m:{wom1:'angry'},n:{hero:false},cam:'push'});
o(236,{pl:'m',f:'wom1',u:['wom1','man1'],m:{wom1:'angry'},b:[['wom1',0,2,'How dare you?']],n:{hero:false},cam:'push'});
o(237,{pl:'c',f:'man1',m:{man1:'disgust'},b:[['man1',1,7,'I thought you were better than this.']],n:{hero:false},cam:'push'});
o(238,{pl:'m',f:'jonah',u:['jonah','hero'],at:{jonah:[1.4,5.6]},n:{jonah:'540'},m:{jonah:'sad',hero:'sad'},cam:'pull'});
o(239,{pl:'c',f:'mom',u:['mom','hero'],at:{mom:[1.5,5.6]},m:{mom:'sad'},n:{hero:false},cam:'push'});
o(240,{pl:'c',f:'hero',n:{hero:'420'},m:{hero:'sad'},r:{hero:[[.6,'slump']]},cam:'push'});
o(241,{pl:'c',f:'hero',n:{hero:[[.1,1.0,'380'],[1.1,2.2,'290']]},m:{hero:'cry'},cam:'punch'});
o(242,{pl:'m',f:'graham',u:['graham','hero'],n:{graham:'962'},m:{graham:'sad'},g:{graham:'shrug'},cam:'push'});
o(243,{pl:'m',f:'graham',u:['graham'],n:{graham:'962'},m:{graham:'sad'},g:{graham:'hugOpen'},b:[['graham',0,2,'I forgive him.'],['graham',5,9,"He's young. He doesn't understand."]],cam:'push'});
o(244,{pl:'w',u:['wom1','man1','oldlady','hero'],cr:30,g:{wom1:'clap',man1:'clap',oldlady:'clap'},m:{wom1:'joy',man1:'smug',oldlady:'joy',hero:'sad'},n:{hero:'290'},cam:'pull'});
o(245,{pl:'c',f:'hero',n:{hero:'290'},m:{hero:'fear'},g:{hero:'book'},prop:{hero:'book'},b:[['hero',8,10,"It's right here."]],cam:'push'});
o(246,{pl:'m',f:'hero',u:['hero','graham'],n:{hero:'290'},m:{hero:'worry'},prop:{hero:'book'},b:[['hero',2,9,"Please, just read it. Don't look at me."]],cam:'push'});
o(247,{pl:'c',f:'hero',n:{hero:'290'},m:{hero:'worry'},prop:{hero:'book'},b:[['hero',0,7,"Don't look at him. Look at the papers."]],cam:'push'});
o(248,{pl:'c',f:'hero',n:{hero:[[.1,2.0,'290'],[2.1,3.0,'510']]},m:{hero:'fear'},fx:[[.2,'timer']],cam:'push'});
o(249,{pl:'c',f:'hero',n:{hero:[[.1,1.2,'240'],[1.3,2.5,'210'],[2.6,4.0,'190']]},m:{hero:'cry'},cam:'pull'});
o(250,{pl:'w',u:['hero','odette'],at:{odette:[0,14]},cr:36,n:{hero:'190',odette:'998'},m:{hero:'sad',odette:'joy'},b:[['odette',7,9,'Can I see?']],cam:'pull'});
o(251,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'love'},cam:'push'});
o(252,{pl:'m',f:'odette',u:['odette'],at:{odette:[0,10]},n:{odette:'998'},m:{odette:'joy'},tag:['84 YEARS OLD','odette',130,-230],cam:'push'});
o(253,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'joy'},fx:[[.5,'godRays']],cam:'push'});
o(254,{pl:'w',u:['odette','hero'],at:{odette:[-.2,14]},mv:{odette:[-.4,6.6]},n:{odette:'998',hero:'190'},m:{odette:'joy',hero:'sad'},cr:34,cam:'track'});
o(255,{pl:'m',f:'odette',u:['odette','hero'],at:{odette:[.4,5.6],hero:[-1.4,5.2]},n:{odette:'998',hero:false},m:{odette:'joy',hero:'worry'},prop:{odette:'book'},g:{odette:'book'},cam:'push'});
o(256,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'worry'},prop:{odette:'book'},g:{odette:'book'},cam:'push'});
o(257,{pl:'w',u:['odette','hero'],cr:40,n:{odette:'998',hero:'190'},m:{odette:'worry',hero:'worry'},cam:'pull'});
o(258,{ins:CNT(0,3,'MINUTES OF SILENCE',{dur:1.3}),cam:'push'});
o(259,{pl:'w',u:['hero','graham','odette'],cr:46,m:{hero:'worry',graham:'worry',odette:'tired'},n:{hero:'190'},cam:'hold'});
o(260,{pl:'m',f:'odette',u:['odette'],n:{odette:'998'},m:{odette:'sad'},prop:{odette:'book'},cam:'push'});
o(261,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'angry'},cam:'push'});
o(262,{pl:'c',f:'odette',n:{odette:'998'},m:{odette:'angry'},b:[['odette',3,4,'Young man.'],['odette',0,2,"Where's the building?",263]],cam:'push'});
o(264,{pl:'c',f:'graham',n:{graham:'962'},m:{graham:'fear'},cam:'push'});
o(265,{pl:'m',f:'graham',u:['graham','odette'],n:{graham:'962'},m:{graham:'shock'},cam:'pull'});
o(266,{pl:'c',f:'graham',n:{graham:[[.1,.9,'962'],[1.0,1.7,'700'],[1.8,2.5,'400']]},m:{graham:'fear'},cam:'punch'});
o(267,{pl:'c',f:'graham',n:{graham:'150'},m:{graham:'shock'},fx:[[.3,'dizzy',{target:'graham'}]],cam:'push'});
o(268,{ins:CNT(962,20,'MELTING',{dur:1.4}),cam:'push'});
o(269,{pl:'w',u:['wom1','man1','oldlady','hero','graham'],cr:44,m:{wom1:'fear',man1:'fear',oldlady:'fear',hero:'shock',graham:'shock'},fx:[[.1,'alarm',{dur:1.6}]],n:{hero:'190',graham:'0'},cam:'pull'});
o(270,{pl:'c',f:'wom1',m:{wom1:'cry'},r:{wom1:[[1.4,'slump']]},n:{hero:false},cam:'push'});
o(271,{pl:'c',f:'graham',n:{graham:'0'},m:{graham:'shock'},cam:'hold'});
o(272,{pl:'m',f:'graham',u:['graham'],n:{graham:'0'},m:{graham:'sad'},g:{graham:'shrug'},cam:'push'});
o(273,{pl:'w',u:['graham','cop','hero'],at:{cop:[-2.4,12],graham:[1.6,7.6]},mv:{cop:[-.4,8.2]},n:{graham:'0',hero:false},m:{graham:'sad',cop:'smug',hero:'worry'},cr:20,cam:'panR'});
o(274,{pl:'c',f:'graham',n:{graham:'0'},m:{graham:'sad'},pose:{graham:'sit'},cam:'push'});
o(275,{pl:'c',f:'graham',n:{graham:'0'},m:{graham:[[0,'smug'],[1.4,'sad']]},r:{graham:[[1.5,'slump']]},cam:'pull'});

// ============ 15. НОЧЬ у ратуши (775–860 с) ============
o(276,{s:'night',pl:'w',u:['hero'],at:{hero:[-3.4,5.6]},mv:{hero:[-1.3,5.2]},n:{hero:'187'},m:{hero:'sad'},cam:'push'});
o(277,{pl:'m',f:'hero',n:{hero:'187'},m:{hero:'sad'},cam:'push'});
o(278,{pl:'c',f:'hero',n:{hero:'187'},m:{hero:'sad'},cam:'push'});
o(279,{pl:'c',f:'hero',n:{hero:'187'},m:{hero:'sad'},th:['What did I lose?','hero'],cam:'pull'});
o(280,{pl:'m',f:'hero',u:['hero','ruiz'],at:{ruiz:[3.4,6.2]},mv:{ruiz:[1.2,5.6]},n:{hero:'187'},m:{hero:'worry',ruiz:'tired'},cam:'push'});
o(281,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{hero:'187'},m:{ruiz:'smug'},b:[['ruiz',1,2,'Nice work.']],cam:'push'});
o(282,{pl:'c',f:'ruiz',m:{ruiz:'smug'},n:{hero:false},cam:'push'});
o(283,{pl:'m',f:'ruiz',u:['ruiz','hero'],g:{ruiz:'coffee'},prop:{ruiz:'coffee'},n:{hero:'187'},m:{ruiz:'joy'},cam:'panL'});
o(284,{pl:'m',f:'hero',u:['hero','ruiz'],g:{hero:'coffee',ruiz:'coffee'},prop:{hero:'coffee',ruiz:'coffee'},n:{hero:'187'},m:{hero:'wow',ruiz:'joy'},cam:'push'});
o(285,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'joy'},r:{ruiz:[[1.2,'nod']]},cam:'push'});
o(286,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{hero:'187'},m:{ruiz:'smug'},b:[['ruiz',0,0,'187.'],['ruiz',3,3,'Welcome.']],cam:'pull'});
o(287,{pl:'c',f:'hero',n:{hero:'187'},m:{hero:'worry'},b:[['hero',0,5,'Does it ever go back up?']],cam:'push'});
o(288,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'tired'},b:[['ruiz',0,0,'Slowly.'],['ruiz',3,5,'Some of it...']],cam:'push'});
o(289,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'joy'},b:[['ruiz',0,8,'People forget. Some of them remember the truth.']],cam:'panR'});
o(290,{pl:'c',f:'hero',n:{hero:'187'},m:{hero:'worry'},b:[['hero',2,6,'Does it still bother you?']],cam:'push'});
o(291,{pl:'c',f:'ruiz',m:{ruiz:'joy'},n:{hero:false},cam:'push'});
o(292,{pl:'m',f:'hero',u:['hero','ruiz'],n:{hero:'187',ruiz:'340'},m:{hero:'wow',ruiz:'joy'},cam:'pull'});
o(293,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'joy'},cam:'push'});
o(294,{pl:'c',f:'ruiz',n:{ruiz:'340'},m:{ruiz:'smug'},b:[['ruiz',0,6,'I stopped looking at mine years ago.']],cam:'push'});
o(295,{pl:'m',f:'ruiz',u:['ruiz','hero'],n:{ruiz:'340'},m:{ruiz:'joy'},b:[['ruiz',2,10,"It tells you what people think, not what's true."]],cam:'push'});
o(296,{ins:NOTE('WHAT PEOPLE THINK','≠ WHAT IS TRUE'),cam:'push'});
o(297,{pl:'c',f:'hero',n:{hero:'187'},m:{hero:'joy'},g:{hero:'coffee'},prop:{hero:'coffee'},cam:'push'});
o(298,{pl:'w',u:['hero','ruiz'],n:{hero:'187',ruiz:'340'},m:{hero:'joy',ruiz:'joy'},cam:'pull'});
o(299,{pl:'w',u:['hero','ruiz','wom1','man1'],at:{wom1:[3.4,6.8],man1:[-3.6,6.6]},mv:{wom1:[1.9,6.8],man1:[-2.2,6.6]},n:{hero:'187',ruiz:'340'},m:{hero:'joy',wom1:'tired',man1:'tired'},cam:'panL'});
o(300,{pl:'m',f:'man1',u:['man1','wom1','hero'],mv:{man1:[-.2,6.2]},at:{man1:[-2.8,6.2]},n:{hero:'187'},m:{man1:'tired',wom1:'tired'},cam:'track'});
o(301,{pl:'c',f:'wom1',m:{wom1:'shy'},n:{hero:false},cam:'push'});
o(302,{pl:'m',f:'farmer',u:['farmer','hero'],at:{farmer:[2.6,5.6]},n:{farmer:'455',hero:'187'},m:{farmer:'joy',hero:'worry'},cam:'push'});
o(303,{pl:'c',f:'farmer',m:{farmer:'joy'},g:{farmer:'salute'},n:{hero:false},cam:'push'});
o(304,{pl:'c',f:'hero',n:{hero:[[.1,1.1,'187'],[1.2,2.4,'188']]},m:{hero:'wow'},camera:{move:'push',follow:'hero',zoom:[2.1,2.6],bgBlur:4}});
o(305,{pl:'c',f:'hero',n:{hero:'188'},m:{hero:'joy'},cam:'push'});
o(306,{pl:'c',f:'hero',n:{hero:'188'},m:{hero:'laugh'},fx:[[.5,'sparkles',{target:'hero'}]],cam:'pull'});

// ============ 16. ФИНАЛ: вопрос зрителю и закольцовка (861–879 с) ============
o(307,{pl:'c',f:'hero',n:{hero:'188'},m:{hero:'smug'},cam:'push'});
o(308,{pl:'m',f:'hero',n:{hero:'188'},m:{hero:'worry'},fx:[[.4,'question',{target:'hero'}]],cam:'push'});
o(309,{ins:CNT(0,950,'NO ONE QUESTIONS IT',{dur:2.4}),cam:'push'});
o(310,{ins:CNT(0,340,'THE ONE WHO TELLS THE TRUTH',{dur:2.2}),cam:'push'});
o(311,{ins:MSG('COMMENTS',[[.2,'340. Always 340.','them'],[.9,"950... I'm sorry",'them'],[1.7,'Where is the building??','them']]),cam:'push'});
o(312,{s:'cafe',pl:'w',u:['hero','bar','guy','yoga'],at:{hero:[-3.6,6.1]},mv:{hero:[-1.2,5.4]},cr:9,n:{hero:'188',bar:'740',guy:'505',yoga:'880'},m:{hero:'joy',bar:'joy',guy:'joy',yoga:'joy'},prop:{guy:'book',yoga:'phone'},cam:'pull'});

module.exports=O;
