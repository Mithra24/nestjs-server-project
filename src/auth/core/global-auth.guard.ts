import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { DefaultAuthGuard } from "../jwt/core/default-auth.guard";
import { ACGuard } from "nest-access-control";
import { excludedControllers } from "./exclusion.config";

@Injectable()
export class GlobalAuthGuard implements CanActivate {
  constructor(
    private readonly defaultAuthGuard: DefaultAuthGuard,
    private readonly acGuard: ACGuard
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const controller = context.getClass();
    const moduleRef = controller?.prototype?.constructor?.module?.name || "";

    // Check if the controller is excluded
    if (excludedControllers.includes(controller.name)) {
      return true;
    }

    // Execute DefaultAuthGuard for JWT Authentication
    const jwtAuthGuardResult = await this.defaultAuthGuard.canActivate(context);
    if (!jwtAuthGuardResult) {
      return false;
    }

    // Execute ACGuard for Access Control
    const acGuardResult = await this.acGuard.canActivate(context);
    return acGuardResult;
  }
}
