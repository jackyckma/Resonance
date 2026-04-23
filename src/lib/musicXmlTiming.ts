/**
 * A robust timing analyzer for MusicXML scores.
 * Extracts note events and measure boundaries for synchronized playback.
 */

export interface MusicXmlNoteEvent {
  midi: number;
  time: number;
  duration: number;
  measure: number;
  id?: string;
}

export function parseMusicXmlTiming(xmlString: string): { 
  notes: MusicXmlNoteEvent[], 
  duration: number,
  measureTimes: Map<number, number>,
  visualTicks: number[]
} {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, "text/xml");
  const notes: MusicXmlNoteEvent[] = [];
  const measureTimes = new Map<number, number>();
  const visualTicks: number[] = [];
  
  const parts = xmlDoc.querySelectorAll("part");
  if (parts.length === 0) return { notes: [], duration: 0, measureTimes: new Map(), visualTicks: [] };

  const firstPart = parts[0];
  const measures = firstPart.querySelectorAll("measure");
  
  let currentTime = 0;
  let divisions = 1;
  let tempo = 120;
  
  const soundTempo = xmlDoc.querySelector("sound[tempo]")?.getAttribute("tempo");
  if (soundTempo) tempo = parseInt(soundTempo);
  
  measures.forEach((measure, mIdx) => {
    measureTimes.set(mIdx + 1, currentTime);
    
    let measureClock = 0; // in divisions
    let lastNoteDuration = 0;
    let maxMeasureClock = 0;

    const elements = Array.from(measure.children);
    const measureVisualTicks = new Set<number>();

    elements.forEach((el) => {
      const tagName = el.tagName.toLowerCase();

      if (tagName === 'attributes') {
        const divs = el.querySelector("divisions")?.textContent;
        if (divs) divisions = parseInt(divs);
      } else if (tagName === 'direction') {
        const mTempo = el.querySelector("sound[tempo]")?.getAttribute("tempo") || 
                       el.querySelector("metronome per-minute")?.textContent;
        if (mTempo) tempo = parseInt(mTempo);
      } else if (tagName === 'note') {
        const isRest = el.querySelector("rest");
        const pitch = el.querySelector("pitch");
        const durationVal = parseInt(el.querySelector("duration")?.textContent || "0");
        const isChord = el.querySelector("chord");
        const staff = el.querySelector("staff")?.textContent || "1";

        let noteStartTimeDivs = measureClock;
        if (isChord) {
          noteStartTimeDivs = measureClock - lastNoteDuration;
        }

        const safeDivisions = divisions || 1;
        const startTimeSeconds = currentTime + (noteStartTimeDivs / safeDivisions) * (60 / tempo);
        const durationSeconds = (durationVal / safeDivisions) * (60 / tempo);

        // OSMD Cursor advances for every unique voice entry in the score
        // We MUST track every entry across ALL staves to stay in sync with OSMD's internal index
        if (!isChord) {
            measureVisualTicks.add(startTimeSeconds);
        }

        // AUDIO FILTER: Still only play notes on Staff 1 for melody clarity
        if (pitch && !isRest && staff === "1") {
          const step = pitch.querySelector("step")?.textContent || "C";
          const octave = parseInt(pitch.querySelector("octave")?.textContent || "4");
          const alter = parseInt(pitch.querySelector("alter")?.textContent || "0");
          const midi = calculateMidi(step, octave, alter);

          notes.push({
            midi,
            time: startTimeSeconds,
            duration: durationSeconds,
            measure: mIdx + 1
          });
        }

        if (!isChord) {
          measureClock += durationVal;
          lastNoteDuration = durationVal;
        }
        
        if (measureClock > maxMeasureClock) maxMeasureClock = measureClock;

      } else if (tagName === 'backup') {
        const duration = parseInt(el.querySelector("duration")?.textContent || "0");
        measureClock -= duration;
      } else if (tagName === 'forward') {
        const duration = parseInt(el.querySelector("duration")?.textContent || "0");
        measureClock += duration;
      }
    });

    // Add all unique ticks from this measure to global list
    // Ensure we don't have jitter from precision errors by using toFixed
    const currentMeasureTicks = Array.from(measureVisualTicks).sort((a,b) => a-b);
    currentMeasureTicks.forEach(t => visualTicks.push(t));

    const measureDurationSeconds = (maxMeasureClock / divisions) * (60 / tempo);
    currentTime += measureDurationSeconds;
  });

  // Global de-duplicate and sort to ensure absolute timeline integrity
  const finalTicks = Array.from(new Set(visualTicks.map(v => v.toFixed(4))))
    .map(v => parseFloat(v))
    .sort((a, b) => a - b);

  return {
    notes,
    duration: currentTime,
    measureTimes,
    visualTicks: finalTicks
  };
}

function calculateMidi(step: string, octave: number, alter: number): number {
  const steps: Record<string, number> = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };
  return (octave + 1) * 12 + steps[step] + alter;
}
