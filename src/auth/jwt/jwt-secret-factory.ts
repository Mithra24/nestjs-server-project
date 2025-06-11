import { JWT_SECRET_KEY_PROVIDER_NAME } from "src/constants";
import { SecretsManagerService } from "../secrets/secrets-manager.service";
import { EnumSecretsNameKey } from "../secrets/secrets-name-key.enum";

export const jwtSecretFactory = {
  provide: JWT_SECRET_KEY_PROVIDER_NAME,
  useFactory: async (
    secretsService: SecretsManagerService
  ): Promise<string> => {
    const secret = await secretsService.getSecret<string>(
      EnumSecretsNameKey.JwtSecretKey
    );
    if (secret) {
      return secret;
    }
    throw new Error("jwtSecretFactory missing secret");
  },
  inject: [SecretsManagerService],
};
