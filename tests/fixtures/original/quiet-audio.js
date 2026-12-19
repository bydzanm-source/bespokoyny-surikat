// The same sound bed can play with or without a system voice.
const beds = [
  [180, 460, .11, "Ветер"], [220, 1100, .24, "Ручей"],
  [146.83, 680, .09, "Листва"], [196, 530, .08, "Созвучие"],
  [164.81, 930, .21, "Костёр"], [220, 820, .145, "Волны"],
  [130.81, 560, .13, "Ночной город"], [146.83, 350, .07, "Прибой"]
];

export function bedName(card) { return beds[card.index][3]; }

export function soundscape(card, entry) {
  const ctx = new AudioContext();
  const [base, cutoff, speed] = beds[card.index];
  const volume = ctx.createGain();
  volume.gain.value=0;
  volume.connect(ctx.destination);

  function tone(frequency, gain, target=volume) {
    const source=ctx.createOscillator();
    const level=ctx.createGain();
    source.frequency.value=frequency;
    level.gain.value=gain;
    source.connect(level).connect(target);
    source.start();
    return level.gain;
  }

  const buffer=ctx.createBuffer(2,ctx.sampleRate*5,ctx.sampleRate);
  for(let side=0; side<2; side++) {
    const data=buffer.getChannelData(side);
    for(let i=0; i<data.length; i++) data[i]=Math.random()*2-1;
    // Brief, irregular details in the stereo ambience.
    if(card.id==="dusk" || card.id==="forest") {
      const fire=card.id==="dusk";
      for(let j=0;j<(fire?42:19);j++) {
        const start=Math.floor(Math.random()*(data.length-ctx.sampleRate*.21));
        const freq=460+Math.random()*630;
        for(let i=0;i<ctx.sampleRate*.2;i++) {
          const t=i/ctx.sampleRate;
          data[start+i]+=fire ? Math.exp(-175*t)*2*(Math.random()*2-1)
            : .33*Math.sin(2*Math.PI*freq*t*(1+t))*Math.exp(-34*t);
        }
      }
    }
  }
  const breeze=ctx.createBufferSource();
  const filter=ctx.createBiquadFilter();
  const wind=ctx.createGain();
  breeze.loop=true;
  breeze.buffer=buffer;
  filter.type="lowpass";
  filter.frequency.value=cutoff;
  const ocean=card.id==="dream" || card.id==="stars";
  wind.gain.value=ocean ? .42 : .29;
  tone(speed,ocean ? .28 : .105,wind.gain);
  tone(speed*.73,cutoff*.24,filter.frequency);
  breeze.connect(filter).connect(wind).connect(volume);
  breeze.start();

  // Two quiet stereo tones in the longer meditation sessions.
  if(card.id==="serenity") {
    const stereo=ctx.createChannelMerger(2);
    stereo.connect(volume);
    for(const side of [0,1]) {
      const channel=ctx.createGain();
      channel.connect(stereo,0,side);
      tone(base + side*(entry>=7 ? 3 : 6),.036,channel);
    }
  } else {
    tone(speed*.74,.011,tone(base,.022));
  }
  const notes=[1,1.5,2,2.25,3];
  for(let i=0;i<3;i++) {
    const note=notes[(entry+2*i)%notes.length];
    tone(.035+i*.019,.009,tone(base*note,.009));
  }

  return {
    play() {
      ctx.resume().catch(()=>{});
      volume.gain.setTargetAtTime(.8,ctx.currentTime,.45);
    },
    pause() { ctx.suspend().catch(()=>{}); },
    fade(remaining) {
      volume.gain.setTargetAtTime(.8*Math.min(1,remaining/8),ctx.currentTime,.28);
    },
    stop() {
      volume.gain.setTargetAtTime(0,ctx.currentTime,.035);
      setTimeout(()=>ctx.close().catch(()=>{}),160);
    }
  };
}

export function narrator(unavailable) {
  const synth=window.speechSynthesis;
  let active;
  function cancel() {
    if (!active) return;
    active.onerror=null;
    active=null;
    synth.cancel();
  }
  return {
    cancel,
    read(text, softness) {
      cancel();
      const voices=synth.getVoices();
      const voice=voices.find(v=>/^ru\b/i.test(v.lang.replace("_","-")));
      if(voices.length && !voice) return unavailable();
      const line=new SpeechSynthesisUtterance(text);
      if(voice) line.voice=voice;
      line.lang="ru-RU";
      line.rate=.84-.15*softness;
      line.pitch=.96-.08*softness;
      line.volume=.9-.72*softness;
      line.onerror=()=>{
        if (active===line) unavailable();
      };
      line.onend=()=>{ if (active===line) active=null; };
      active=line;
      synth.speak(line);
    }
  };
}
