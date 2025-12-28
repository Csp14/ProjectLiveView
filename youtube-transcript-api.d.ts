declare module 'youtube-transcript-api' {
  export interface TranscriptSegment {
    text: string;
    start: string;
    dur: string;
  }

  export interface TranscriptTrack {
    language: string;
    languageCode?: string;
    transcript: TranscriptSegment[];
  }

  export interface Language {
    label: string;
    languageCode: string;
  }

  export interface TranscriptResponse {
    id: string;
    title: string;
    tracks: TranscriptTrack[];
    languages?: Language[];
    isLive: boolean;
  }

  export interface AxiosOptions {
    headers?: Record<string, string>;
    timeout?: number;
    [key: string]: unknown;
  }

  export interface RequestConfig {
    headers?: Record<string, string>;
    [key: string]: unknown;
  }

  export default class TranscriptClient {
    constructor(axiosOptions?: AxiosOptions);
    ready: Promise<void>;
    getTranscript(videoId: string, config?: RequestConfig): Promise<TranscriptResponse>;
    bulkGetTranscript(videoIds: string[], config?: RequestConfig): Promise<TranscriptResponse[]>;
  }
}
