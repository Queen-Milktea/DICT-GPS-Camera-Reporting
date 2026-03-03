export type ProjectItem = {
  _id: string;
  name: string;
  code?: string;
  description?: string;
  isActive: boolean;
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
  project?: {
    _id: string;
    name: string;
    code?: string;
    description?: string;
  };
};

export type EmployeeItem = {
  _id: string;
  employeeNo: string;
  fullName: string;
  email: string;
  createdAt: string;
  assignedProjects?: Array<{ _id: string; name: string; code?: string }>;
};