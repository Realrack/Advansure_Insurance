import dayjs from 'dayjs';
import {showErrorToast} from '../utils/ToastManager';

var phoneNumberRegex = /^[1-9]\d{9}$/;
//email Regex
var emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
export const LoginValidation = data => {
  if (!data?.phone || !phoneNumberRegex.test(data?.phone)) {
    showErrorToast(' Please enter correct username!');
    return true;
  } else if (!data?.password) {
    showErrorToast(' Please enter correct password!');
    return true;
  }
};
export const LeaveValidation = data => {
  if (data?.selectedIndex === 0) {
    if (!data?.startDate) {
      showErrorToast(' Please pick a date of leave ');
      return true;
    } else if (!data?.reason || !data?.reason.trim()) {
      showErrorToast(' Please specify a reason for leave');
      return true;
    }
  } else if (data?.selectedIndex === 1) {
    const startDate = dayjs(data?.startDate).format('YYYY-MM-DD');
    const endDate = dayjs(data?.endDate).format('YYYY-MM-DD');

    if (!data?.startDate) {
      showErrorToast(' Please pick a start date for leave ');
      return true;
    } else if (!data?.endDate) {
      showErrorToast(' Please pick a end date for leave ');
      return true;
    } else if (dayjs(startDate).isAfter(dayjs(endDate))) {
      showErrorToast(' Please pick valid dates');
      return true;
    } else if (dayjs(startDate).isSame(dayjs(endDate))) {
      showErrorToast(' Please choose single day leave');
      return true;
    } else if (!data?.reason || !data?.reason.trim()) {
      showErrorToast(' Please specify a reason for leaves');
      return true;
    }
  }
};
export const AddContactValidation = (data, isTeamLeader) => {
  if (!data?.name || !data?.name.trim()) {
    showErrorToast(' Please enter correct name!');
    return true;
  } else if (!data?.mobile || !phoneNumberRegex.test(data?.mobile)) {
    showErrorToast(' Please enter correct mobile number!');
    return true;
  } else if (isTeamLeader && !data?.staffToAssign?.ID) {
    showErrorToast(' Please choose the staff!');
    return true;
  }
};
export const AddLeadValidation = (data, isTeamLeader) => {
  if (isTeamLeader && !data?.staffToAssign?.ID) {
    showErrorToast(' Please choose the staff!');
    return true;
  } else if (!data?.source?.ID) {
    showErrorToast(' Please choose the source of lead!');
    return true;
  } else if (!data?.status?.ID) {
    showErrorToast(' Please choose the status of lead!');
    return true;
  } else if (!data?.name || !data?.name.trim()) {
    showErrorToast(' Please enter correct name!');
    return true;
  } else if (!data?.mobile || !phoneNumberRegex.test(data?.mobile)) {
    showErrorToast(' Please enter correct mobile number!');
    return true;
  }
};
export const AddCustomerValidation = (data, isAdmin) => {
  if (!data?.name || !data?.name.trim()) {
    showErrorToast(' Please enter correct name!');
    return true;
  } else if (!data?.mobile || !phoneNumberRegex.test(data?.mobile)) {
    showErrorToast(' Please enter correct mobile number!');
    return true;
  } else if (isAdmin && !data?.staffToAssign?.ID) {
    showErrorToast(' Please choose the staff!');
    return true;
  } else if (!data?.source?.ID) {
    showErrorToast(' Please choose the source of lead!');
    return true;
  }
};

export const CustomerFollowUpValidation = data => {
  if (!data?.remainderDateAndTime) {
    showErrorToast(' Please choose correct date and time!');
    return true;
  }
};
export const TeleFollowUpValidation = data => {
  if (
    (data?.status === 'Call Back' || data?.status === 'Interested') &&
    !data?.remainderDateAndTime
  ) {
    showErrorToast(' Please choose correct date and time!');
    return true;
  }
};
export const LeadFollowUpValidation = data => {
  if (data?.status === 'Follow Up' && !data?.remainderDateAndTime) {
    showErrorToast(' Please choose correct date and time!');
    return true;
  } else if (!data?.leadStatus && data?.status === 'Follow Up') {
    showErrorToast(' Please choose status of lead!');
    return true;
  }
};
export const ManualLeadFollowUpValidation = data => {
  if (data?.status === 'Follow Up' && !data?.remainderDateAndTime) {
    showErrorToast(' Please choose correct date and time!');
    return true;
  }
};
export const AddFollowUpValidation = data => {
  if (!data?.reminderDate) {
    showErrorToast(' Please choose correct date!');
    return true;
  } else if (!data?.reminderTime) {
    showErrorToast(' Please choose correct time!');
    return true;
  }
};
export const AddProposalValidation = (data, itemArray) => {
  if (!data?.phone || !phoneNumberRegex.test(data?.phone)) {
    showErrorToast(' Please enter correct phone number!');
    return true;
  } else if (itemArray?.length <= 0) {
    showErrorToast(' Items are missing!');
    return true;
  }
};
export const AddInvoiceValidation = (data, itemArray) => {
  if (itemArray?.length <= 0) {
    showErrorToast(' Items are missing!');
    return true;
  }
};
export const AddItemValidation = data => {
  if (!data?.addItem?.ID) {
    showErrorToast(' Please select an item first!');
    return true;
  } else if (!data?.description || !data?.description.trim()) {
    showErrorToast(' Please enter the description of item!');
    return true;
  } else if (!data?.longDescription || !data?.longDescription.trim()) {
    showErrorToast(' Please enter the long description of item!');
    return true;
  } else if (!data?.quantity || !data?.quantity.trim()) {
    showErrorToast(' Please enter the quantity of item!');
    return true;
  } else if (!data?.rate || !data?.rate.trim()) {
    showErrorToast(' Please enter the rate item!');
    return true;
  }
};
