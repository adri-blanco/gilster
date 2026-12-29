import { refreshAsync, TokenError, TokenResponse } from "expo-auth-session";
import useAppStore from "../stores/app-store";
import spotifyApi from "./spotify-api";

export function updateTokens(tokenResponse: TokenResponse) {
  const setAuth = useAppStore.getState().setAuth;

  spotifyApi.setAccessToken(tokenResponse.accessToken);
  if (tokenResponse.refreshToken) {
    spotifyApi.setRefreshToken(tokenResponse.refreshToken);
  }

  // Spotify doesn't always send a new refresh token; the old one is still valid.
  const refreshToken =
    tokenResponse.refreshToken || spotifyApi.getRefreshToken() || "";
  const expiresIn = tokenResponse.expiresIn || 0;

  setAuth(
    tokenResponse.accessToken,
    refreshToken,
    tokenResponse.issuedAt * 1000 + expiresIn * 1000
  );
}

async function refreshTokens() {
  try {
    const tokenResponse = await refreshAsync(
      {
        clientId: spotifyApi.getClientId() || "",
        refreshToken: spotifyApi.getRefreshToken() || "",
      },
      { tokenEndpoint: "https://accounts.spotify.com/api/token" }
    );

    updateTokens(tokenResponse);
  } catch (err) {
    console.error("Error refreshing access token:", err);
    // The session was revoked: clear it so Home asks to log in again.
    if (err instanceof TokenError && err.code === "invalid_grant") {
      useAppStore.getState().setAuth("", "", 0);
    }
  }
}

let refreshing: Promise<void> | null = null;

async function beforeApiCall() {
  const expiresAt = useAppStore.getState().expiresAt;

  if (new Date().getTime() > expiresAt - 10000) {
    // Shared: a refresh token may only work once, and calls can overlap.
    refreshing ??= refreshTokens().finally(() => {
      refreshing = null;
    });
    await refreshing;
  }
}

export const play = async (uri: string, device?: string) => {
  await beforeApiCall();

  return spotifyApi.play({ uris: [uri], device_id: device });
};

export const pause = async () => {
  await beforeApiCall();

  return spotifyApi.pause();
};

export const getDevice = async () => {
  await beforeApiCall();

  const answer = await spotifyApi.getMyDevices();
  const devices = answer.body.devices;

  const smartphones = devices.filter((device) => device.type === "Smartphone");
  const tablets = devices.filter((device) => device.type === "Tablet");

  return smartphones[0] || tablets[0] || null;
};
