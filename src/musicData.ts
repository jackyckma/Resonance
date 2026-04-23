
export interface TongueDrumHint {
  bar: number;
  chord: string;
  note: string;
}

export interface Song {
  id: string;
  title: string;
  composer: string;
  xml: string; // Switched from 'abc' to 'xml' for direct processing
}

export const SCHUMANN_ABC_COLLECTION = ``;
