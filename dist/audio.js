// Small chip score driven by the audio clock, independently of battle speed.
let master,beat=0,nextBeat=0,lastKill=-1;
function unlockAudio(){
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine)return;
 if(!ac){ac=new AudioEngine();master=ac.createGain();master.gain.value=quiet?0:1;master.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume().catch(()=>{});
}
document.addEventListener('click',unlockAudio,true);
function tone(freq,at,length,volume,wave='triangle'){
 if(!ac||quiet)return;
 const osc=ac.createOscillator(),env=ac.createGain();
 osc.type=wave;osc.frequency.value=freq;
 env.gain.setValueAtTime(.0001,at);
 env.gain.exponentialRampToValueAtTime(volume,at+.012);
 env.gain.exponentialRampToValueAtTime(.0001,at+length);
 osc.connect(env);env.connect(master);osc.start(at);osc.stop(at+length+.01);
 osc.onended=()=>{osc.disconnect();env.disconnect()};
}
function sound(f){if(ac)tone(f,ac.currentTime,.14,.065)}
const jingles={
 plant:[392,587],upgrade:[392,494,587,784],kill:[880,523],
 win:[523,659,784,1047,0,784,988,1047],
 lose:[392,370,330,0,294,262,196]
};
function cue(name){
 if(!ac||quiet)return;
 const now=ac.currentTime;
 if(name==='kill'){if(now-lastKill<.13)return;lastKill=now}
 const step=({plant:.075,upgrade:.09,kill:.045,win:.15,lose:.21})[name];
 jingles[name].forEach((f,i,notes)=>{if(f)tone(f,now+i*step,i===notes.length-1?step*2.6:step*1.2,name==='kill'?.045:.095,name==='lose'?'sine':'triangle')});
}
const melodies=[
 [0,7,12,7,3,7,10,7,5,12,8,5,7,10,7,3],
 [12,7,4,7,14,9,5,9,12,7,4,2,5,9,7,2],
 [0,4,7,12,9,7,4,2,5,9,12,9,7,4,2,7]
];
function musicTick(){
 if(!ac||quiet||state!=='run'||document.hidden){nextBeat=0;return}
 const now=ac.currentTime;
 if(!nextBeat||nextBeat<now)nextBeat=now+.01;
 if(nextBeat>now+.055)return;
 const root=[196,220,246.94][biome],phrase=melodies[biome];
 const i=beat%phrase.length;
 tone(root*2**(phrase[i]/12),nextBeat,.24,.032);
 if(i%4===0)tone(root*.5*2**([0,0,5,7][i/4]/12),nextBeat,.57,.058,'sine');
 nextBeat+=[.235,.32,.275][biome];beat++;
}
