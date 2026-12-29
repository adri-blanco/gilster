import Constants from "expo-constants";
import SpotifyWebApi from "spotify-web-api-node";

const spotifyApi = new SpotifyWebApi({
  clientId: Constants.expoConfig?.extra?.spotifyClientId || "",
});

export default spotifyApi;
