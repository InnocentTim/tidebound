/* ================= POTIONS, the lists: herbs, ten potions, bombs and bait that glows. How it works is in brew.js ================= */
IT('redcap','Redcap','🍄',18,'brew','Under the trees of the Old Forest and on Lost Isle');
IT('bluecap','Bluecap','🍄',30,'brew','In quiet corners of the Grotto, from B2');
IT('fennel','Sea Fennel','🌿',14,'brew','Near the beach on your island and on Lost Isle');
IT('moonfl','Moonflower','🌸',55,'brew','In the Old Forest, only after 6pm');
IT('kelp','Kelp','🌿',10,'brew','Washed up on every beach. Sometimes in a crab pot');
IT('driftroot','Driftroot','🌱',24,'brew','Between the rocks of the Quarry');
/* need: one of each. secs: how long it works. once: one a day */
const POTIONS={
  pheal:{n:'Healing Potion',e:'❤️',need:['redcap','aloe','kelp'],d:'Gives back half of your health'},
  penergy:{n:'Energy Potion',e:'⚡',need:['fennel','sunfruit','kelp'],d:'Gives back 60% of your energy'},
  pstr:{n:'Strength Potion',e:'💪',need:['redcap','pepper','driftroot'],secs:180,d:'15% more damage'},
  pstone:{n:'Stone Skin Potion',e:'🗿',need:['driftroot','bluecap','shell'],secs:180,d:'25% less damage taken'},
  pspeed:{n:'Swift Potion',e:'👟',need:['fennel','redcap','wing'],secs:300,d:'Walk 20% faster'},
  pluck:{n:'Lucky Potion',e:'🍀',need:['moonfl','fennel','coral'],secs:300,d:'30% chance of double from monsters, trees and rock'},
  pfish:{n:'Angler Potion',e:'🎣',need:['kelp','moonfl','gel'],secs:300,d:'Fish bite sooner, rare and big ones more often, and the line holds more'},
  pmine:{n:'Miner Potion',e:'⛏️',need:['bluecap','driftroot','coal'],secs:300,d:'Your pick hits harder, and every ore gives one more'},
  pnight:{n:'Night Eye Potion',e:'👁️',need:['moonfl','bluecap','lantern'],secs:300,d:'See much farther in the dark, and see what hides there'},
  plife:{n:'Phoenix Potion',e:'🔥',need:['moonfl','redcap','amber'],once:1,d:'If you fall today, you stand up again with half your health. One a day, and never in the Sunken Temple'}
};
const POTSELL={pheal:90,penergy:75,pstr:130,pstone:85,pspeed:65,pluck:115,pfish:95,pmine:80,pnight:235,plife:260};
for(const k in POTIONS)IT(k,POTIONS[k].n,POTIONS[k].e,POTSELL[k],'brew','Brew it in a cauldron');
IT('bomb','Bomb','💣',22,'brew','Make it at a cauldron');IT('bigbomb','Reef Bomb','💣',205,'brew','Make it at a cauldron');IT('gbait','Glowing Bait','🪱',18,'brew','Make it at a cauldron');
/* what may go into the cauldron when you try something out */
const BREWIN=['redcap','bluecap','fennel','moonfl','kelp','driftroot','sunfruit','aloe','pepper','gel','shell','wing','coral','coal','amber','lantern'];
const BREWMAKE=[['bomb',2,{coal:3,stone:4,resin:1},'Breaks rock and ore around it and hurts monsters. Step back in time!'],['bigbomb',1,{febar:1,coal:6,embers:2},'Reaches much farther, hits twice as hard, and breaks ore that is one step too hard for your pick.'],['gbait',2,{bait:2,kelp:1},'Twice as much in a crab pot.']];
const HERBMS=15*60000,HERBS={home:[['fennel',4,'edge'],['kelp',3,'shore']],lost:[['fennel',4,'edge'],['kelp',4,'shore'],['redcap',2,'in']],wood:[['redcap',6,'in'],['moonfl',4,'in'],['fennel',2,'edge']],quarry:[['driftroot',5,'in']]};
addDeco({cauldron:{n:'Cauldron',cat:'mach',p:140,b:6,block:1,aw:50,ah:65,vars:3,brew:1,glow:['255,170,90',80,-14]}});
