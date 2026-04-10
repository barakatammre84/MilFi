import { Configuration, PlaidApi, PlaidEnvironments } from "plaid";

const plaidClientId = process.env.PLAID_CLIENT_ID;
const plaidSecret = process.env.PLAID_SECRET;
const plaidEnv = process.env.PLAID_ENV || "sandbox";

if (!plaidClientId || !plaidSecret) {
  console.warn(
    "PLAID_CLIENT_ID and/or PLAID_SECRET not set. Plaid API calls will fail until credentials are configured."
  );
}

const configuration = new Configuration({
  basePath: PlaidEnvironments[plaidEnv] || PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      "PLAID-CLIENT-ID": plaidClientId || "",
      "PLAID-SECRET": plaidSecret || "",
    },
  },
});

export const plaidClient = new PlaidApi(configuration);
