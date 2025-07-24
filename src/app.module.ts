import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { StripeModule } from './stripe/stripe.module';
import { PlansModule } from './plans/plans.module';
import { AppProjectsModule } from './app-projects/app-projects.module';
import { RevenueCatModule } from './revenue-cat/revenue-cat.module';
import { ExternalServicesModule } from './external-services/external-services.module';
import { PromotionsModule } from './promotions/promotions.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    SubscriptionsModule,
    HealthModule,
    PrismaModule,
    StripeModule,
    PlansModule,
    AppProjectsModule,
    RevenueCatModule,
    ExternalServicesModule,
    PromotionsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
