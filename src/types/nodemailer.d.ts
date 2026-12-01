declare module 'nodemailer' {
  interface MailOptions {
    from: string;
    to: string;
    subject: string;
    text: string;
  }

  interface Transporter {
    verify(): Promise<boolean>;
    sendMail(options: MailOptions): Promise<unknown>;
  }

  function createTransport(options: {
    host: string;
    port: number;
    secure: boolean;
    auth?: {
      user: string;
      pass: string;
    };
  }): Transporter;

  export {createTransport};
}