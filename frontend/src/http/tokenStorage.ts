import type { TokenResponse } from "./httpTypes";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export const tokenStorage = {

    async getAccessToken(): Promise<string | null> {
        const cookie = await cookieStore.get(ACCESS_TOKEN_KEY);
        return cookie?.value ?? null;
    },

    async getRefreshToken(): Promise<string | null> {
        const cookie = await cookieStore.get(REFRESH_TOKEN_KEY);
        return cookie?.value ?? null;
    },

    setTokens(tokens: TokenResponse): void {
        cookieStore.set(
            ACCESS_TOKEN_KEY,
            tokens.accessToken
        );

        cookieStore.set(
            REFRESH_TOKEN_KEY,
            tokens.refreshToken
        );
    },

    clearTokens(): void {
        cookieStore.delete(ACCESS_TOKEN_KEY);
        cookieStore.delete(REFRESH_TOKEN_KEY);
    }

};