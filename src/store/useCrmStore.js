import {create} from 'zustand';
import {STATUS} from '../constants';
import {apis} from '../service/api';
import {showErrorToast, showSuccessToast} from '../utils/ToastManager';
import {create as apiCreate} from 'apisauce';
import {apiMonitorCRM} from '../service/api/monitor';

const API_KEY = 'e58ff569562543d5a59a56673c00df7e';
const BASE_URL = 'https://api.opencagedata.com/geocode/v1/json';

const api = apiCreate({
  baseURL: BASE_URL,
  headers: {'Content-Type': 'application/json'},
  params: {
    key: API_KEY,
    countrycode: 'IN',
  },
});
__DEV__ && api.addMonitor(apiMonitorCRM);

export const useCrmStore = create((set, get) => ({
  getStaffList: async payload => {
    set({staffListStatus: STATUS.FETCHING});
    const response = await apis.getAllStaff(payload);
    const {type, data} = response?.data;
    if (type === 'success') {
      set({
        staffListData: data,
        staffListStatus: STATUS.SUCCESS,
      });
    } else {
      set({staffListStatus: STATUS.ERROR});
    }
  },
  getSourceList: async payload => {
    set({sourceListStatus: STATUS.FETCHING});
    const response = await apis.getAllSources(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        sourceListData: response?.data?.data,
        sourceListStatus: STATUS.SUCCESS,
      });
    } else {
      set({sourceListStatus: STATUS.ERROR});
    }
  },
  getCustomerGroupList: async payload => {
    set({customerGroupStatus: STATUS.FETCHING});
    const response = await apis.getCustomerGroups(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        customerGroupsListData: response?.data?.data,
        customerGroupStatus: STATUS.SUCCESS,
      });
    } else {
      set({customerGroupStatus: STATUS.ERROR});
    }
  },
  addCustomer: async payload => {
    set({addCustomerStatus: STATUS.FETCHING});
    const response = await apis.addCustomer(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addCustomerStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addCustomerStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  patchCustomer: async payload => {
    set({patchCustomerStatus: STATUS.FETCHING});
    const response = await apis.patchCustomer(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        patchCustomerStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({patchCustomerStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getAllCustomers: async payload => {
    set({getAllCustomerStatus: STATUS.FETCHING});
    const response = await apis.getAllCustomers(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allCustomerData: response?.data?.data,
        getAllCustomerStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllCustomerStatus: STATUS.ERROR});
    }
  },
  deleteRow: async (uri, payload) => {
    set({deleteRowStatus: STATUS.FETCHING});
    const response = await apis.deleteRow(uri, payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        deleteRowStatus: STATUS.SUCCESS,
      });
      showSuccessToast(
        response?.data?.message === 'Row deleted'
          ? 'Data Deleted Successfully!'
          : response?.data?.message,
      );
    } else {
      set({deleteRowStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addCustomerFollowUp: async payload => {
    set({customerFollowUpStatus: STATUS.FETCHING});
    const response = await apis.customerFollowUp(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        customerFollowUpStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({customerFollowUpStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getZipCodeData: async payload => {
    set({zipCodeStatus: STATUS.FETCHING});
    const response = await api.get('', {q: payload});
    const {data} = response?.data;
    if (data) {
      set({
        allCustomerData: response.data.results[0].components,
        zipCodeStatus: STATUS.SUCCESS,
      });
    } else {
      set({zipCodeStatus: STATUS.ERROR});
    }
  },
  logout: async payload => {
    set({logoutStatus: STATUS.FETCHING});
    const response = await apis.logout(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        logoutStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.text);
    } else {
      set({logoutStatus: STATUS.ERROR});
      showErrorToast(response?.data?.text);
    }
  },
  getAllTelecalling: async payload => {
    set({getAllTelecallingStatus: STATUS.FETCHING});
    const response = await apis.getAllTelecallings(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allTelecallingData: response?.data?.data,
        getAllTelecallingStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllTelecallingStatus: STATUS.ERROR});
    }
  },
  addTelecalling: async payload => {
    set({addTelecallingStatus: STATUS.FETCHING});
    const response = await apis.addTelecalling(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addTelecallingStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addTelecallingStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getTelecallingSourceList: async payload => {
    set({teleSourceListStatus: STATUS.FETCHING});
    const response = await apis.getTelecallingSources(payload);
    const {data} = response?.data;
    if (data) {
      set({
        teleSourceListData: response?.data?.data,
        teleSourceListStatus: STATUS.SUCCESS,
      });
    } else {
      set({teleSourceListStatus: STATUS.ERROR});
    }
  },
  patchTelecalling: async payload => {
    set({patchTelecallingStatus: STATUS.FETCHING});
    const response = await apis.patchTelecalling(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        patchTelecallingStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({patchTelecallingStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addTelecallingFollowUp: async payload => {
    set({telecallingFollowUpStatus: STATUS.FETCHING});
    const response = await apis.telecallingFollowUp(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        telecallingFollowUpStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({telecallingFollowUpStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  dropTelecalling: async payload => {
    set({dropTelecallingStatus: STATUS.FETCHING});
    const response = await apis.telecallingDrop(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        dropTelecallingStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({dropTelecallingStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  telecallingToLead: async payload => {
    set({telecallingToLeadStatus: STATUS.FETCHING});
    const response = await apis.telecallingToLead(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        telecallingToLeadStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({telecallingToLeadStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  telecallingCounting: async payload => {
    set({telecallingCountingStatus: STATUS.FETCHING});
    const response = await apis.getTeleCounting(payload);
    const {data} = response?.data;
    if (data) {
      set({
        countingData: response?.data?.data,
        telecallingCountingStatus: STATUS.SUCCESS,
      });
    } else {
      set({
        telecallingCountingStatus: STATUS.ERROR,
      });
    }
  },
  getLeadCounting: async payload => {
    set({leadCountingStatus: STATUS.FETCHING});
    const response = await apis.getLeadCounting(payload);
    const {data} = response?.data;
    if (data) {
      set({
        leadCountingData: response?.data?.data,
        leadCountingStatus: STATUS.SUCCESS,
      });
    } else {
      set({
        leadCountingStatus: STATUS.ERROR,
      });
    }
  },
  connectedTelecalling: async payload => {
    set({connectedTelecallingStatus: STATUS.FETCHING});
    const response = await apis.connectedTelecallings(payload);
    const {data} = response?.data;
    if (data) {
      set({
        connectedTelecallingData: data,
        connectedTelecallingStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({connectedTelecallingStatus: STATUS.ERROR});
    }
  },
  droppedTelecalling: async payload => {
    set({droppedTelecallingStatus: STATUS.FETCHING});
    const response = await apis.droppedTelecallings(payload);
    const {data} = response?.data;
    if (data) {
      set({
        dropTelecallingData: response?.data?.data,
        droppedTelecallingStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({droppedTelecallingStatus: STATUS.ERROR});
    }
  },
  getAllLeads: async payload => {
    set({getAllLeadStatus: STATUS.FETCHING});
    const response = await apis.allLeads(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allLeadData: data,
        getAllLeadStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllLeadStatus: STATUS.ERROR});
    }
  },
  getLeadSourceList: async payload => {
    set({leadSourceListStatus: STATUS.FETCHING});
    const response = await apis.leadSource(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        leadSourceListData: response?.data?.data,
        leadSourceListStatus: STATUS.SUCCESS,
      });
    } else {
      set({leadSourceListStatus: STATUS.ERROR});
    }
  },
  getLeadStatusList: async payload => {
    set({leadStatusListStatus: STATUS.FETCHING});
    const response = await apis.leadStatus(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        leadStatusListData: response?.data?.data,
        leadStatusListStatus: STATUS.SUCCESS,
      });
    } else {
      set({leadStatusListStatus: STATUS.ERROR});
    }
  },
  addLead: async payload => {
    set({addLeadStatus: STATUS.FETCHING});
    const response = await apis.addLead(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addLeadStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addLeadStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  editLead: async payload => {
    set({editLeadStatus: STATUS.FETCHING});
    const response = await apis.editLead(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editLeadStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editLeadStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addLeadFollowUp: async payload => {
    set({leadFollowUpStatus: STATUS.FETCHING});
    const response = await apis.addLeadFollowUp(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        leadFollowUpStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({leadFollowUpStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  updateLeadStatus: async payload => {
    set({updateLeadStatusStatus: STATUS.FETCHING});
    const response = await apis.updateLeadStatus(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        updateLeadStatusStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({updateLeadStatusStatus: STATUS.ERROR});
    }
  },
  updateLeadSource: async payload => {
    set({updateLeadSourceStatus: STATUS.FETCHING});
    const response = await apis.updateLeadSource(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        updateLeadSourceStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({updateLeadSourceStatus: STATUS.ERROR});
    }
  },
  updateLeadStaff: async payload => {
    set({updateLeadStaffStatus: STATUS.FETCHING});
    const response = await apis.updateLeadStaff(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        updateLeadStaffStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({updateLeadStaffStatus: STATUS.ERROR});
    }
  },
  getAllLeadReminders: async payload => {
    set({getAllLeadRemindersStatus: STATUS.FETCHING});
    const response = await apis.getAllLeadReminders(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allReminderData: response?.data?.data,
        getAllLeadRemindersStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllLeadRemindersStatus: STATUS.ERROR});
    }
  },
  getAllTeleReminders: async payload => {
    set({allTeleRemindersStatus: STATUS.FETCHING});
    const response = await apis.getAllTeleReminders(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allTeleReminderData: response?.data?.data,
        allTeleRemindersStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({allTeleRemindersStatus: STATUS.ERROR});
    }
  },
  getAllRemindersByDate: async payload => {
    set({getAllRemindersByDateStatus: STATUS.FETCHING});
    const response = await apis.getRemidersByDate(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        allReminderByDateData: response?.data?.date,
        getAllRemindersByDateStatus: STATUS.SUCCESS,
      });
    } else {
      set({getAllRemindersByDateStatus: STATUS.ERROR});
    }
  },
  getAllCustomersReminders: async payload => {
    set({getAllCustomersRemindersStatus: STATUS.FETCHING});
    const response = await apis.getAllCustomersReminders(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allCustomersReminderData: response?.data?.data,
        getAllCustomersRemindersStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllCustomersRemindersStatus: STATUS.ERROR});
    }
  },
  addProposal: async payload => {
    set({addProposalStatus: STATUS.FETCHING});
    const response = await apis.addProposal(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addProposalStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addProposalStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  editProposal: async payload => {
    set({editProposalStatus: STATUS.FETCHING});
    const response = await apis.editProposal(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editProposalStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editProposalStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getProposalStatusList: async payload => {
    set({proposalStatusListStatus: STATUS.FETCHING});
    const response = await apis.getProposalStatus(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        proposalStatusListData: response?.data?.data,
        proposalStatusListStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({proposalStatusListStatus: STATUS.ERROR});
    }
  },
  getAllProposals: async payload => {
    set({getAllProposalsStatus: STATUS.FETCHING});
    const response = await apis.getAllProposals(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allProposalsData: response?.data?.data,
        getAllProposalsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getAllProposalsStatus: STATUS.ERROR});
    }
  },
  getLeadProposals: async payload => {
    set({getLeadProposalsStatus: STATUS.FETCHING});
    const response = await apis.getLeadProposals(payload);
    const {data} = response?.data;
    if (data) {
      set({
        leadProposalsData: response?.data?.data,
        getLeadProposalsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getLeadProposalsStatus: STATUS.ERROR});
    }
  },
  getCustomerProposals: async payload => {
    set({getCustomerProposalsStatus: STATUS.FETCHING});
    const response = await apis.getCustomerProposals(payload);
    const {data} = response?.data;
    if (data) {
      set({
        customerProposalsData: response?.data?.data,
        getCustomerProposalsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getCustomerProposalsStatus: STATUS.ERROR});
    }
  },
  getProposalDetail: async payload => {
    set({proposalDetailStatus: STATUS.FETCHING});
    const response = await apis.getProposalDetail(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        proposalsDetails: response?.data?.data,
        proposalDetailStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({proposalDetailStatus: STATUS.ERROR});
    }
  },
  getAllSaleItems: async payload => {
    set({getItemsStatus: STATUS.FETCHING});
    const response = await apis.getSaleItems(payload);
    const {data} = response?.data;
    if (data) {
      set({
        saleItemsData: response?.data?.data,
        getItemsStatus: STATUS.SUCCESS,
      });
    } else {
      set({getItemsStatus: STATUS.ERROR});
    }
  },
  getAllItemGroups: async payload => {
    set({getItemGroupStatus: STATUS.FETCHING});
    const response = await apis.getItemGroups(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        itemsGroupsData: response?.data?.data,
        getItemGroupStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getItemGroupStatus: STATUS.ERROR});
    }
  },
  getTodayFollowUps: async payload => {
    set({todayFollowUpStatus: STATUS.FETCHING});
    const response = await apis.getTodayFollowUps(payload);
    const {data} = response?.data;
    if (data) {
      set({
        todayFollowUpData: response?.data?.data,
        todayFollowUpStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({todayFollowUpStatus: STATUS.ERROR});
    }
  },
  getNewInvoiceID: async payload => {
    set({newInvoiceIdStatus: STATUS.FETCHING});
    const response = await apis.getNewInvoiceId(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        newInvoiceIdData: response?.data?.data,
        newInvoiceIdStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({newInvoiceIdStatus: STATUS.ERROR});
    }
  },
  getNewNoGstInvoiceID: async payload => {
    set({newNoGstInvoiceIdStatus: STATUS.FETCHING});
    const response = await apis.getNewNoGstInvoiceId(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        newNoGstInvoiceIdData: response?.data?.data,
        newNoGstInvoiceIdStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({newNoGstInvoiceIdStatus: STATUS.ERROR});
    }
  },
  addInvoice: async payload => {
    set({addInvoiceStatus: STATUS.FETCHING});
    const response = await apis.addInvoice(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addInvoiceStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addInvoiceStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getCustomerInvoices: async payload => {
    set({customerInvoiceStatus: STATUS.FETCHING});
    const response = await apis.getCustomerInvoices(payload);
    const {data} = response?.data;
    if (data) {
      set({
        customerInvoiceData: response?.data?.data,
        customerInvoiceStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({customerInvoiceStatus: STATUS.ERROR});
    }
  },
  getInvoiceDetail: async payload => {
    set({invoiceDetailStatus: STATUS.FETCHING});
    const response = await apis.getInvoiceDetail(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        invoiceDetails: response?.data?.data,
        invoiceDetailStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({invoiceDetailStatus: STATUS.ERROR});
    }
  },
  getAllPaymentOptions: async payload => {
    set({paymentOptionsStatus: STATUS.FETCHING});
    const response = await apis.getAllPaymentOptions(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allPaymentOptions: response?.data?.data,
        paymentOptionsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({paymentOptionsStatus: STATUS.ERROR});
    }
  },
  editInvoice: async payload => {
    set({editInvoiceStatus: STATUS.FETCHING});
    const response = await apis.editInvoice(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editInvoiceStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editInvoiceStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addInvoicePayment: async payload => {
    set({addInvoicePaymentStatus: STATUS.FETCHING});
    const response = await apis.addInvoicePayment(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addInvoicePaymentStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addInvoicePaymentStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  cancelInvoice: async payload => {
    set({cancelInvoiceStatus: STATUS.FETCHING});
    const response = await apis.cancelInvoice(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        cancelInvoiceStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({cancelInvoiceStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getAllInvoices: async payload => {
    set({allInvoiceStatus: STATUS.FETCHING});
    const response = await apis.getAllInvoices(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allInvoiceData: response?.data?.data,
        allInvoiceStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({allInvoiceStatus: STATUS.ERROR});
    }
  },
  getAllPayments: async payload => {
    set({allPaymentsStatus: STATUS.FETCHING});
    const response = await apis.getAllPayments(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allPaymentsData: response?.data?.data,
        allPaymentsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({allPaymentsStatus: STATUS.ERROR});
    }
  },
  getLeadFollowUps: async payload => {
    set({getLeadFollowUpStatus: STATUS.FETCHING});
    const response = await apis.getLeadFollowUps(payload);
    const {data} = response?.data;
    if (data) {
      set({
        leadFollowUpData: response?.data?.data,
        getLeadFollowUpStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({getLeadFollowUpStatus: STATUS.ERROR});
    }
  },
  getAllTasks: async payload => {
    set({allTasksStatus: STATUS.FETCHING});
    const response = await apis.getAllTasks(payload);
    const {data} = response?.data;
    if (data) {
      set({
        allTasksData: response?.data?.data,
        allTasksStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({allTasksStatus: STATUS.ERROR});
    }
  },
  updateTask: async payload => {
    set({updateTaskStatus: STATUS.FETCHING});
    const response = await apis.updateTasks(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        updateTaskStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({updateTaskStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getFeedbackTasksStatus: async payload => {
    set({feedbackTaskStatus: STATUS.FETCHING});
    const response = await apis.getAllFeedBacksStatus(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        feedBackStatusData: response?.data?.data,
        feedbackTaskStatus: STATUS.SUCCESS,
      });
    } else {
      set({feedbackTaskStatus: STATUS.ERROR});
    }
  },
  editPayments: async payload => {
    set({editPaymentStatus: STATUS.FETCHING});
    const response = await apis.editPayments(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editPaymentStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editPaymentStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addSaleItem: async payload => {
    set({addItemStatus: STATUS.FETCHING});
    const response = await apis.addSaleItem(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addItemStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addItemStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addGroupItem: async payload => {
    set({addGroupStatus: STATUS.FETCHING});
    const response = await apis.addGroupItem(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addGroupStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addGroupStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  editSaleItem: async payload => {
    set({editItemStatus: STATUS.FETCHING});
    const response = await apis.editSaleItem(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editItemStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editItemStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  addTask: async payload => {
    set({addTaskStatus: STATUS.FETCHING});
    const response = await apis.addTask(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        addTaskStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({addTaskStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  editTask: async payload => {
    set({editTaskStatus: STATUS.FETCHING});
    const response = await apis.editTask(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        editTaskStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({editTaskStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
  getClientTerms: async payload => {
    set({clientTermsStatus: STATUS.FETCHING});
    const response = await apis.getClientNotes(payload);
    const {data} = response?.data;
    if (data) {
      set({
        clientTermsData: response?.data?.data,
        clientTermsStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({clientTermsStatus: STATUS.ERROR});
    }
  },
  getSingleTelecalling: async payload => {
    set({singleTeleStatus: STATUS.FETCHING});
    const response = await apis.oneTelecalling(payload);
    const {data} = response?.data;
    if (data) {
      set({
        singleTeleData: response?.data?.data,
        singleTeleStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({singleTeleStatus: STATUS.ERROR});
    }
  },
  getTelecallingTitles: async payload => {
    set({teleTitleStatus: STATUS.FETCHING});
    const response = await apis.getTelecallingTitle(payload);
    const {data} = response?.data;
    if (data) {
      set({
        teleTitleData: response?.data?.data,
        teleTitleStatus: STATUS.SUCCESS,
      });
      return response;
    } else {
      set({teleTitleStatus: STATUS.ERROR});
    }
  },
  assignTitle: async payload => {
    set({assignTitleStatus: STATUS.FETCHING});
    const response = await apis.assignTitle(payload);
    const {type} = response?.data;
    if (type === 'success') {
      set({
        assignTitleStatus: STATUS.SUCCESS,
      });
      showSuccessToast(response?.data?.message);
    } else {
      set({assignTitleStatus: STATUS.ERROR});
      showErrorToast(response?.data?.message);
    }
  },
}));
