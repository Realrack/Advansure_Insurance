import {create} from 'zustand';
import {getLoginCredentials, setLoginCredentials} from '../service/keyChain';
import {STORAGE_KEYS, storeData} from '../service/local_storage';

export const APP_MODE = {
  LOGIN: 'LOGIN',
  APP: 'APP',
  LOADING: 'LOADING',
  APP_UPDATE: 'APP_UPDATE',
  RESIDENT: 'RESIDENT',
  GATEMAN: 'GATEMAN',
};

export const useAppStore = create((set, get) => ({
  appMode: null,
  loginData: null,
  authToken: null,
  userId: null,
  isAdmin: null,
  vendorId: null,
  salesStatus: null,
  isHr: null,
  isMeetingOTP: null,
  myEmployees: null,
  isMeetingManager: null,
  isTeamLeader: null,

  setAuthToken: token => {
    set({authToken: token});
  },
  setUserId: id => {
    set({userId: id});
  },
  setIsAdmin: res => {
    set({isAdmin: res});
  },
  setVendorId: id => {
    set({vendorId: id});
  },
  setIsHr: id => {
    set({isHr: id});
  },
  setMyEmployees: id => {
    set({myEmployees: id});
  },
  setIsMeetingOTP: id => {
    set({isMeetingOTP: id});
  },
  setIsMeetingManager: id => {
    set({isMeetingManager: id});
  },
  setIsTeamLeader: id => {
    set({isTeamLeader: id});
  },
  setSalesStatus: status => {
    set({salesStatus: status});
  },
  hydrateApp: async () => {
    try {
      const data = await getLoginCredentials();
      const loginData = data && JSON.parse(data?.loginData);
      if (loginData?.employer_id) {
        set({appMode: APP_MODE.APP});
        set({userId: loginData?.employer_id});
        set({isAdmin: loginData?.employer_position_id === 'admin'});
        set({vendorId: loginData?.company_id});
      } else {
        set({appMode: APP_MODE.LOGIN});
      }
    } catch (e) {
      set({appMode: APP_MODE.LOGIN});
    }
  },
  changeAppState: async appMode => {
    set({appMode});
  },
  setLoginData: async data => {
    try {
      set({appMode: APP_MODE.LOADING});
      if (data?.data) {
        const loginData = data?.data;
        await setLoginCredentials(JSON.stringify(loginData));
        await storeData(STORAGE_KEYS?.LOGIN_DATA, JSON.stringify(loginData));
        set({userId: loginData?.employer_id});
        set({isAdmin: loginData?.employer_position_id === 'admin'});
        set({vendorId: loginData?.company_id});
        set({appMode: APP_MODE.APP});
      }
    } catch (error) {
      set({appMode: APP_MODE.LOGIN});
    }
  },
}));
