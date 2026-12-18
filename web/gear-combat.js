function equipCombat(){
 for(const u of units){
 const g=gearMods(u),profile=combatProfile(u.id);u.armored=g.armor>0;
 if(profile.role==='Atirador'){
  u.crit+=profile.crit-.15;
  u.manaGain+=profile.energy-19;
 }
 u.speed=(g.speed+(u.speedBonus||0))*profile.speed*(u.avenger?.speed||1);
 u.armor+=g.armor+profile.armor;
 u.mr+=g.mr+profile.mr;
 u.dodge=Math.min(.85,u.dodge+g.dodge);u.crit+=g.crit;u.manaLimit=roster[u.id].energyCost;u.mana=Math.min(u.manaLimit,g.mana+(u.openingMana||0));u.manaGain+=has(u,16)?8:0;u.manaGain*=u.avenger?.energy||1;
 if(u.summon){u.mana=40;u.manaGain=16;u.armor=u.mr=sentinelLevels[u.grade-1][1]}
 u.swings=0;u.stacks=0;u.nextPulse=1;
 if(has(u,43)){u.atk*=1.1;u.ap*=1.1;u.leech+=.1}
 if(has(u,27))u.mark=3;
 }
 for(const u of units){
 if(u.partnerShield&&units.some(v=>v!==u&&v.side===u.side&&v.id!==u.id&&v.partnerShield)){
  u.shield+=Math.round(u.max*u.partnerShield);
 }
 const row=units.filter(v=>v.side===u.side&&Math.floor(v.pos/7)===Math.floor(u.pos/7));
 for(const v of row){const d=dist(v.pos,u.pos);if(has(u,19)&&d<=2){v.shield+=180;v.until=8}
 if(d<=1){if(has(u,11))v.speed+=.2;if(has(u,28))v.spellGuard=true;if(has(u,38))v.ap+=30}}
 const foes=units.filter(v=>v.side!==u.side);
 if(has(u,22))for(const v of foes)if(v.pos%7===6-u.pos%7)v.manaLimit+=35;
 if(has(u,26)){const v=foes.slice().sort((a,b)=>dist(a.pos,69-u.pos)-dist(b.pos,69-u.pos))[0];if(v)v.stun=Math.max(v.stun,5)}
 }
 if(units.some(u=>u.shield>0||u.spellGuard))sfx45('barrier');
 for(const u of units)if(has(u,44))u.mana=u.manaLimit;
}
function titan(u){if(!has(u,21)||u.stacks>=25)return;u.stacks++;u.atk+=2*(1+(u.intellect||0));u.ap+=2;if(u.stacks===25){u.armor+=25;u.mr+=25}}
function gearPulse(u){
 if(u.hp<=0)return;
 if(has(u,37)&&elapsed<15)u.stun=0;
 // O relógio da queimadura começa no impacto, independente do segundo da partida.
 if(u.burnSource){
  while(u.burnNext<=Math.min(elapsed,u.burnUntil)+1e-8&&u.hp>0){
   u.burnNext++;
   hit(u.burnSource,u,15,true,false,true);
  }
  if(elapsed>=u.burnUntil)u.burnSource=null;
  if(u.hp<=0)return;
 }
 if(elapsed<(u.nextPulse??Infinity))return;
 const sec=Math.floor(elapsed);u.nextPulse=sec+1;
 if(has(u,34)&&sec%4===0)u.ap+=25;
 if(has(u,29)&&sec%5===0)for(const v of units)if(v.side===u.side&&v.hp>0&&dist(u.pos,v.pos)<=1)healUnit(v,v.max*.12);
}
function gearStartAttack(u,t,foes){
 u.swings++;if(has(u,32))u.speed+=.06;titan(u);
 if(has(u,36)){const v=foes.find(v=>v!==t&&v.hp>0&&dist(t.pos,v.pos)<=2);if(v)attackEffect(u,v,false,[],()=>basicHit(u,v,.75,true))}
 if(has(u,41)&&u.swings%3===0)for(const v of foes.filter(v=>v.hp>0).slice(0,3)){sfx45('electric');fx('beam',u.pos,v.pos,'#80dcff');hit(u,v,45,true,false,true)}
}
function gearAfterHit(a,b,d,magic,basic,proc,critical){
 if(critical&&has(a,40))b.shredded=true;
 if(!proc)titan(b);
 if(d&&magic&&!proc&&has(a,12)){const friend=units.filter(v=>v.side===a.side&&v.hp>0).sort((v,w)=>v.hp-w.hp)[0];if(friend)healUnit(friend,d*.2,false);if(a.hp>0)healUnit(a,d*.2,false)}
 if(d&&!magic&&has(a,13)&&a.hp>0)healUnit(a,d*.2,false);
 if(d&&!basic&&!proc&&has(a,25)){
  if(!b.burnSource||elapsed>b.burnUntil)b.burnNext=elapsed+1;
  b.burnSource=a;b.burnUntil=elapsed+4;
 }
 if(b.hp>0&&b.hp<b.max*.4&&has(b,13)&&!b.symUsed){b.symUsed=true;sfx45('barrier');if(!b.shield)b.shieldSkill=null;b.shield+=b.max*.25;b.until=elapsed+5}
 uniqueSurvival45(b);
 if(b.hp<=0&&has(b,10)&&!b.revived){b.revived=true;sfx45('revive');b.hp=Math.min(400,b.max);fx('area',b.pos,b.pos,'#ffcc72')}
 if(b.hp<=0&&!b.summon&&!b.decoy&&!b.phoenixRevived){
  const jean=units.find(u=>u.side===b.side&&u!==b&&u.hp>0&&isPhoenix(u)&&(u.revivesUsed||0)<3);
  if(jean){jean.revivesUsed=(jean.revivesUsed||0)+1;b.phoenixRevived=true;sfx45('revive');b.hp=Math.ceil(b.max*.5);b.stun=0;b.burnUntil=-1;fx('label',b.pos,b.pos,'#ffb454','Renascimento');fx('area',b.pos,b.pos,'#ff9c3b')}
 }
 if(b.hp<=0&&has(b,27)&&!b.decoy){b.decoy=true;b.id=33;b.gear=[];b.hp=b.max=250;b.atk=0;b.ap=0;b.mark=elapsed+8;b.cd=60;b.stun=elapsed+60}
}
function gearCast(u){
 if(u.solarPower&&(u.solarCasts||0)<3){
  u.solarCasts=(u.solarCasts||0)+1;u.ap+=u.solarPower;
 }
 for(const v of units)if(v.side!==u.side&&v.hp>0&&has(v,31)&&dist(u.pos,v.pos)<=2){fx('beam',v.pos,u.pos,'#93daff');hit(v,u,50,true,false,true)}
}

