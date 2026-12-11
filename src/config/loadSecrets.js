const {
  SecretsManagerClient,
  GetSecretValueCommand
} = require("@aws-sdk/client-secrets-manager");

async function loadSecrets() {
  const region = process.env.AWS_REGION || "ap-south-1";
  const secretName = process.env.DB_SECRET_NAME;

  if (!secretName) {
    throw new Error("DB_SECRET_NAME is not configured");
  }

  const client = new SecretsManagerClient({ region });

  const response = await client.send(
    new GetSecretValueCommand({
      SecretId: secretName
    })
  );

  if (!response.SecretString) {
    throw new Error("Database secret has no SecretString");
  }

  const secret = JSON.parse(response.SecretString);

  const requiredKeys = [
    "DB_HOST",
    "DB_PORT",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD"
  ];

  for (const key of requiredKeys) {
    if (!secret[key]) {
      throw new Error(`Missing ${key} in database secret`);
    }
    process.env[key] = String(secret[key]);
  }
}

module.exports = loadSecrets;
