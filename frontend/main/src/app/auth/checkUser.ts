'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { UserInfo, userSchema } from '@/shared/types/user';

export const checkForRefreshOnload = async (): Promise<boolean> => {
  const cookieStore = await cookies();
  const refresh = cookieStore.get('refresh');
  const access = cookieStore.get('access');

  return refresh !== undefined && access === undefined;
};

// specific case, let it be outside of auth-fetch classes
export const checkUserOnServerSide = async (): Promise<UserInfo | null> => {
  const cookieStore = await cookies();
  const access = cookieStore.get('access');

  if (!access) {
    return null;
  }

  const apiUrl = process.env.API_CORE_URL;

  if (!apiUrl) {
    console.error('|pY0ANiwevU|', 'api url is not defined');
    return null;
  }

  const url = new URL(`${apiUrl}/auth/verify`);


  const resultOfVerification = await fetch(url, {
    headers: {
      'Cookie': `access=${access?.value}`,
    },
  });

  if (!resultOfVerification.ok) {
    return null;
  }

  const json = await resultOfVerification.json();

  const { success, data } = z.safeParse(userSchema, json.user);

  if (!success) {
    console.error('|rqNHkj7AVD|', 'unexpected successfull response after user verification', data);
    return null;
  }

  return data;
};
