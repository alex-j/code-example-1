'use client';

import { createContext, useCallback, useEffect, useState } from 'react';
import { UserInfo } from '@/shared/types/user';
import { ApiAuth } from '@/shared/api/auth';

type AuthContextValue = {
  verified: boolean;
  loggedIn: boolean;
  user: UserInfo | null;
  setVerified: (v: boolean) => void;
  setUser: (u: UserInfo | null) => void;
};

const defaultValue: AuthContextValue = {
  verified: false,
  loggedIn: false,
  user: null,
  setVerified: () => { },
  setUser: () => { },
};

export const AuthContext = createContext(defaultValue);


export type AuthContextProviderProps = {
  defaultLoggedIn: boolean;
  defaultVerified: boolean;
  defaultUser: UserInfo | null;
  refreshOnload: boolean;
};

type AuthContextProviderPropsWithChildren = {
  children: React.ReactNode;
} & AuthContextProviderProps;


export const AuthContextProvider: React.FC<AuthContextProviderPropsWithChildren> = ({
  children,
  defaultLoggedIn,
  defaultVerified,
  defaultUser,
  refreshOnload
}) => {

  const [verified, setVerified] = useState(defaultVerified);
  const [loggedIn, setLoggedIn] = useState(defaultLoggedIn);

  const [user, setUser] = useState(defaultUser);

  const handleSetUser = (userInfo: UserInfo | null) => {
    setUser(userInfo);

    if (userInfo !== null) {
      setLoggedIn(true);
      setVerified(true);
      return;
    }

    setLoggedIn(false);
  };

  const value: AuthContextValue = {
    verified,
    loggedIn,
    user,
    setVerified,
    setUser: handleSetUser
  };

  const handleRefreshOnLoad = useCallback(async () => {
    const refreshResult = await ApiAuth.refresh();

    setVerified(true);

    if (!refreshResult.success) {
      return;
    }

    setLoggedIn(true);
    setUser(refreshResult.data);
  }, []);

  useEffect(() => {
    if (refreshOnload) {
      handleRefreshOnLoad();
    }
  }, [handleRefreshOnLoad, refreshOnload]);


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
