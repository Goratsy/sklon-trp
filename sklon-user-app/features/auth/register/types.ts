export interface RegisterFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  age?: string;
  gender?: string;
  agreementPersonalData: boolean;
  agreementService: boolean;
}
