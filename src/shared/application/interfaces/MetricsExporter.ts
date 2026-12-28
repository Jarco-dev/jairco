export interface MetricsExport {
  contentType: string;
  content: string;
}

export interface MetricsExporter {
  export(): Promise<MetricsExport>;
}
