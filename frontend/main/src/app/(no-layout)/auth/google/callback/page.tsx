
'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { ApiAuth } from '@/shared/api/auth';
import { broadcastChannelName, BroadcastMessageSchema, UserInfo } from '@/shared/types/user';

export default function Page () {
  const searchParams = useSearchParams();
  const code = searchParams.get('code');

  const handleGoogleCode = useCallback(async (code: string) => {
    const result = await ApiAuth.checkGoogleAuthCode(code);

    const bc = new BroadcastChannel(broadcastChannelName);

    if (!result.success) {
      const message: BroadcastMessageSchema = {
        success: false
      };

      bc.postMessage(message);
      bc.close();

      return { success: false };
    }

    const loginData = result.data;

    const userInfo: UserInfo = {
      email: loginData.user.email,
      firstName: loginData.user.firstName,
      lastName: loginData.user.lastName
    };

    const message: BroadcastMessageSchema = {
      success: true,
      userInfo
    };
    bc.postMessage(message);

    bc.close();
    window.close();
  }, []);

  useEffect(() => {
    if (!code) {
      console.error('|WNAAVgkv4l|', 'no auth code from Google');
      return;
    }

    handleGoogleCode(code);
  }, [code, handleGoogleCode]);

  return (
    <div>
      Authentificating
    </div>
  );
}
