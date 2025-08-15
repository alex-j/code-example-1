'use client';

import { use, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import styles from './styles.module.css';
import { GoogleButton } from './GoogleButton';
import { UserIcon } from './UserIcon';
import { popupCenter } from '@/utils/window';
import { broadcastChannelName, broadcastMessageSchema } from '@/shared/types/user';
import { AuthContext } from '@/app/auth/provider';
import { ApiAuth } from '@/shared/api/auth';

export function BottomPanel () {

  const [opened, setOpened] = useState(true);
  const newWindowRef = useRef<Window | null>(null);
  const { setUser, setVerified, loggedIn } = use(AuthContext);

  const handleGoogleButtonClick = () => {
    const url = ApiAuth.getGoogleAuthStartUrl();
    const newWindow = popupCenter({ url: url.toString(), title: 'Google auth', h: 500, w: 400 });
    newWindowRef.current = newWindow;
  };

  useEffect(() => {
    const bc = new BroadcastChannel(broadcastChannelName);
    bc.onmessage = (event: MessageEvent) => {
      // cross-Origin-Opener-Policy policy would block the window.close call.
      // newWindowRef.current?.close();

      const message = event.data;
      const { success, data } = z.safeParse(broadcastMessageSchema, message);

      if (!success || !data.success) {
        console.error('|zsFeqI8T4q|', 'smth went wrong while logging in via google');
        return;
      }

      const userInfo = data.userInfo;

      // set context provider values
      setVerified(true);
      setUser(userInfo);

    };


    return function cleanUp () {
      bc.close();
    };
  }, [setUser, setVerified]);

  return (
    <div className={`${styles['bottom-div']} ${opened ? styles['bottom-div-opened'] : ''}`}>
      <div className={styles['bottom-arrow-container']}>
        <button className={styles['button-arrow']} onClick={() => setOpened(v => !v)}>
          <div className={styles['bottom-arrow']} />
        </button>
      </div>
      <div className={styles['bottom-div-content']}>
        <div className={styles['bottom-div-other-content']}>

        </div>
        <div className={styles['google-sign-container']}>
          {!loggedIn && <GoogleButton onClick={() => handleGoogleButtonClick()} />}
          {loggedIn && <UserIcon />}
        </div>
      </div>
    </div>
  );
}
