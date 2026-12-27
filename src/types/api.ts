export interface ProvenanceMeta {
  sourceName: string;
  geographicLevel: string;
  measurementType: string;
  coveragePercent?: number;
  lastSyncedAt?: string;
  limitations?: string;
}

export interface ProvenanceEnvelope<T> {
  data: T;
  provenance: ProvenanceMeta;
}
