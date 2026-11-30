// Персонажи и сцены ролика «What if everyone could see your reputation number»
// Герой — Тёма (красное худи, рюкзак) — сквозной образ. Над головой каждого — неон-число репутации.
const CH={
 hero:'tema',
 bar:{age:25,fig:'girl',hair:'pony',hairCol:'#5a3220',outfit:'apron',top:'#d9d2c4',pants:'#2b2b35',shoe:'#e8e8e8'},
 guy:{age:47,fig:'chubby',hair:'balding',hairCol:'#6b6b6b',outfit:'sweater',top:'#4b6a8a',pants:'#3a3a40',acc:'glasses+mustache'},
 yoga:{age:28,fig:'slim',hair:'pony',hairCol:'#1d1d22',outfit:'tracksuit',top:'#8e44ad',pants:'#2c2c3a',shoe:'#f2f2f2'},
 dentist:{age:52,fig:'boy',hair:'balding',hairCol:'#8a8a8a',outfit:'labcoat',top:'#f1f4f7',pants:'#3b4a60',acc:'glasses'},
 landlord:{age:56,fig:'chubby',hair:'quiff',hairCol:'#4a3a2a',outfit:'cardigan',top:'#a37b45',pants:'#4a4038',acc:'mustache'},
 cop:{age:38,fig:'muscle',hair:'police',outfit:'police',acc:'sunglasses'},
 yeller:{age:44,fig:'chubby',hair:'bald',outfit:'tee',top:'#b53b3b',pants:'#3d4a60',acc:'stubble'},
 boy:'сэм',
 mom:'мама_темы',
 jonah:{age:19,fig:'boy',hair:'messy',hairCol:'#1d1d1d',outfit:'varsity',top:'#2a4d8f',pants:'#2b2b35',shoe:'#f2f2f2'},
 graham:{age:60,fig:'slim',shape:'oval',hair:'quiff',hairCol:'#cfd3d8',outfit:'suit',top:'#1f3a5f',pants:'#1f3a5f',acc:''},
 ruiz:{age:54,fig:'girl',shape:'round',hair:'bob',hairCol:'#3b2f2a',outfit:'coat',top:'#7b6a58',pants:'#4a4540',acc:'glasses'},
 odette:{age:84,fig:'girl',hair:'bun2',hairCol:'#e6e6ea',outfit:'cardigan',top:'#9b6bb3',pants:'#5a4a5a',cane:true,acc:'glasses'},
 boss:{age:50,fig:'chubby',hair:'quiff',hairCol:'#2a2a2e',outfit:'suit',top:'#5a1f2a',pants:'#2b2b33',acc:'goatee'},
 farmer:{age:68,fig:'boy',hair:'fedora',hairCol:'#6b5a3a',outfit:'overall',top:'#7a5a2a',pants:'#3d4f6a',acc:'mustache'},
 teller:{age:44,fig:'girl',hair:'bun2',hairCol:'#4a3a2a',outfit:'shirt',top:'#6f8fb0',pants:'#2b2b35',acc:'glasses'},
 wom1:{age:36,fig:'girl',hair:'long',hairCol:'#7a4a2a',outfit:'dress',top:'#c0506a'},
 man1:{age:30,fig:'boy',hair:'cap',hairCol:'#2a2a2a',outfit:'hoodie2',top:'#3a7a5a',pants:'#2b2b35'},
 oldlady:{age:76,fig:'girl',hair:'bun2',hairCol:'#d8d8dc',outfit:'cardigan',top:'#7a9a8a',pants:'#5a4a5a',cane:true},
 emp:{age:33,fig:'girl',hair:'pixie',hairCol:'#3a2a1a',outfit:'shirt',top:'#e8e0d0',pants:'#2b2b35'},
};
// Цвет неон-числа по значению репутации
const nc=v=>{v=+String(v).replace(/\D/g,'');return v>=800?'#46e08a':v>=500?'#8fd0ff':v>=300?'#ffb84a':'#ff4a4a';};
// Сцены: набор актёров с позициями (X,Z) и локация
const SC={
 cafe:{set:'cafeInside',def:['hero','bar'],at:{hero:[-1.2,5.4],bar:[1.5,6.3],guy:[3.1,6.0],yoga:[-3.2,6.1]},flip:{bar:true,guy:true}},
 street:{set:'streetDay',def:['hero'],at:{hero:[-.7,5],dentist:[1.7,6],landlord:[-2.5,6.4],cop:[3,6.7],yeller:[-3.6,7],boy:[.9,7.6],wom1:[2.2,5.2],man1:[-2,5.3],oldlady:[1.6,5.4],farmer:[2.6,6]},flip:{dentist:true,cop:true,boy:true,wom1:true,oldlady:true,farmer:true}},
 bedroom:{set:'bedroom',def:['hero'],at:{hero:[-.4,5.2],mom:[1.7,5.8]},flip:{mom:true}},
 nightbed:{set:'bedroom',def:['hero'],at:{hero:[-.4,5.2]},flip:{}},
 bath:{set:'bathroom',def:['hero'],at:{hero:[-.2,5]},flip:{}},
 kitchen:{set:'kitchen',def:['hero','mom'],at:{hero:[-1.2,5.2],mom:[1.3,5.6]},flip:{mom:true}},
 office:{set:'office',def:['hero'],at:{hero:[-1.2,5.2],emp:[1.5,5.8],man1:[-3,6.2]},flip:{emp:true}},
 living:{set:'livingRoom',def:['hero','landlord'],at:{hero:[-1.6,5.4],landlord:[1.2,5.8]},flip:{landlord:true}},
 ceo:{set:'ceoOffice',def:['hero','boss'],at:{hero:[-1.7,5.2],boss:[1.3,5.9],emp:[3.2,6.2]},flip:{boss:true,emp:true}},
 park:{set:'parkSunset',def:['hero','jonah'],at:{hero:[-1.2,5.2],jonah:[1.1,5.5]},flip:{jonah:true}},
 hall:{set:'assembly',def:['hero'],at:{hero:[-1.6,4.6],graham:[1.4,8.8,{Y:0}],ruiz:[-2.6,7.4],odette:[0,13],jonah:[-3.2,6.4],mom:[2.6,6.2]},flip:{graham:false}},
 clinic:{set:'nurseRoom',def:['hero','ruiz'],at:{hero:[-1.3,5.2],ruiz:[1.3,5.6]},flip:{ruiz:true}},
 bank:{set:'bank',def:['hero','teller'],at:{hero:[-1.2,5.2],teller:[1.5,6.4]},flip:{teller:true}},
 night:{set:'cityNight',def:['hero','ruiz'],at:{hero:[-1.1,5.2],ruiz:[1.2,5.5],farmer:[3.2,6.6]},flip:{ruiz:true,farmer:true}},
};
module.exports={CH,SC,nc};
