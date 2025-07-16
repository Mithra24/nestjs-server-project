import { SendEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AwsEmailServices {
  private sesClient: SESClient;
  private senderMail: string;

  
  constructor(private readonly configService: ConfigService) {
    const region = configService.get<string>('AWS_REGION');
    const accessKeyId = configService.get<string>('AWS_ACCESS_KEY');
    const secretAccessKey = configService.get<string>('AWS_SECRET_KEY');
    const fromMail = configService.get<string>('ACCOUNT_RECOVERY_EMAIL_SEND_ADDRESS') || "";

    if (!region || !accessKeyId || !secretAccessKey) {
      throw new Error('Missing AWS SES configuration values');
    }

    this.sesClient = new SESClient({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    this.senderMail = fromMail;
    
  }

  async sendEmail(
    toEmail: string, resetToken: string
  ) {
    const params = {
      Destination: {
        ToAddresses: [toEmail],
      },
      Message: {
        Body: {
          Html: {
            Charset: 'UTF-8',
            Data: `
                <p><strong>Hi there!</strong></p>
                <p>Click the link below to reset your password:</p>
                <p><a href="https://www.tinyninza.com/reset-pass?token=${resetToken}" target="_blank">
                Reset your password
                </a></p>
                <br/>
                <p>If you didn’t request a password reset, you can ignore this email.</p>
            `,
          },
          Text: {
            Charset: 'UTF-8',
            Data: `Hi there! Click the link below to reset your password:\n\nhttps://www.tinyninza.com/reset-pass?token=${resetToken}`,
          },
        },
        Subject: {
          Charset: 'UTF-8',
          Data: 'Reset Your Password',
        },
      },
      Source: this.senderMail,
    };

    const command = new SendEmailCommand(params);
    return this.sesClient.send(command);
  }

  async sendVerificationEmail(
    toEmail: string, verifactionToken: string
  ) {
    const params = {
      Destination: {
        ToAddresses: [toEmail],
      },
      Message: {
        Body: {
          Html: {
            Charset: 'UTF-8',
            Data: `
                <p><strong>Hi there!</strong></p>
                <p>Click the link below to verify your mail:</p>
                <p><a href="https://www.tinyninza.com/verify-email?token=${verifactionToken}" target="_blank">
                Verify your Account
                </a></p>
                <br/>
                
            `,
          },
          Text: {
            Charset: 'UTF-8',
            Data: `Hi there! Click the link below to verify your account:\n\nhttps://www.tinyninza.com/verify-email?token=${verifactionToken}`,
          },
        },
        Subject: {
          Charset: 'UTF-8',
          Data: 'Account Verification',
        },
      },
      Source: this.senderMail,
    };

    const command = new SendEmailCommand(params);
    return this.sesClient.send(command);
  }
}
