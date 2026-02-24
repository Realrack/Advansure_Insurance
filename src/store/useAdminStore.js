import {create} from 'zustand';
import {STATUS} from '../constants';
import {apis} from '../service/api';

export const useAdminStore = create((set, get) => ({
  employeeLeaves: async payload => {
    set({employeeLeavesStatus: STATUS.FETCHING});
    const response = await apis.employeeLeaves(payload);
    const {data} = response?.data;
    if (data) {
      set({
        employeeLeavesDetails: response?.data?.data,
        employeeLeavesStatus: STATUS.SUCCESS,
      });
    } else {
      set({employeeLeavesStatus: STATUS.ERROR});
    }
    return response;
  },
  getAllLeaves: async payload => {
    set({allLeavesStatus: STATUS.FETCHING});
    const response = await apis.allLeaves(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allLeavesDetails: response?.data?.data,
        allLeavesStatus: STATUS.SUCCESS,
      });
    } else {
      set({allLeavesStatus: STATUS.ERROR});
    }
    return response;
  },
  acceptLeave: async payload => {
    set({acceptedLeavesStatus: STATUS.FETCHING});
    const response = await apis.acceptLeave(payload);
    const {data} = response?.data;
    if (data) {
      set({
        acceptedLeavesStatus: STATUS.SUCCESS,
      });
    } else {
      set({acceptedLeavesStatus: STATUS.ERROR});
    }
  },
  rejectLeave: async payload => {
    set({rejectedLeavesStatus: STATUS.FETCHING});
    const response = await apis.rejectLeave(payload);
    const {data} = response?.data;
    if (data) {
      set({
        rejectedLeavesStatus: STATUS.SUCCESS,
      });
    } else {
      set({rejectedLeavesStatus: STATUS.ERROR});
    }
  },
  getEmployeeAttendance: async (uri, payload) => {
    set({employeeAttendanceStatus: STATUS.FETCHING});
    const response = await apis.employeeAttendance(uri, payload);
    const {data} = response?.data;
    if (data) {
      set({
        employeeAttendanceDetails: response?.data?.data,
        employeeAttendanceStatus: STATUS.SUCCESS,
      });
    } else {
      set({employeeAttendanceStatus: STATUS.ERROR});
    }
    return response;
  },
  getAttendanceHistory: async (uri, payload) => {
    set({attendanceHistoryStatus: STATUS.FETCHING});
    const response = await apis.attendanceHistory(uri, payload);
    const {data} = response?.data;
    if (data) {
      set({
        attendanceHistoryDetails: response?.data?.data,
        attendanceHistoryStatus: STATUS.SUCCESS,
      });
    } else {
      set({attendanceHistoryStatus: STATUS.ERROR});
    }
    return response;
  },
  getAttendanceByDate: async (uri, payload) => {
    set({attendanceHistoryStatus: STATUS.FETCHING});
    const response = await apis.attendanceByDate(uri, payload);
    const {data} = response?.data;
    if (data) {
      set({
        attendanceByDateDetails: response?.data?.data,
        attendanceHistoryStatus: STATUS.SUCCESS,
      });
    } else {
      set({attendanceHistoryStatus: STATUS.ERROR});
    }
    return response;
  },
}));
