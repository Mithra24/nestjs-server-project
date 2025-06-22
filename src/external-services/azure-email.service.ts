import { EmailClient, EmailMessage } from '@azure/communication-email';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AzureEmailService {
  private emailClient: EmailClient;

  constructor() {
    const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;

    if (!connectionString) {
      throw new Error(
        'Azure Communication Service connection string is not set',
      );
    }

    this.emailClient = new EmailClient(connectionString);
  }

  async sendResetEmail(toEmail: string, resetToken: string) {
    const emailMessage: EmailMessage = {
      senderAddress: 'your-verified-email@yourdomain.com', // from Azure portal
      content: {
        subject: 'Reset Your Password',
        plainText: `Hi there! Click the link below to reset your password:\n\nhttps://www.tinyninza.com/reset-pass?token=${resetToken}`,
        html: `
                <p><strong>Hi there!</strong></p>
                <p>Click the link below to reset your password:</p>
                <p><a href="https://www.tinyninza.com/reset-pass?token=${resetToken}" target="_blank">
                Reset your password
                </a></p>
                <br/>
                <p>If you didn’t request a password reset, you can ignore this email.</p>
            `,
      },
      recipients: {
        to: [{ address: toEmail }],
      },
    };

    const poller = await this.emailClient.beginSend(emailMessage);
    const response = await poller.pollUntilDone();
    console.log(`Email sent! Message ID: ${response.id}`);
  }
}
