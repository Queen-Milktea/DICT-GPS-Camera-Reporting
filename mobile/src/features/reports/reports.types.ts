export type ReportItem = {
  _id: string;
  eventType: string;
  description?: string;
  imageUrl: string;
  lat: number;
  lng: number;
  address: string;
  capturedAt: string;
  createdAt: string;
  project?: {
    _id: string;
    name: string;
    code?: string;
  };
};

export type CreateReportPayload = {
  projectId: string;
  eventType: string;
  description?: string;
  lat: number;
  lng: number;
  address: string;
  capturedAt: string;
  imageFile: { uri: string; name: string; type: string };
};