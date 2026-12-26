/**
 * Spotify OAuth 2.0 Authorization Code with PKCE (browser-only, no client secret).
 * Stores short-lived tokens in sessionStorage (never stores passwords).
 */

export const SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize";
export const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";

export const DEFAULT_SCOPES = [
  "playlist-read-private",
  "playlist-read-collaborative",
  "playlist-modify-public",
  "playlist-modify-private",
  "user-read-private",
  "ugc-image-upload"
];

const SESSION_KEYS = {
  tokens: "sps_spotify_tokens_v1",
  verifier: "sps_pkce_verifier_v1",
  state: "sps_oauth_state_v1",
  pendingClientId: "sps_oauth_client_id_v1"
};

function getWebCrypto(cryptoImpl) {
  const c = cryptoImpl || globalThis.crypto;
  if (!c || !c.getRandomValues || !c.subtle) {
    throw new Error("Web Crypto API is required for PKCE authentication (use HTTPS or 127.0.0.1).");
  }
  return c;
}

export function base64UrlEncode(bytes) {
  let binary = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function generateRandomString(length = 64, cryptoImpl) {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  const c = getWebCrypto(cryptoImpl);
  const values = new Uint8Array(length);
  c.getRandomValues(values);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += charset[values[i] % charset.length];
  }
  return out;
}

export async function generateCodeChallenge(codeVerifier, cryptoImpl) {
  const c = getWebCrypto(cryptoImpl);
  const data = new TextEncoder().encode(codeVerifier);
  const digest = await c.subtle.digest("SHA-256", data);
  return base64UrlEncode(new Uint8Array(digest));
}

export function getDefaultRedirectUri(loc = globalThis.location) {
  if (!loc) return "";
  return loc.origin + loc.pathname;
}

export function validateClientId(clientId) {
  const cleaned = String(clientId || "").trim();
  if (!cleaned) return { valid: false, error: "Enter your Spotify Client ID first." };
  if (!/^[a-fA-F0-9]{32}$/.test(cleaned)) {
    return {
      valid: false,
      error: "A Spotify Client ID is normally a 32-character hexadecimal string from the Spotify Developer Dashboard."
    };
  }
  return { valid: true, value: cleaned };
}

export async function buildAuthorizationUrl({
  clientId,
  redirectUri,
  scopes = DEFAULT_SCOPES,
  storage = globalThis.sessionStorage,
  cryptoImpl
}) {
  const check = validateClientId(clientId);
  if (!check.valid) throw new Error(check.error);
  if (!redirectUri) throw new Error("Redirect URI is required.");

  const codeVerifier = generateRandomString(64, cryptoImpl);
  const codeChallenge = await generateCodeChallenge(codeVerifier, cryptoImpl);
  const state = generateRandomString(24, cryptoImpl);

  if (storage) {
    storage.setItem(SESSION_KEYS.verifier, codeVerifier);
    storage.setItem(SESSION_KEYS.state, state);
    storage.setItem(SESSION_KEYS.pendingClientId, check.value);
  }

  const params = new URLSearchParams({
    response_type: "code",
    client_id: check.value,
    scope: scopes.join(" "),
    redirect_uri: redirectUri,
    state,
    code_challenge_method: "S256",
    code_challenge: codeChallenge
  });

  return {
    url: `${SPOTIFY_AUTH_URL}?${params.toString()}`,
    state,
    codeVerifier,
    codeChallenge
  };
}

export function saveTokens(tokenData, storage = globalThis.sessionStorage, now = Date.now()) {
  if (!storage) return null;
  const expiresInSec = Number(tokenData.expires_in || 3600);
  const record = {
    access_token: tokenData.access_token,
    token_type: tokenData.token_type || "Bearer",
    scope: tokenData.scope || "",
    refresh_token: tokenData.refresh_token || null,
    expires_at: now + expiresInSec * 1000,
    client_id: tokenData.client_id || null
  };
  storage.setItem(SESSION_KEYS.tokens, JSON.stringify(record));
  return record;
}

export function loadTokens(storage = globalThis.sessionStorage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_KEYS.tokens);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.access_token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearTokens(storage = globalThis.sessionStorage) {
  if (!storage) return;
  storage.removeItem(SESSION_KEYS.tokens);
  storage.removeItem(SESSION_KEYS.verifier);
  storage.removeItem(SESSION_KEYS.state);
  storage.removeItem(SESSION_KEYS.pendingClientId);
}

export function isTokenExpired(tokens, now = Date.now(), bufferMs = 60_000) {
  if (!tokens || !tokens.expires_at) return true;
  return now >= tokens.expires_at - bufferMs;
}

export async function handleAuthCallback({
  search,
  redirectUri,
  clientId,
  storage = globalThis.sessionStorage,
  fetchImpl = globalThis.fetch,
  now = Date.now()
}) {
  const params = new URLSearchParams(search || "");
  const error = params.get("error");
  if (error) {
    clearTokens(storage);
    throw new Error(`Spotify authorization was declined or failed: ${error}`);
  }

  const code = params.get("code");
  const returnedState = params.get("state");
  if (!code) return null;

  const expectedState = storage?.getItem(SESSION_KEYS.state);
  const codeVerifier = storage?.getItem(SESSION_KEYS.verifier);
  const effectiveClientId = clientId || storage?.getItem(SESSION_KEYS.pendingClientId);

  if (!expectedState || returnedState !== expectedState) {
    clearTokens(storage);
    throw new Error("OAuth state mismatch. Please try connecting to Spotify again.");
  }
  if (!codeVerifier) {
    clearTokens(storage);
    throw new Error("Missing PKCE code verifier in session. Please start sign-in again.");
  }
  if (!effectiveClientId) {
    throw new Error("Missing Spotify Client ID for token exchange.");
  }

  const body = new URLSearchParams({
    client_id: effectiveClientId,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier
  });

  const response = await fetchImpl(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = payload.error_description || payload.error || `HTTP ${response.status}`;
    throw new Error(`Spotify token exchange failed: ${msg}`);
  }

  storage?.removeItem(SESSION_KEYS.verifier);
  storage?.removeItem(SESSION_KEYS.state);
  storage?.removeItem(SESSION_KEYS.pendingClientId);

  return saveTokens({ ...payload, client_id: effectiveClientId }, storage, now);
}

export async function refreshAccessToken({
  clientId,
  storage = globalThis.sessionStorage,
  fetchImpl = globalThis.fetch,
  now = Date.now()
}) {
  const existing = loadTokens(storage);
  if (!existing || !existing.refresh_token) {
    throw new Error("Your Spotify session expired and no refresh token is available. Please sign in again.");
  }
  const effectiveClientId = clientId || existing.client_id;
  if (!effectiveClientId) {
    throw new Error("Missing Spotify Client ID for token refresh.");
  }

  const body = new URLSearchParams({
    client_id: effectiveClientId,
    grant_type: "refresh_token",
    refresh_token: existing.refresh_token
  });

  const response = await fetchImpl(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    clearTokens(storage);
    const msg = payload.error_description || payload.error || `HTTP ${response.status}`;
    throw new Error(`Session refresh failed (${msg}). Please reconnect your Spotify account.`);
  }

  return saveTokens(
    {
      ...payload,
      refresh_token: payload.refresh_token || existing.refresh_token,
      client_id: effectiveClientId
    },
    storage,
    now
  );
}
