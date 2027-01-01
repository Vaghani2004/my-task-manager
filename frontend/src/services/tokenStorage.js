import { Preferences } from "@capacitor/preferences";

const TOKEN_KEY = "mtm_auth_token";
const THEME_KEY = "mtm_theme";

export const tokenStorage = {
  async getToken() {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    return value;
  },

  async setToken(token) {
    await Preferences.set({ key: TOKEN_KEY, value: token });
  },

  async removeToken() {
    await Preferences.remove({ key: TOKEN_KEY });
  },

  async getTheme() {
    const { value } = await Preferences.get({ key: THEME_KEY });
    return value;
  },

  async setTheme(theme) {
    await Preferences.set({ key: THEME_KEY, value: theme });
  },
};
