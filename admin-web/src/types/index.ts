export type AuthProfile = {
  id: string;
  employeeNo: string | null;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
};

export type EmployeeItem = {
  _id: string;
  employeeNo: string;
  fullName: string;
  email: string;
  createdAt: string;
};

export type ReportItem = {
  _id: string;
  eventType: string;
  description: string;
  imageUrl: string;
  lat: number;
  lng: number;
  address: string;
  capturedAt: string;
  createdAt: string;
  employee: {
    _id: string;
    fullName: string;
    employeeNo: string;
    email: string;
  };
};