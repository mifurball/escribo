/* The songs of the house. All of them were written for this site, so the names are its own.
   chords: one a bar. tune: note:how many beats, bar by bar, r is a rest. lead: who plays the tune the first and the last time round (harp, box or flute). */
const SONGS = [
  { name: "Down the Laneway", bpm: 62, lead: ["harp", "flute"],
    voices: [[41,57,60,64,67],[38,57,60,65,69],[46,58,62,65,69],[48,55,60,65,67],[41,57,60,64,67],[45,55,60,64,67],[46,58,62,65,72],[48,58,60,65,67],[43,58,62,65,69],[48,58,62,65,67],[45,55,60,64,67],[38,57,60,64,65],[43,58,62,65,69],[46,57,62,65,69],[48,58,60,65,67],[41,57,60,64,67]],
    tune: "r:1 E5:1 C5:.5 A4:1.5 | r:1 D5:1 A4:2 | D5:2 C5:1 A4:1 | G4:3 | r:1 E5:1 G5:.5 E5:1.5 | D5:1 C5:1 G4:2 | r:1 A4:1 D5:1 C5:1 | C5:3.5 | r:1 D5:1 F5:2 | E5:1 D5:1 C5:2 | r:1 G4:.5 C5:.5 E5:2 | D5:1.5 A4:2.5 | Bb4:1 A4:1 G4:2 | r:.5 A4:.5 D5:3 | C5:1 Bb4:1 G4:2 | A4:4" },
  { name: "Bookshelf Waltz", bpm: 84, beats: 3, lead: ["box", "flute"],
    chords: "G D/F# Em7 Cmaj7 G D C D Em7 Bm7 Cmaj7 G Am7 D7 G G",
    tune: "G4:1 B4:1 D5:1 | F#5:2 E5:1 | E5:2 B4:1 | C5:3 | B4:1 D5:1 G5:1 | F#5:2 D5:1 | E5:2 C5:1 | A4:3 | G5:2 F#5:1 | D5:3 | E5:1 D5:1 C5:1 | B4:3 | C5:1 B4:1 C5:1 | E5:1 D5:1 F#4:1 | G4:3 | r:3" },
  { name: "Nap on the Curtain Rail", bpm: 56, lead: ["flute", "box"],
    chords: "Ebmaj7 Cm7 Abmaj7 Bb6 Ebmaj7 Gm7 Abmaj7 Bbsus Fm7 Bb7 Gm7 Cm7 Fm7 Abmaj7 Bb7 Ebmaj7",
    tune: "r:1 G4:1 Bb4:2 | Eb5:1.5 D5:.5 Bb4:2 | C5:2 Ab4:1 G4:1 | F4:3 r:1 | r:1 Bb4:1 Eb5:2 | D5:1.5 C5:.5 Bb4:2 | C5:1 Bb4:1 G4:2 | F4:4 | Ab4:1 C5:1 Eb5:2 | D5:1 C5:1 Ab4:2 | Bb4:2 D5:1 C5:1 | G4:4 | Ab4:1 G4:1 F4:2 | Eb5:1 C5:1 Ab4:2 | Bb4:1 Ab4:1 F4:2 | Eb4:4" },
  { name: "Rain at the Window", bpm: 70, busy: 1, lead: ["harp", "flute"],
    chords: "Dm7 Bbmaj7 F C Dm7 Bbmaj7 Gm7 A7 Bbmaj7 C Am7 Dm7 Gm7 Bbmaj7 C Dm7",
    tune: "A4:1.5 G4:.5 F4:2 | r:1 D4:1 F4:1 A4:1 | C5:2 A4:2 | G4:3 r:1 | A4:1 C5:1 E5:2 | D5:1 C5:1 A4:2 | Bb4:1.5 A4:.5 G4:2 | E4:3 r:1 | F5:2 D5:1 Bb4:1 | E5:2 C5:2 | C5:1 A4:1 E4:2 | F4:3 r:1 | Bb4:1 D5:1 G5:2 | F5:1 D5:1 C5:2 | E5:1 D5:1 C5:1 G4:1 | A4:4" },
  { name: "Chestnuts in My Pocket", bpm: 78, lead: ["box", "harp"],
    chords: "C Am7 F G C Em7 Fmaj7 G Am7 F C G Fmaj7 G C C",
    tune: "E5:.5 G5:.5 E5:1 C5:2 | D5:.5 E5:.5 C5:1 A4:2 | A4:1 C5:1 F5:1 E5:1 | D5:3 r:1 | E5:.5 G5:.5 A5:1 G5:2 | E5:1 D5:1 B4:2 | C5:1 A4:1 C5:1 E5:1 | D5:4 | C5:1 E5:1 A5:2 | G5:1 F5:1 C5:2 | E5:1 D5:1 C5:1 G4:1 | B4:3 r:1 | A4:1 C5:1 F5:2 | E5:1 D5:1 B4:2 | C5:4 | r:4" },
  { name: "Lights Across the City", bpm: 60, lead: ["flute", "harp"],
    chords: "Amaj7 F#m7 Dmaj7 E6 Amaj7 C#m7 Dmaj7 E Bm7 E6 C#m7 F#m7 Dmaj7 Bm7 E Amaj7",
    tune: "C#5:2 E5:2 | r:1 A4:1 C#5:1.5 B4:.5 | A4:1 F#4:1 A4:2 | B4:3 r:1 | E5:2 G#5:1 F#5:1 | E5:3 r:1 | F#5:1 E5:1 C#5:2 | B4:4 | D5:2 F#5:1 E5:1 | C#5:1 B4:1 G#4:2 | E5:1.5 D5:.5 C#5:2 | A4:4 | F#5:2 E5:1 D5:1 | D5:1 C#5:1 B4:2 | G#4:1 B4:1 E5:2 | C#5:4" }
];
