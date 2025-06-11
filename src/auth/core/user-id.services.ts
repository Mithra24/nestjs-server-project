import { Injectable, BadRequestException } from '@nestjs/common';
import { decode as jwtDecode } from 'jsonwebtoken';
import { TokenService } from './token.service';
import { Request as ExpressRequest } from 'express';

@Injectable()
export class UserIdService {
  constructor(private readonly tokenService: TokenService) {}

  // Method to extract user ID from the token
  extractUserId(req: ExpressRequest): string {
    // Extract the token
    const token = this.tokenService.extractTokenfromRequest(req);

    if (!token) {
      throw new BadRequestException('Authorization not found');
    } else {
      try {
        // Decode the token using JWT secret (replace 'your-secret-key' with your actual secret)
        const decodedData =  this.tokenService.validateToken(token);

        // Ensure 'sub' (subject/userId) is present
        if (!decodedData || !decodedData.userId) {
          throw new BadRequestException('User ID not found in token');
        }

        // Return the user ID (commonly stored in 'sub')
        return decodedData.userId;
      } catch (error) {
        throw new BadRequestException('Invalid or expired token');
      }
    }
  }
}
