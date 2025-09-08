export interface SystemConfiguration {
  rappelsActifs: boolean;
  rapportsActifs: boolean;
  emailSender: string;
  smtpConfig: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    }
  }
}
