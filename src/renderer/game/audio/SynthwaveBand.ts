import { FeedbackDelay, Filter, Gain, Limiter, MembraneSynth, MonoSynth, NoiseSynth, Synth, type BaseContext } from 'tone';
import { barAt, type SynthwaveTrack } from './synthwaveTracks.ts';

export function createBand(context: BaseContext) {
  const limiter = new Limiter({ context, threshold: -3 }).toDestination();
  const output = new Gain({ context, gain: 0 }).connect(limiter);
  const padFilter = new Filter({ context, frequency: 1700, type: 'lowpass' }).connect(output);
  const echo = new FeedbackDelay({ context, delayTime: 0.196, feedback: 0.29, wet: 0.28 }).connect(output);
  const pads = Array.from({ length: 8 }, (_, index) => new Synth({
    context, volume: -23, detune: index % 2 === 0 ? -8 : 8,
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.13, decay: 0.3, sustain: 0.68, release: 0.32 },
  }).connect(padFilter));
  const lead = new Synth({
    context, volume: -15, oscillator: { type: 'fattriangle', count: 3, spread: 24 },
    envelope: { attack: 0.012, decay: 0.14, sustain: 0.46, release: 0.13 },
  }).connect(echo);
  const bass = new MonoSynth({
    context, volume: -13, oscillator: { type: 'sawtooth' }, filter: { Q: 1.5, type: 'lowpass', rolloff: -24 },
    envelope: { attack: 0.005, decay: 0.09, sustain: 0.45, release: 0.06 },
    filterEnvelope: { attack: 0.01, decay: 0.11, sustain: 0.23, release: 0.09, baseFrequency: 85, octaves: 3.3 },
  }).connect(output);
  const kick = new MembraneSynth({
    context, volume: -10, pitchDecay: 0.045, octaves: 4,
    envelope: { attack: 0.001, decay: 0.24, sustain: 0, release: 0.08 },
  }).connect(output);
  const snare = new NoiseSynth({
    context, volume: -18, noise: { type: 'pink' }, envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.09 },
  }).connect(output);
  const hatFilter = new Filter({ context, frequency: 7200, type: 'highpass' }).connect(output);
  const hat = new NoiseSynth({
    context, volume: -23, noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.03 },
  }).connect(hatFilter);

  function schedule(track: SynthwaveTrack, step: number, time: number, sixteenth: number) {
    const bar = Math.floor(step / 16);
    const slot = step % 16;
    const { chord, melody, phrase } = barAt(track, bar);
    const sparse = phrase === -1;
    if (slot === 0) {
      const bank = (bar % 2) * 4;
      chord.pad.forEach((note, index) => {
        pads[bank + index].triggerAttackRelease(note, sixteenth * 14, time, sparse ? 0.78 : 0.59);
      });
    }

    if (track.bassSteps.includes(slot)) {
      bass.triggerAttackRelease(slot === 6 || slot >= 13 ? chord.octave : chord.bass, sixteenth * 0.78, time, slot === 0 ? 0.95 : 0.7);
    }

    const melodySlots = phrase === 1 ? [0, 3, 7, 11] : [1, 5, 9, 13];
    const note = melody[melodySlots.indexOf(slot)];
    if (note) {
      lead.triggerAttackRelease(note, sixteenth * (slot >= 9 ? 2.4 : 1.65), time, slot < 4 ? 0.85 : 0.69);
    }

    if (slot % 4 === 2) {
      hat.triggerAttackRelease(sixteenth * 0.32, time, 0.65);
    }

    if (slot === 4 || slot === 12 || (!sparse && bar % 4 === 3 && slot === 14)) {
      snare.triggerAttackRelease(sixteenth * 0.45, time, slot === 14 ? 0.43 : 0.84);
    }

    if (track.kicks.includes(slot) && (!sparse || slot % 8 === 0)) {
      kick.triggerAttackRelease('C1', sixteenth * 1.6, time, slot === 0 ? 1 : 0.78);
      return slot === 0 ? 1 : 0.65;
    }

    return 0;
  }

  function dispose() {
    for (const node of [...pads, lead, bass, kick, snare, hat, padFilter, hatFilter, echo, output, limiter]) {
      node.dispose();
    }
  }

  return { schedule, dispose, output };
}
