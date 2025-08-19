import { MouseEvent, useContext, useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';
import { AuthContext } from '@/app/auth/provider';
import { ApiAuth } from '@/shared/api/auth';


export function UserIcon() {
  const { user, loggedIn, setUser } = useContext(AuthContext);
  const [showTooltip, setShowTooltip] = useState(false);

  const tooltipRef = useRef<HTMLDivElement>(null);
  const circleDivRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outClick = (e: PointerEvent) => {
      if (
        tooltipRef.current && e.target
        && e.target !== tooltipRef.current
        && e.target !== circleDivRef.current
        && !tooltipRef.current.contains(e.target as Node)
      ) {
        setShowTooltip(false);
      }
    };
    window.addEventListener('click', outClick);
    return () => { window.removeEventListener('click', outClick) };
  }, [showTooltip]);

  if (!loggedIn) {
    return null;
  }

  const firstLetter = user?.firstName ? user.firstName[0] : user?.email[0];

  const handleLogout = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const logoutResult = await ApiAuth.logout();
    if (logoutResult) {
      setUser(null);
    }
  };

  return (
    <>
      <div ref={tooltipRef} className={`${styles.userTooltip} ${showTooltip ? styles.visible : ''}`}>
        <div>
          {user?.firstName}
        </div>
        <div>
          <a href='' onClick={handleLogout}>Log out</a>
        </div>
      </div>
      <div id="user-circle-icon" ref={circleDivRef} className={styles.userIcon} onClick={() => setShowTooltip(v => !v)}>
        {firstLetter}
      </div>
    </>
  );
}
