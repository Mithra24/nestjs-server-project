import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateXsollaTokenDto } from '../dto/subscriptions.dto';
import * as base64 from 'base-64';
import axios from 'axios';
import * as jwt from 'jsonwebtoken';


@Injectable()
export class XsollaService {
  constructor(private readonly config: ConfigService) {}

  private merchantId = this.config.get<string>('XSOLLA_MERCHANT_ID');
  private apiKey = this.config.get<string>('XSOLLA_API_KEY') || '';
  private projectId = this.config.get<string>('XSOLLA_PROJECT_ID');



  async generateToken(
    createXsollaTokenDto: { userid: string; amount: number; currency: string },
  ): Promise<string> {
    const { userid, amount, currency } = createXsollaTokenDto;

    if (!userid || !amount || !currency) {
      throw new BadRequestException('userid, amount & currency are required');
    }

    const payload = {
      user: {
        id: String(userid), // required and must be a string
      },
      settings: {
        project_id: this.projectId,
        mode: 'sandbox', // remove this in production
        ui: {
          theme: 'default',
        },
      },
      purchase: {
        checkout: {
          amount: Number(amount),
          currency: currency,
        },
      },
    };

    // sign JWT (this is the "token" used in Pay Station)
    const token = jwt.sign(payload, this.apiKey, {
      algorithm: 'HS256',
      expiresIn: '15m', // optional
    });

    return token;
  }



  async getProjectData() {
    const url = `https://api.xsolla.com/merchant/v2/merchants/${this.merchantId}/projects`;

    const headers = {
      Authorization: `Basic ${base64.encode(`${this.merchantId}:${this.apiKey}`)}`,
      'Content-Type': 'application/json',
    };

    console.log(`project data is getting`);

    try {
      const response = await axios.get(url, { headers });
      console.log(`${response.data}`);

      return response.data; // this contains the list of projects
    } catch (error: any) {
      const errMsg = error.response?.data || error.message || 'Unknown error';
      console.error('Xsolla Project Fetch Error:', errMsg);

      throw new HttpException(
        `Xsolla error: ${errMsg}`,
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
