/** Messages between the adapter and the synthesis process of Supertonic */

export type SpeechRequest =
    | { type: 'load'; modelDir: string; threads: number }
    | {
          type: 'speak';
          id: number;
          text: string;
          /** Language tag of the model */
          language: string;
          /** Index of the voice */
          voice: number;
          /** Steps that remove the noise: more is better and slower */
          steps: number;
          speed: number;
      }
    | { type: 'close' };

export type SpeechResponse =
    | { type: 'ready'; loadMs: number }
    | { type: 'fatal'; message: string }
    /** 16-bit mono PCM */
    | { type: 'audio'; id: number; pcm: Uint8Array; sampleRate: number; synthesisMs: number }
    | { type: 'error'; id: number; message: string };
