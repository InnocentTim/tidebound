/* ================= MUSIC: original 8-bit tracks (WebAudio chiptune sequencer) ================= */
const MUS={on:store.get('tb_music',true),track:null,gain:null,nextT:0,step:0,tempoMul:1,vol:0.22};
function nf(n){const m=n.match(/^([A-G])(#|b)?(\d)$/);if(!m)return 0;const base={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*Math.pow(2,((+m[3]+1)*12+base-69)/12);}
function parseLine(bars){const toks=bars.join(' ').split(/\s+/).filter(Boolean),map={};for(let i=0;i<toks.length;i++){const t=toks[i];if(t==='-'||t==='.')continue;let len=1;while(toks[i+len]==='-')len++;(map[i]=map[i]||[]).push({f:nf(t),len});}return{map,len:toks.length};}
/* All three melodies are original compositions for Tidebound. */
const TRACKS={
  day:{name:'Sunfruit Shuffle',bpm:112,
    lead:["D5 - B4 - G4 - . B4 D5 - E5 D5 B4 - . .","C5 - E5 - G5 - E5 - C5 - . D5 E5 - . .","F#5 - E5 - D5 - A4 - . A4 D5 - F#5 - E5 -","D5 - - - B4 - G4 - . . G4 A4 B4 - . .",
          "G5 - E5 - B4 - E5 - G5 - A5 G5 E5 - . .","E5 - C5 - G4 - C5 - E5 - G5 - E5 - D5 -","F#5 - A5 - F#5 - D5 - E5 - F#5 E5 D5 - A4 -","G5 - - - D5 - B4 - G4 - - - . . . ."],
    bass:["G2 . . D3 . . G2 . G2 . . D3 . . B2 .","C3 . . G2 . . C3 . C3 . . G2 . . E2 .","D3 . . A2 . . D3 . D3 . . A2 . . F#2 .","G2 . . D3 . . G2 . G2 . . D3 . . G2 .",
          "E2 . . B2 . . E2 . E2 . . B2 . . G2 .","C3 . . G2 . . C3 . C3 . . G2 . . E2 .","D3 . . A2 . . D3 . D3 . . A2 . . C3 .","G2 . . D3 . . G2 . G2 . . . G2 . A2 B2"],
    chords:[['G4','B4','D5'],['C4','E4','G4'],['D4','F#4','A4'],['G4','B4','D5'],['E4','G4','B4'],['C4','E4','G4'],['D4','F#4','A4'],['G4','B4','D5']],
    stab:[2,6,10,14],arp:null,drums:{k:'x.......x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',c:'x..x..x...x.x...'},leadType:'square',leadVol:0.5},
  night:{name:'Lantern Glow',bpm:80,
    lead:["A4 - - - C5 - - - F5 - - - E5 - D5 -","D5 - - - - - A4 - F4 - - - . . . .","D5 - - - F5 - - - Bb5 - - - A5 - G5 -","G5 - - - - - E5 - C5 - - - . . . .",
          "C5 - - - A4 - - - F5 - - - G5 - A5 -","E5 - - - - - C5 - A4 - - - . . . .","F5 - - - D5 - - - Bb4 - - - C5 - D5 -","E5 - - - G5 - - - F5 - - - - - - -"],
    bass:["F2 - - - - - - - C3 - - - - - - -","D2 - - - - - - - A2 - - - - - - -","Bb1 - - - - - - - F2 - - - - - - -","C2 - - - - - - - G2 - - - - - - -",
          "F2 - - - - - - - C3 - - - - - - -","A1 - - - - - - - E2 - - - - - - -","Bb1 - - - - - - - F2 - - - - - - -","C2 - - - - - - - C2 - - - E2 - - -"],
    chords:[['F4','A4','C5'],['D4','F4','A4'],['Bb3','D4','F4'],['C4','E4','G4'],['F4','A4','C5'],['A3','C4','E4'],['Bb3','D4','F4'],['C4','E4','G4']],
    stab:null,arp:'updown',drums:{k:'x...............',s:'................',h:'....x.......x...',c:'..........x.....'},leadType:'triangle',leadVol:0.55},
  grotto:{name:'Echoes Below',bpm:132,
    lead:["D5 - . D5 F5 - E5 D5 C5 - D5 - A4 - . .","Bb4 - D5 - F5 - . F5 G5 F5 D5 - Bb4 - . .","C5 - E5 - G5 - . G5 A5 G5 E5 - C5 - . .","C#5 - E5 - A5 - - - G5 - F5 - E5 - C#5 -",
          "D5 - . D5 A5 - G5 F5 E5 - F5 - D5 - . .","F5 - D5 - Bb4 - . D5 F5 - G5 - A5 - . .","G5 - Bb5 - A5 - G5 - F5 - D5 - Bb4 - D5 -","E5 - - - C#5 - - - A4 - - - . . . ."],
    bass:["D2 . D3 . D2 . D3 . D2 . D3 . D2 . C3 .","Bb1 . Bb2 . Bb1 . Bb2 . Bb1 . Bb2 . Bb1 . A2 .","C2 . C3 . C2 . C3 . C2 . C3 . C2 . E2 .","A1 . A2 . A1 . A2 . A1 . A2 . C#2 . E2 .",
          "D2 . D3 . D2 . D3 . D2 . D3 . D2 . F2 .","Bb1 . Bb2 . Bb1 . Bb2 . Bb1 . Bb2 . Bb1 . D2 .","G1 . G2 . G1 . G2 . G1 . G2 . G1 . Bb1 .","A1 . A2 . A1 . A2 . A1 . E2 . A1 . C#2 ."],
    chords:[['D4','F4','A4'],['Bb3','D4','F4'],['C4','E4','G4'],['A3','C#4','E4'],['D4','F4','A4'],['Bb3','D4','F4'],['G3','Bb3','D4'],['A3','C#4','E4']],
    stab:null,arp:'up16',drums:{k:'x...x...x...x...',s:'....x.......x..x',h:'xxxxxxxxxxxxxxxx',c:'................'},leadType:'square',leadVol:0.45}
  ,fest:{name:'Festival Street',bpm:126,
    lead:["E5 . G5 E5 . C5 . E5 G5 - . A5 G5 - E5 .","F5 . A5 F5 . D5 . F5 A5 - . B5 A5 - F5 .","D5 . F5 D5 . B4 . D5 F5 - . G5 F5 - D5 .","E5 - C5 - E5 G5 - . C6 - G5 - E5 - . .",
          "A5 . A5 G5 . E5 . C5 A4 - . C5 E5 - A5 .","F5 . F5 E5 . D5 . F5 A5 - . G5 F5 - D5 .","G5 . F5 E5 . D5 . B4 D5 - . G5 B5 - G5 .","C6 - - G5 E5 - C5 . C5 - - - . . . ."],
    bass:["C3 . . G2 . . C3 . C3 . . G2 . . E2 .","F2 . . C3 . . F2 . F2 . . C3 . . A2 .","G2 . . D3 . . G2 . G2 . . D3 . . B2 .","C3 . . G2 . . C3 . C3 . . G2 . . G2 .",
          "A2 . . E3 . . A2 . A2 . . E3 . . C3 .","F2 . . C3 . . F2 . F2 . . C3 . . A2 .","G2 . . D3 . . G2 . G2 . . D3 . . B2 .","C3 . . G2 . . C3 . C3 . G2 . A2 . B2 ."],
    chords:[['C4','E4','G4'],['F4','A4','C5'],['G4','B4','D5'],['C4','E4','G4'],['A3','C4','E4'],['F4','A4','C5'],['G4','B4','D5'],['C4','E4','G4']],
    stab:[3,6,11,14],arp:null,drums:{k:'x..x..x.x..x..x.',s:'....x..x....x.x.',h:'x.xxx.xxx.xxx.xx',c:'x..x..x...x.x...'},leadType:'square',leadVol:0.46}
  /* the refrain everybody knows (1857) */
  ,xmas:{name:'Bells and Palms',bpm:104,
    lead:["E5 - E5 - E5 - - - E5 - E5 - E5 - - -","E5 - G5 - C5 - . D5 E5 - - - - - . .","F5 - F5 - F5 - . F5 F5 - E5 - E5 - E5 E5","E5 - D5 - D5 - E5 - D5 - - - G5 - - -","E5 - E5 - E5 - - - E5 - E5 - E5 - - -","E5 - G5 - C5 - . D5 E5 - - - - - . .","F5 - F5 - F5 - . F5 F5 - E5 - E5 - E5 E5","G5 - G5 - F5 - D5 - C5 - - - - - . ."],
    bass:["C3 . . G2 . . C3 . C3 . . G2 . . E2 .","C3 . . G2 . . C3 . C3 . . G2 . . E2 .","F2 . . C3 . . F2 . C3 . . G2 . . C3 .","D3 . . A2 . . D3 . G2 . . D3 . . B2 .","C3 . . G2 . . C3 . C3 . . G2 . . E2 .","C3 . . G2 . . C3 . C3 . . G2 . . E2 .","F2 . . C3 . . F2 . C3 . . G2 . . C3 .","G2 . . D3 . . G2 . C3 . G2 . C3 . . ."],
    chords:[['C4','E4','G4'],['C4','E4','G4'],['F4','A4','C5'],['G4','B4','D5'],['C4','E4','G4'],['C4','E4','G4'],['F4','A4','C5'],['C4','E4','G4']],
    stab:[3,6,11,14],arp:null,drums:{k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',c:'x..x..x...x.x...'},leadType:'triangle',leadVol:0.6}
  ,home:{name:'Rain on the Roof',bpm:84,
    lead:["E5 - - B4 - - G4 - A4 - B4 - - - . .","D5 - - A4 - - F#4 - G4 - A4 - - - . .","C5 - - G4 - - E4 - G4 - C5 - E5 - D5 -","B4 - - - A4 - G4 - A4 - - - . . . .","E5 - - B4 - - G4 - A4 - B4 - D5 - - -","G5 - - F#5 - - D5 - E5 - D5 - A4 - - -","C5 - - - E5 - - - D5 - C5 - B4 - A4 -","G4 - - - - - A4 - G4 - - - - - . ."],
    bass:["E2 - - - B2 - - - E3 - - - B2 - - -","D2 - - - A2 - - - D3 - - - A2 - - -","C2 - - - G2 - - - C3 - - - G2 - - -","G2 - - - D3 - - - D2 - - - A2 - - -","E2 - - - B2 - - - E3 - - - B2 - - -","D2 - - - A2 - - - D3 - - - A2 - - -","C2 - - - G2 - - - A2 - - - D3 - - -","G2 - - - D3 - - - G2 - - - - - - -"],
    chords:[['E4','G4','B4'],['D4','F#4','A4'],['C4','E4','G4'],['G3','B3','D4'],['E4','G4','B4'],['D4','F#4','A4'],['C4','E4','G4'],['G3','B3','D4']],
    stab:null,arp:'updown',drums:{k:'x.........x.....',s:'................',h:'....x.......x..x',c:'................'},leadType:'triangle',leadVol:0.5}
};
for(const id in TRACKS){const t=TRACKS[id];t.L=parseLine(t.lead);t.B=parseLine(t.bass);t.total=t.L.len;t.C=t.chords.map(c=>c.map(nf));}
function mvoice(type,f,t,dur,vol,vib){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(vib&&dur>0.3){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.5;lg.gain.value=f*0.012;l.connect(lg);lg.connect(o.frequency);l.start(t+0.12);l.stop(t+dur+0.05);}
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.008);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,vol*0.55),t+Math.min(dur*0.5,0.18));g.gain.setValueAtTime(Math.max(0.0002,vol*0.55),t+dur*0.9);g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.04);
  o.connect(g);g.connect(MUS.gain);o.start(t);o.stop(t+dur+0.08);}
function mdrum(kind,t){if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
  if(kind==='k'){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+0.12);g.gain.setValueAtTime(0.9,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.16);o.connect(g);g.connect(MUS.gain);o.start(t);o.stop(t+0.2);return;}
  if(kind==='c'){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=2100;g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.03);o.connect(g);g.connect(MUS.gain);o.start(t);o.stop(t+0.05);return;}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type=kind==='s'?'bandpass':'highpass';f.frequency.value=kind==='s'?1800:7000;
  const v=kind==='s'?0.5:0.12,d=kind==='s'?0.12:0.03;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(MUS.gain);s.start(t,Math.random()*0.5);s.stop(t+d+0.02);}
function schedStep(tr,s,t,sd){
  const bar=Math.floor(s/16),b16=s%16;
  for(const n of (tr.L.map[s]||[]))mvoice(tr.leadType,n.f,t,n.len*sd,tr.leadVol,true);
  for(const n of (tr.B.map[s]||[]))mvoice('triangle',n.f,t,Math.min(n.len*sd,sd*(tr===TRACKS.night?16:2)),0.6,false);
  const ch=tr.C[bar%tr.C.length];
  if(tr.stab&&tr.stab.includes(b16))for(const f of ch)mvoice('square',f,t,sd*0.8,0.09,false);
  if(tr.arp==='updown'&&b16%2===0){const seq=[0,1,2,1];mvoice('triangle',ch[seq[(b16/2)%4]]*2,t,sd*2.2,0.22,false);}
  if(tr.arp==='up16'){mvoice('square',ch[b16%3]*2,t,sd*0.7,0.05,false);}
  const dr=tr.drums;for(const k of ['k','s','h','c'])if(dr[k][b16]==='x')mdrum(k,t);
  if(MUS.tempoMul>1&&tr===TRACKS.grotto&&(b16===6||b16===14))mdrum('k',t);
}
function musicTick(){if(!AC||!MUS.track||!MUS.gain)return;const tr=TRACKS[MUS.track],sd=60/(tr.bpm*MUS.tempoMul)/4;
  if(MUS.nextT<AC.currentTime)MUS.nextT=AC.currentTime+0.05;
  while(MUS.nextT<AC.currentTime+0.25){schedStep(tr,MUS.step,MUS.nextT,sd);MUS.nextT+=sd;MUS.step=(MUS.step+1)%tr.total;}}
function setTrack(id){if(!AC)return;if(id===MUS.track)return;const now=AC.currentTime;
  if(MUS.gain){const old=MUS.gain;old.gain.cancelScheduledValues(now);old.gain.setValueAtTime(old.gain.value,now);old.gain.linearRampToValueAtTime(0.0001,now+0.9);setTimeout(()=>{try{old.disconnect();}catch(e){}},1500);}
  MUS.track=id;if(!id){MUS.gain=null;return;}
  MUS.gain=AC.createGain();MUS.gain.gain.setValueAtTime(0.0001,now);MUS.gain.gain.linearRampToValueAtTime(MUS.vol*VOLK[VOL.m||3],now+1.2);MUS.gain.connect(AC.destination);MUS.step=0;MUS.nextT=now+0.15;}
/* k: s for sounds, m for music */
function setVol(k,v){if(muted){muted=false;store.set('tb_mute',false);if(k==='s')MUS.on=false;else VOL.s=0;}if(k==='m'){MUS.on=v>0;store.set('tb_music',MUS.on);}if(v||k==='s')VOL[k]=v;store.set('tb_vol',VOL);if(MUS.gain&&AC){const t=AC.currentTime;MUS.gain.gain.cancelScheduledValues(t);MUS.gain.gain.setTargetAtTime(Math.max(0.0001,MUS.vol*VOLK[VOL.m]),t,0.08);}SFX.click();}
function musicFor(){if(!started||muted||!MUS.on)return null;if(scene==='dungeon')return'grotto';{const r=roomTune();if(r!==undefined)return r;}if(scene==='island'&&HM===S&&festNow()>=0&&!INS.on)return'fest';const h=S.min/60;if(scene==='island'&&xOn()&&!INS.on){const t=xTree();if(xDay()==='nye'&&h>=15)return'fest';if(t&&dist(P,t)<9*T)return'xmas';}if(scene==='house'||INS.on||h>=19.5||h<5.5)return'night';return'day';}
let musT=0;
function updateMusic(dt){if(!AC)return;musT+=dt;if(musT>0.25){musT=0;setTrack(musicFor());}MUS.tempoMul=fighting?1.12:1;musicTick();}
