export type AuthProfile = {
  id: string;
  employeeNo: string | null;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
};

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
};