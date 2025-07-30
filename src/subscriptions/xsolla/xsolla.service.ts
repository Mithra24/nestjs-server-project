import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateXsollaTokenDto } from '../dto/subscriptions.dto';
import * as base64 from 'base-64';
import axios from 'axios';

@Injectable()
export class XsollaService {
  constructor(private readonly config: ConfigService) {}

  private merchantId = this.config.get<string>('XSOLLA_MERCHANT_ID');
  private apiKey = this.config.get<string>('XSOLLA_API_KEY') || '';
  private projectId = this.config.get<string>('XSOLLA_PROJECT_ID');

  async generateToken(createXsollaTokenDto: {
    userid: string;
    amount: number;
    currency: string;
  }): Promise<any> {
    const { userid, amount, currency } = createXsollaTokenDto;

    if (!userid || !amount || !currency) {
      throw new BadRequestException('userid, amount & currency are required');
    }

    const resp = await fetch(
      `https://api.xsolla.com/merchant/v2/merchants/${this.merchantId}/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Basic ' + btoa(`${this.merchantId}:${this.apiKey}`),
        },
        body: JSON.stringify({
          purchase: {
            checkout: {
              currency: currency,
              amount: amount,
            },
            subscription: {
              gift: {
                recipient: 'test_recipient_v1',
                email: 'recipient_email@email.com',
              },
            },
          },
          settings: {
            currency: 'USD',
            language: 'en',
            project_id: 286930,
            ui: {
              components: {
                virtual_currency: { custom_amount: true },
              },
              desktop: {
                virtual_item_list: {
                  button_with_price: true,
                  layout: 'list',
                },
              },
              size: 'medium',
            },
          },
          user: {
            country: {
              allow_modify: true,
              value: 'US',
            },
            age: 19,
            email: {
              value: 'likithvaibhav@dumadu.com',
            },
            id: { value: 'user_2' },
            name: { value: 'Vaibhav' },
          },
        }),
      },
    );

    const data = await resp.json();
    console.log('the data is : ' + data);
    if (data) {
      return {
        message: 'success',
        data,
      };
    }
  }

  async getXsollaAccounts(user_id: string): Promise<any> {
    if (!user_id) {
      throw new BadRequestException('userid does not exists');
    }
    const query = new URLSearchParams({ mode: 'string' }).toString();

    const resp = await fetch(
      `https://api.xsolla.com/merchant/v2/projects/${286930}/users/${user_id}/payment_accounts?${query}`,
      {
        method: 'GET',
        headers: {
          Authorization: 'Basic ' + btoa('<merchant_id>:<api_key>'),
        },
      },
    );

    const data = await resp.text();
    if (data) {
      return data;
    } else {
      throw new InternalServerErrorException('data is not there');
    }
  }

  async getSubscriptionsData() {
    const subscriptionId = 'Y3P2Tzs2';
    const resp = await fetch(
      `https://api.xsolla.com/merchant/v2/projects/286930/subscriptions/${subscriptionId}`,
      {
        method: 'GET',
        headers: {
          Authorization: 'Basic ' + btoa(`${this.merchantId}:${this.apiKey}`),
        },
      },
    );

    const data = await resp.text();
    console.log(data);
  }
}
