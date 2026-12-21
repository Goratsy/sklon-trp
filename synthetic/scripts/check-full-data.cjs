const fs = require('node:fs');
const crypto = require('node:crypto');

const manifestPath = process.env.TEST_ACCOUNTS_FILE;
if (!manifestPath)
  throw new Error('Set TEST_ACCOUNTS_FILE to a local manifest outside the repository');

const accounts = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
if (!Array.isArray(accounts) || accounts.length < 25)
  throw new Error('At least 25 test accounts are required');

const ids = new Set();
const paths = new Set();
const tokens = new Set();
for (const [index, account] of accounts.entries()) {
  if (
    !account.id ||
    !account.storageState ||
    ids.has(account.id) ||
    paths.has(account.storageState)
  ) {
    throw new Error(`Account ${index + 1} lacks a unique ID or storage state path`);
  }
  ids.add(account.id);
  paths.add(account.storageState);
  const state = JSON.parse(fs.readFileSync(account.storageState, 'utf8'));
  const origin = state.origins?.find((entry) => entry.origin === 'http://45.130.171.211');
  const values = Object.fromEntries(
    (origin?.localStorage || []).map((item) => [item.name, item.value]),
  );
  if (!values.sklon_access_token || Number(values.sklon_token_expires_at) <= Date.now()) {
    throw new Error(`Account ${index + 1} has no current access token for the test origin`);
  }
  const fingerprint = crypto.createHash('sha256').update(values.sklon_access_token).digest('hex');
  if (tokens.has(fingerprint))
    throw new Error(`Account ${index + 1} shares a token with another account`);
  tokens.add(fingerprint);
}

console.log(
  JSON.stringify({
    accounts: accounts.length,
    uniqueIds: ids.size,
    uniqueStates: paths.size,
    uniqueTokens: tokens.size,
    status: 'READY_FOR_MANUAL_ISOLATION_CHECK',
  }),
);
