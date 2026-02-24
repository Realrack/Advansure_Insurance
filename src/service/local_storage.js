/* eslint-disable no-unused-vars */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  LOGIN_DATA: '@logindata',
};

export const storeData = async (key, value) => {
  try {
    let data = value;
    if (typeof value === 'object') {
      data = JSON.stringify(value);
    }
    await AsyncStorage.setItem(key, data);
  } catch (e) {
    throw e;
  }
};

export const getData = async (key, fallback = '') => {
  try {
    const data = await AsyncStorage.getItem(key);
    try {
      const obj = JSON.parse(data);
      return obj;
    } catch (e) {
      return data;
    }
  } catch (e) {
    console.error(e);
    return null;
    // throw e;
  }
};

export const deleteData = async key => {
  await AsyncStorage.removeItem(key);
};

const getAllData = async () => {
  let keys = [STORAGE_KEYS];
  try {
    keys = await AsyncStorage.getAllKeys();
  } catch (e) {
    // read key error
    throw e;
  }

  console.error(keys);
  return keys;
};

const deleteAllData = async () => {
  let keys = await getAllData();
  try {
    await AsyncStorage.clear();
  } catch (e) {
    // remove error
  }
};

export const StorageService = {
  storeData,
  getData,
  deleteData,
  getAllData,
  deleteAllData,
};
