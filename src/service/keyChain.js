/* eslint-disable no-unused-vars */
import dayjs from 'dayjs';
import * as Keychain from 'react-native-keychain';
//@flow

export const setLoginCredentials = async data => {
  try {
    const response = await Keychain.setGenericPassword(
      dayjs().format('x'),
      data,
    );
    return {status: true, response};
  } catch (e) {
    return {status: false, error: e};
  }
};

export const getLoginCredentials = async () => {
  try {
    const credentials = await Keychain.getGenericPassword();
    if (credentials) {
      let loginData = credentials.username && credentials.password;

      return Object.assign(
        {},
        {loginData: credentials.password},
        {
          timestamp: credentials.username,
        },
      );
    }
    return false;
  } catch (e) {
    return false;
  }
};

export const resetLoginCredentials = async () => {
  try {
    const reset = await Keychain.resetGenericPassword();
    return reset;
  } catch (e) {
    return false;
  }
};
