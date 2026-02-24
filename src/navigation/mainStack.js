/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ROUTES} from './routes';
import BottomTabs from './bottomTabs';
import ApplyForLeaveScreen from '../screens/main/applyForLeave';
import ShowLeaveRequestScreen from '../screens/main/showLeaveRequest';
import PdfScreen from '../screens/main/pdfView';
import AttendenceScreen from '../screens/main/attendence';
import LeaveScreen from '../screens/main/leaveScreen';
import CheckAttendenceScreen from '../screens/main/employeeStatus';
import ShowReportScreen from '../screens/main/showReport';
import SalaryScreen from '../screens/main/salary';
import ProjectsScreen from '../screens/main/MyCrm/Projects/projects';
import AddProjectScreen from '../screens/main/MyCrm/Projects/addProject';
import LeadDetailScreen from '../screens/main/MyCrm/Leads/leadDetail';
import LeadAfterCallScreen from '../screens/main/MyCrm/Leads/leadAfterCall';
import AddLeadScreen from '../screens/main/MyCrm/Leads/addLead';
import MyCustomersScreen from '../screens/main/MyCrm/Customers/myCustomer';
import AddProposalScreen from '../screens/main/MyCrm/Leads/addProposal';
import CustomerDetailScreen from '../screens/main/MyCrm/Customers/customerDetail';
import AddInvoiceScreen from '../screens/main/MyCrm/Customers/addInvoice';
import AddFollowUpScreen from '../screens/main/MyCrm/Leads/addFollowup';
import AddContactScreen from '../screens/main/MyCrm/Telecalling/addContacts';
import {SalesNavigator} from './salesNavigator';
import AddCustomerScreen from '../screens/main/MyCrm/Customers/addCustomer';
import {BACKGROUNDCOLOR, PRIMARY_SEMIBOLD, THEME_COLOR} from '../theme';
import {Icon} from '@rneui/themed';
import {useNavigation} from '@react-navigation/native';
import {TouchableOpacity} from 'react-native';
import AddItemScreen from '../screens/main/MyCrm/Sales/addItem';
import ProposalScreen from '../screens/main/MyCrm/Sales/proposals';
import InvoicesScreen from '../screens/main/MyCrm/Sales/invoices';
import PaymentsScreen from '../screens/main/MyCrm/Sales/payments';
import ConnectedCallsScreen from '../screens/main/MyCrm/Telecalling/connectedCalls';
import DropCallsScreen from '../screens/main/MyCrm/Telecalling/dropCalls';
import MyTasksScreen from '../screens/main/MyCrm/TasksToDo/myTasks';
import PatchCustomerScreen from '../screens/main/MyCrm/Customers/patchCustomer';
import PatchTelecallingScreen from '../screens/main/MyCrm/Telecalling/parchTelecalling';
import EditLeadScreen from '../screens/main/MyCrm/Leads/editLead';
import {ConnectedNavigator} from './connectedNavigator';
import LeadToCustomerScreen from '../screens/main/MyCrm/Leads/convertToCustomer';
import EditProposalScreen from '../screens/main/MyCrm/Leads/editProposal';
import EditInvoiceScreen from '../screens/main/MyCrm/Customers/editInvoice';
import ConvertToInvoiceScreen from '../screens/main/MyCrm/Customers/convertToInvoice';
import LeadFollowupsScreen from '../screens/main/MyCrm/Leads/LeadFollowUps';
import EditItemScreen from '../screens/main/MyCrm/Sales/editItem';
import AddTasksScreen from '../screens/main/MyCrm/TasksToDo/addTasks';
import EditTasksScreen from '../screens/main/MyCrm/TasksToDo/editTasks';
import ConnectedDetailScreen from '../screens/main/MyCrm/Telecalling/connectedDetail';
import MyFilesScreen from '../screens/main/myFiles';
import ExpansesScreen from '../screens/main/MyCrm/expenses/expenses';
import AddExpenseScreen from '../screens/main/MyCrm/expenses/addExpenses';
import EditExpenseScreen from '../screens/main/MyCrm/expenses/editExpense';
import ShowPerDayReportScreen from '../screens/main/MyCrm/workReport.js/showPerDayRepoting';
import AddWorkReportScreen from '../screens/main/MyCrm/workReport.js/addReport';
import ShowCallReportScreen from '../screens/main/MyCrm/showCallReport';
import DroppedLeadsScreen from '../screens/main/MyCrm/Leads/dropLeads';
import AddNewMeetingScreen from '../screens/main/meetings/addNewMeeting';
import {MeetingsNavigator} from './meetingsNavigator';
import MeetingDetailScreen from '../screens/main/meetings/meetingDetail';
import AddLeadFromMeetingScreen from '../screens/main/MyCrm/Leads/addLeadFromMeeting';
import NewMeetingScreen from '../screens/main/meetings/newMeeting';
import AddNotification from '../screens/main/addNotification';
import NotificationDetail from '../screens/main/notificationDetail';

const Stack = createNativeStackNavigator();

const MainStackNavigator = () => {
  const navigation = useNavigation();
  return (
    <Stack.Navigator screenOptions={{animation: 'fade', headerShown: false}}>
      <Stack.Screen name={ROUTES.BOTTOM_TABS} component={BottomTabs} />
      <Stack.Screen
        name={ROUTES.APPLY_LEAVE_SCREEN}
        component={ApplyForLeaveScreen}
      />
      <Stack.Screen
        name={ROUTES.SHOW_LEAVE_REQUESTS_SCREEN}
        component={ShowLeaveRequestScreen}
      />
      <Stack.Screen name={ROUTES.PDF_SCREEN} component={PdfScreen} />
      <Stack.Screen
        name={ROUTES.ATTENDANCE_SCREEN}
        component={AttendenceScreen}
      />
      <Stack.Screen name={ROUTES.LEAVE_SCREEN} component={LeaveScreen} />
      <Stack.Screen
        name={ROUTES.SHOW_REPORT_SCREEN}
        component={ShowReportScreen}
      />
      <Stack.Screen
        name={ROUTES.SHOW_EMPLOYEE_STATUS_SCREEN}
        component={CheckAttendenceScreen}
      />
      <Stack.Screen name={ROUTES.SALARY_SCREEN} component={SalaryScreen} />
      <Stack.Screen name={ROUTES.PROJECTS_SCREEN} component={ProjectsScreen} />
      <Stack.Screen
        name={ROUTES.LEAD_DETAIL_SCREEN}
        component={LeadDetailScreen}
      />
      <Stack.Screen
        name={ROUTES.LEAD_AFTER_CALL_SCREEN}
        component={LeadAfterCallScreen}
      />
      <Stack.Screen
        name={ROUTES.LEAD_FOLLOW_UPS}
        component={LeadFollowupsScreen}
      />
      <Stack.Screen name={ROUTES.ADD_LEAD_SCREEN} component={AddLeadScreen} />
      <Stack.Screen
        name={ROUTES.PATCH_LEAD_SCREEN}
        component={EditLeadScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_PROJECTS_SCREEN}
        component={AddProjectScreen}
      />
      <Stack.Screen
        name={ROUTES.MY_CUSTOMERS_SCREEN}
        component={MyCustomersScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_PROPOSAL_SCREEN}
        component={AddProposalScreen}
      />
      <Stack.Screen
        name={ROUTES.EDIT_PROPOSAL_SCREEN}
        component={EditProposalScreen}
      />

      <Stack.Screen
        name={ROUTES.CONVERT_TO_INVOICE}
        component={ConvertToInvoiceScreen}
      />

      <Stack.Screen
        name={ROUTES.EDIT_INVOICE_SCREEN}
        component={EditInvoiceScreen}
      />
      <Stack.Screen
        name={ROUTES.CUSTOMER_DETAIL_SCREEN}
        component={CustomerDetailScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_INVOICE_SCREEN}
        component={AddInvoiceScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_FOLLOWUP_SCREEN}
        component={AddFollowUpScreen}
      />
      <Stack.Screen
        name={ROUTES.SALES_NAVIGTOR}
        component={SalesNavigator}
        options={{
          headerShown: true,
          headerTitle: 'Sales',
          headerLeft: () => (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon
                name="chevron-back"
                type="ionicon"
                color={THEME_COLOR}
                size={30}
                containerStyle={{marginRight: 20}}
              />
            </TouchableOpacity>
          ),
          headerStyle: {
            backgroundColor: BACKGROUNDCOLOR,
          },
          headerTitleStyle: {
            color: THEME_COLOR,
            fontSize: 18,
            fontFamily: PRIMARY_SEMIBOLD,
          },
        }}
      />
      <Stack.Screen
        name={ROUTES.CONNECTED_NAVIGATAOR}
        component={ConnectedNavigator}
        options={{
          headerShown: true,
          headerTitle: 'Connected Calls',
          headerLeft: () => (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon
                name="chevron-back"
                type="ionicon"
                color={THEME_COLOR}
                size={30}
                containerStyle={{marginRight: 20}}
              />
            </TouchableOpacity>
          ),
          headerStyle: {
            backgroundColor: BACKGROUNDCOLOR,
          },
          headerTitleStyle: {
            color: THEME_COLOR,
            fontSize: 18,
            fontFamily: PRIMARY_SEMIBOLD,
          },
        }}
      />
      <Stack.Screen
        name={ROUTES.ADD_CUSTOMER_SCREEN}
        component={AddCustomerScreen}
      />
      <Stack.Screen
        name={ROUTES.PATCH_CUSTOMER_SCREEN}
        component={PatchCustomerScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_CONTACTS_SCREEN}
        component={AddContactScreen}
      />
      <Stack.Screen
        name={ROUTES.PATCH_TELECALLING}
        component={PatchTelecallingScreen}
      />

      <Stack.Screen name={ROUTES.ADD_ITEM_SCREEN} component={AddItemScreen} />
      <Stack.Screen
        name={ROUTES.CONNECTED_CALLS_SCREEN}
        component={ConnectedCallsScreen}
      />
      <Stack.Screen
        name={ROUTES.CONNECTED_DETAIL_SCREEN}
        component={ConnectedDetailScreen}
      />
      <Stack.Screen
        name={ROUTES.DROP_CALLS_SCREEN}
        component={DropCallsScreen}
      />
      <Stack.Screen
        name={ROUTES.DROPPED_LEADS}
        component={DroppedLeadsScreen}
      />
      <Stack.Screen
        name={ROUTES.PROPOSAL_SCREEN_HOME}
        component={ProposalScreen}
      />
      <Stack.Screen
        name={ROUTES.INVOICES_SCREEN_HOME}
        component={InvoicesScreen}
      />
      <Stack.Screen name={ROUTES.EDIT_ITEM_SCREEN} component={EditItemScreen} />

      <Stack.Screen
        name={ROUTES.PAYMENTS_SCREEN_HOME}
        component={PaymentsScreen}
      />
      <Stack.Screen name={ROUTES.ADD_TASK_SCREEN} component={AddTasksScreen} />
      <Stack.Screen name={ROUTES.MY_FILES} component={MyFilesScreen} />
      <Stack.Screen name={ROUTES.EXPANSES_SCREEN} component={ExpansesScreen} />
      <Stack.Screen
        name={ROUTES.SHOW_CALL_REPORT}
        component={ShowCallReportScreen}
      />
      <Stack.Screen
        name={ROUTES.WORK_REPORT}
        component={ShowPerDayReportScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_WORK_REPORT}
        component={AddWorkReportScreen}
      />
      <Stack.Screen
        name={ROUTES.EDIT_EXPANSES_SCREEN}
        component={EditExpenseScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_EXPANSES_SCREEN}
        component={AddExpenseScreen}
      />
      <Stack.Screen
        name={ROUTES.EDIT_TASK_SCREEN}
        component={EditTasksScreen}
      />

      <Stack.Screen
        name={ROUTES.CONVERT_TO_CUSTOMER}
        component={LeadToCustomerScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_NEW_MEETING_SCREEN}
        component={AddNewMeetingScreen}
      />
      <Stack.Screen
        name={ROUTES.MEETINGS_NAVIGATOR}
        component={MeetingsNavigator}
        options={{
          headerShown: true,
          headerTitle: 'Meetings',
          headerLeft: () => (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icon
                name="chevron-back"
                type="ionicon"
                color={THEME_COLOR}
                size={30}
                containerStyle={{marginRight: 20}}
              />
            </TouchableOpacity>
          ),
          headerStyle: {
            backgroundColor: BACKGROUNDCOLOR,
          },
          headerTitleStyle: {
            color: THEME_COLOR,
            fontSize: 18,
            fontFamily: PRIMARY_SEMIBOLD,
          },
        }}
      />
      <Stack.Screen
        name={ROUTES.MEETING_DETAIL_SCREEN}
        component={MeetingDetailScreen}
      />
      <Stack.Screen
        name={ROUTES.NEW_MEETING_SCREEN}
        component={NewMeetingScreen}
      />
      <Stack.Screen name={ROUTES.MY_TASKS_SCREEN} component={MyTasksScreen} />
      <Stack.Screen
        name={ROUTES.ADD_LEAD_FROM_MEETING}
        component={AddLeadFromMeetingScreen}
      />
      <Stack.Screen
        name={ROUTES.ADD_NOTIFICATION}
        component={AddNotification}
      />
      <Stack.Screen
        name={ROUTES.NOTIFICATION_DETAIL}
        component={NotificationDetail}
      />
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
