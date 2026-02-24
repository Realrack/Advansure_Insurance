import {create} from 'zustand';
import {STATUS} from '../constants';
import {apis} from '../service/api';

export const useUserStore = create((set, get) => ({
  checkIn: async payload => {
    set({checkInStatus: STATUS.FETCHING});
    const response = await apis.checkIn(payload);
    const {message} = response?.data;
    if (message === 'SUCCESS') {
      set({
        checkInStatus: STATUS.SUCCESS,
      });
    } else {
      set({checkInStatus: STATUS.ERROR});
    }
    return response;
  },
  getDashBoardData: async payload => {
    set({dashBoardStatus: STATUS.FETCHING});
    const response = await apis.getDashBoardData(payload);
    const {data} = response?.data;
    if (data) {
      set({
        dashBoardData: response?.data?.data,
        dashBoardStatus: STATUS.SUCCESS,
      });
    } else {
      set({dashBoardStatus: STATUS.ERROR});
    }
    return response;
  },
  checkOut: async payload => {
    set({checkOutStatus: STATUS.FETCHING});
    const response = await apis.checkOut(payload);
    const {message} = response?.data;
    if (message === 'SUCCESS') {
      set({
        checkOutStatus: STATUS.SUCCESS,
      });
    } else {
      set({checkOutStatus: STATUS.ERROR});
    }
    return response;
  },
  earlyOut: async (uri, payload) => {
    set({earlyOutStatus: STATUS.FETCHING});
    const response = await apis.earlyOut(uri, payload);
    const {message} = response?.data;
    if (message === 'SUCCESS') {
      set({
        earlyOutStatus: STATUS.SUCCESS,
      });
    } else {
      set({earlyOutStatus: STATUS.ERROR});
    }
    return response;
  },
  getReportData: async (uri, payload) => {
    set({getReportStatus: STATUS.FETCHING});
    const response = await apis.getReportData(uri, payload);
    const {data} = response?.data;
    if (data) {
      set({
        getReportDetails: response?.data?.data,
        getReportStatus: STATUS.SUCCESS,
      });
    } else {
      set({getReportStatus: STATUS.ERROR});
    }
    return response;
  },
  applyForLeave: async payload => {
    set({appliedLeaveStatus: STATUS.FETCHING});
    const response = await apis.applyForLeave(payload);
    const {message} = response?.data;
    if (message === 'Leave application saved.') {
      set({
        appliedLeaveStatus: STATUS.SUCCESS,
      });
    } else {
      set({appliedLeaveStatus: STATUS.ERROR});
    }
    return response;
  },

  myLeaves: async payload => {
    set({myLeavesStatus: STATUS.FETCHING});
    const response = await apis.myLeaves(payload);
    const {data} = response?.data;
    if (data) {
      set({
        myLeavesDetails: response?.data?.data,
        myLeavesStatus: STATUS.SUCCESS,
      });
    } else {
      set({myLeavesStatus: STATUS.ERROR});
    }
    return response;
  },
  getSalarySlip: async payload => {
    set({salarySlipStatus: STATUS.FETCHING});
    const response = await apis.getSalarySlip(payload);
    const {data} = response?.data;
    if (data) {
      set({
        salarySlipStatus: STATUS.SUCCESS,
      });
    } else {
      set({salarySlipStatus: STATUS.ERROR});
    }
    return response;
  },
}));
