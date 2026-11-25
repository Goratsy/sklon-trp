export interface RegisterFormData {
  fullName: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  age?: string;
  gender?: string;
  agreementPersonalData: boolean;
  agreementService: boolean;
}
