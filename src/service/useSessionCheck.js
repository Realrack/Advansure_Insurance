import {useEffect, useState} from 'react';
import {APP_MODE, useAppStore} from '../store/useAppStore';
import {useCrmStore} from '../store/useCrmStore';
import {apis} from './api';
import {getLoginCredentials, resetLoginCredentials} from './keyChain';
import {STORAGE_KEYS, deleteData} from './local_storage';

const checkUserStatus = async payload => {
  try {
    const response = await apis.checkSession(payload);
    return response?.data;
  } catch (error) {}
};

export const useSessionCheck = () => {
  const appMode = useAppStore(s => s.appMode);
  const hydrateApp = useAppStore(s => s.hydrateApp);
  const logout = useCrmStore(s => s.logout);
  const [loginData, setLoginData] = useState(null);
  const setUserId = useAppStore(s => s.setUserId);
  const setIsAdmin = useAppStore(s => s.setIsAdmin);
  const setVendorId = useAppStore(s => s.setVendorId);

  useEffect(() => {
    const fetchLoginData = async () => {
      try {
        const data = await getLoginCredentials();
        const parsedData = data ? JSON.parse(data.loginData) : null;
        setLoginData(parsedData);
      } catch (error) {}
    };
    fetchLoginData();
  }, [appMode]);

  useEffect(() => {
    if (appMode === APP_MODE.APP && loginData) {
      const intervalId = setInterval(async () => {
        try {
          const response = await checkUserStatus({
            phone: loginData?.employer_phone,
            password: loginData?.employer_password,
          });

          if (response?.is_logout) {
            await resetLoginCredentials();
            await deleteData(STORAGE_KEYS.LOGIN_DATA);
            setUserId(null);
            setIsAdmin(null);
            setVendorId(null);
            await hydrateApp();
            await logout();
          }
        } catch (error) {}
      }, 60000); // Check every minute

      return () => clearInterval(intervalId);
    }
  }, [
    appMode,
    loginData,
    hydrateApp,
    logout,
    setUserId,
    setIsAdmin,
    setVendorId,
  ]);
};
