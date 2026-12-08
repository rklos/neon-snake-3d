type Chord = { bass: string; octave: string; pad: string[] };
type Phrase = readonly (readonly string[])[];

export type SynthwaveTrack = {
  title: string;
  bpm: number;
  chords: readonly Chord[];
  phrases: readonly Phrase[];
  sections: readonly (readonly [progression: number, phrase: number])[];
  bassSteps: readonly number[];
  kicks: readonly number[];
};

const chord = (bass: string, octave: string, ...pad: string[]): Chord => ({ bass, octave, pad });

export const tracks: readonly SynthwaveTrack[] = [
  {
    title: 'Afterimage', bpm: 112,
    chords: [
      chord('A1', 'A2', 'A3', 'C4', 'E4', 'B4'), chord('F1', 'F2', 'A3', 'C4', 'E4', 'F4'),
      chord('C2', 'C3', 'G3', 'C4', 'E4', 'G4'), chord('G1', 'G2', 'G3', 'B3', 'D4', 'A4'),
      chord('D2', 'D3', 'A3', 'C4', 'D4', 'F4'), chord('E2', 'E3', 'G#3', 'B3', 'D4', 'E4'),
    ],
    phrases: [
      [['E5', 'C5', 'B4', 'A4'], ['C5', 'A4', 'G4'], ['E5', 'G5', 'E5', 'D5'], ['B4', 'D5', 'G5']],
      [['A5', 'E5', 'G5', 'A5'], ['C6', 'A5', 'G5', 'E5'], ['G5', 'E5', 'D5', 'E5'], ['D5', 'B4', 'G4', 'B4']],
      [['F5', 'E5', 'D5'], ['E5', 'C5', 'A4'], ['E5', 'G#5', 'B5'], ['B5', 'G#5', 'E5', 'D5']],
    ],
    sections: [[0, -1], [0, 0], [0, 0], [0, 1], [1, 2], [0, 1], [0, -1]],
    bassSteps: [0, 2, 4, 6, 8, 10, 12, 14], kicks: [0, 4, 8, 12],
  },
  {
    title: 'Midnight Relay', bpm: 100,
    chords: [
      chord('D2', 'D3', 'A3', 'C4', 'D4', 'F4'), chord('Bb1', 'Bb2', 'A3', 'Bb3', 'D4', 'F4'),
      chord('G1', 'G2', 'G3', 'Bb3', 'D4', 'A4'), chord('A1', 'A2', 'G3', 'A3', 'C#4', 'E4'),
      chord('F1', 'F2', 'A3', 'C4', 'E4', 'F4'), chord('C2', 'C3', 'G3', 'C4', 'E4', 'G4'),
    ],
    phrases: [
      [['A4', 'D5', 'F5'], ['F5', 'D5', 'C5', 'Bb4'], ['Bb4', 'D5', 'A5'], ['G5', 'E5', 'C#5', 'A4']],
      [['D5', 'F5', 'A5', 'C6'], ['A5', 'F5', 'D5'], ['G5', 'E5', 'D5', 'C5'], ['E5', 'G5', 'A5', 'C#6']],
    ],
    sections: [[0, -1], [0, 0], [1, 1], [0, 0], [1, 1], [0, -1]],
    bassSteps: [0, 3, 6, 8, 11, 14], kicks: [0, 6, 8, 14],
  },
  {
    title: 'Glass Horizon', bpm: 116,
    chords: [
      chord('F#1', 'F#2', 'A3', 'C#4', 'E4', 'F#4'), chord('D2', 'D3', 'A3', 'C#4', 'D4', 'F#4'),
      chord('A1', 'A2', 'A3', 'B3', 'C#4', 'E4'), chord('E2', 'E3', 'G#3', 'B3', 'E4', 'F#4'),
      chord('B1', 'B2', 'A3', 'B3', 'D4', 'F#4'), chord('C#2', 'C#3', 'G#3', 'B3', 'C#4', 'F4'),
    ],
    phrases: [
      [['C#5', 'E5', 'F#5', 'A5'], ['F#5', 'E5', 'D5'], ['E5', 'C#5', 'B4', 'C#5'], ['B4', 'G#4', 'B4', 'E5']],
      [['F#5', 'A5', 'C#6', 'B5'], ['A5', 'F#5', 'E5', 'D5'], ['C#5', 'E5', 'A5', 'B5'], ['G#5', 'F#5', 'E5']],
      [['D5', 'F#5', 'B5'], ['A5', 'F#5', 'D5'], ['G#5', 'F5', 'C#5'], ['B4', 'C#5', 'F5', 'G#5']],
    ],
    sections: [[0, -1], [0, 0], [0, 0], [1, 2], [0, 1], [0, 1], [0, -1]],
    bassSteps: [0, 2, 5, 6, 8, 10, 13, 14], kicks: [0, 4, 8, 12, 15],
  },
];

const progressions = [[0, 1, 2, 3], [4, 1, 5, 3]];
const bridge = [4, 1, 5, 5];

export function barAt(track: SynthwaveTrack, bar: number) {
  const [progression, phrase] = track.sections[Math.floor(bar / 4) % track.sections.length];
  const barInPhrase = bar % 4;
  const chords = phrase === 2 ? bridge : progressions[progression];
  return { chord: track.chords[chords[barInPhrase]], melody: track.phrases[phrase]?.[barInPhrase] ?? [], phrase };
}
