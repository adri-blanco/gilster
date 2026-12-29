import useAppStore from "../stores/app-store";

// An expired access token is renewed on the next call to Spotify.
export const isLoggedIn = () => useAppStore((state) => !!state.refreshToken);
