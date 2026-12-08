import { Context, Synth } from 'tone';
import { createBand } from './SynthwaveBand.ts';
import { tracks, type SynthwaveTrack } from './synthwaveTracks.ts';

const flashSeconds = 0.16;
const mixGain = 0.55;

export class GameAudio {
  private context?: Context;
  private band?: ReturnType<typeof createBand>;
  private chime?: Synth;
  private track?: SynthwaveTrack;
  private step = 0;
  private nextTime?: number;
  private releaseUntil = 0;
  private hits: { time: number; strength: number }[] = [];

  enable(stage: number) {
    this.stopBeat();
    this.track = tracks[stage % tracks.length];
    this.step = 0;
    this.context ??= new Context();
    this.resume();
  }

  resume() {
    const context = this.context;
    if (context?.state === 'suspended') {
      void context.resume().catch(() => undefined);
    }
  }

  pulse(intervalMs: number): number | undefined {
    const { context, track } = this;
    if (!track || context?.state !== 'running') {
      return undefined;
    }

    this.band ??= createBand(context);
    const now = context.immediate();
    if (this.nextTime === undefined) {
      if (now < this.releaseUntil) {
        return 0;
      }

      this.nextTime = now + 0.025;
      this.band.output.gain.setValueAtTime(mixGain, this.nextTime);
    }

    const rate = Math.min(1.09, Math.max(0.91, 1 + (220 - intervalMs) * 0.0007));
    const sixteenth = 15 / (track.bpm * rate);
    this.nextTime = Math.max(this.nextTime, now + 0.02);
    while (this.nextTime < now + 0.1) {
      const strength = this.band.schedule(track, this.step, this.nextTime, sixteenth);
      const tail = this.step % 16 === 0 ? 14 * sixteenth + 0.32 : 0.4;
      this.releaseUntil = Math.max(this.releaseUntil, this.nextTime + tail);
      if (strength) {
        this.hits.push({ time: this.nextTime, strength });
      }

      this.nextTime += sixteenth;
      this.step = (this.step + 1) % (track.sections.length * 64);
    }

    this.hits = this.hits.filter(hit => now - hit.time < flashSeconds);
    let pulse = 0;
    for (const { time, strength } of this.hits) {
      if (time <= now) {
        pulse = Math.max(pulse, strength * (1 - (now - time) / flashSeconds));
      }
    }

    return pulse;
  }

  stopBeat() {
    const { context, band } = this;
    if (context && band && this.nextTime !== undefined) {
      const now = context.immediate();
      band.output.gain.cancelScheduledValues(now);
      band.output.gain.setValueAtTime(0, now);
      // Queued notes finish while muted before this graph is reused.
    }

    this.nextTime = undefined;
    this.hits = [];
  }

  playPathChime() {
    const context = this.context;
    if (context?.state !== 'running') {
      return;
    }

    this.chime ??= new Synth({ context, volume: -19, envelope: { attack: 0.01, decay: 0.09, sustain: 0.25, release: 0.12 } }).toDestination();
    const time = context.immediate() + 0.025;
    for (const [index, note] of ['A4', 'E5', 'A5'].entries()) {
      this.chime.triggerAttackRelease(note, 0.07, time + index * 0.075);
    }
  }

  dispose() {
    this.stopBeat();
    this.band?.dispose();
    this.chime?.dispose();
    this.context?.dispose();
    this.context = undefined;
  }
}
