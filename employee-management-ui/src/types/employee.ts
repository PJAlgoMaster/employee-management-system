export interface Employee {
  employeeID: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  hireDate: string;
  jobTitle?: string;
  // --- NEW FIELDS ---
  salary?: number;
  gender?: string;
  departmentID?: number;
}