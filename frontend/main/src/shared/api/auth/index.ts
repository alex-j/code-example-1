import { z } from 'zod';
import { commonAuthApiResponseSchema, CommonAuthApiResponse, userApiResponseSchema, UserApiResponse } from './schemas';
import { ApiFetch } from '../fetch.class';

class ApiFetchAuth extends ApiFetch {

  public getGoogleAuthStartUrl () {
    const url = new URL(`${this.proxifiedApiUrl}/auth/google`);
    return url.toString();
  }

  public async checkGoogleAuthCode (code: string): Promise<{ success: true; data: CommonAuthApiResponse } | { success: false }> {
    const searchParams = new URLSearchParams();
    searchParams.append('code', code);

    const url = new URL(`${this.proxifiedApiUrl}/auth/google/callback?${searchParams}`);

    const { ok, json } = await this.fetchJson({ url: url.toString() });
    if (!ok) {
      return { success: false };
    }

    const { success, data: loginData } = z.safeParse(commonAuthApiResponseSchema, json);

    if (!success) {
      console.error('|k9HRUVsdWt|', 'Unexpected response while checking Google callback code');
      return { success: false };
    }

    return { success: true, data: loginData };
  }

  public async refresh (): Promise<{ success: true; data: UserApiResponse } | { success: false }> {
    const url = new URL(`${this.proxifiedApiUrl}/auth/refresh`);
    const { ok, json } = await this.fetchJson({ url: url.toString(), method: 'POST' });

    if (!ok) {
      return { success: false };
    }

    const { success, data: userData } = z.safeParse(userApiResponseSchema, json.user);

    if (!success) {
      console.error('|B1uSQBexld|', 'Unexpected response after auth-refresh');
      return { success: false };
    }

    return { success: true, data: userData };
  }

  public getPathForServerVerification () {
    return '/auth/verify';
  }

  public async logout (): Promise<boolean> {
    const url = new URL(`${this.proxifiedApiUrl}/auth/logout`);
    const logoutResult = await fetch(url, { method: 'POST' });
    return logoutResult.ok;
  }

}

export const ApiAuth = new ApiFetchAuth();
