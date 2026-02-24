/* eslint-disable react-hooks/exhaustive-deps */
import {ScrollView, View} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {Badge, Icon, ListItem, SearchBar} from '@rneui/themed';
import {leadStyles} from '../Leads/myLeads';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_MEDIUM,
  SECONDARY,
  SUCCESS_COLOR,
  TEXT_COLOR_PRIMARY,
  THEME_COLOR,
  WARNING_COLOR,
  appStyles,
} from '../../../../theme';
import {TouchableOpacity} from 'react-native';
import BackButton from '../../../../components/backButton';
import Text from '../../../../components/customText';
import {Dropdown} from 'react-native-element-dropdown';
import {checkStyles} from '../../employeeStatus';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import Loader from '../../../../components/loader';
import {Controller, useForm} from 'react-hook-form';
import dayjs from 'dayjs';
import {
  StaffSelectDialog,
  TaskStatusSelectDialog,
} from '../../../../components/staffSelectDialog';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import CustomInput from '../../../../components/customInput';
import {Modal} from 'react-native';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import CustomButton from '../../../../components/customButton';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {projectStyles} from '../Projects/projects';
import {useAppStore} from '../../../../store/useAppStore';

const TaskItem = ({taskData, status, loginData, staffListData}) => {
  const navigation = useNavigation();
  const [value, setValue] = useState(taskData?.TASK_STATUS);
  const updateTask = useCrmStore(s => s.updateTask);
  const deleteRow = useCrmStore(s => s.deleteRow);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);

  const renderItem = item => {
    return (
      <View style={checkStyles.item}>
        <Text style={checkStyles.textItem}>{item?.name}</Text>
      </View>
    );
  };
  return (
    <>
      <ListItem.Swipeable
        leftContent={
          isTeamLeader
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(ROUTES.EDIT_TASK_SCREEN, {
                      loginData,
                      staffListData,
                      taskData,
                    });
                    reset();
                  }}
                  style={projectStyles.buttonStyle}>
                  <Icon
                    name="edit"
                    color="#fdb93c"
                    type="feather"
                    reverse={true}
                    reverseColor="#fff"
                  />
                </TouchableOpacity>
              )
            : null
        }
        rightContent={
          isTeamLeader
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    const params = {
                      VENDOR_ID: loginData?.company_id,
                      ID: taskData?.ID,
                    };
                    deleteRow('deletearow/task', params);
                    reset();
                  }}
                  style={projectStyles.buttonStyle}>
                  <Icon
                    name="delete"
                    color="#ff4500"
                    reverse={true}
                    reverseColor="#fff"
                  />
                </TouchableOpacity>
              )
            : null
        }
        containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          <View>
            <Text style={appStyles.subTitle} ta={'center'}>
              {taskData?.SUBJECT}
            </Text>
            <View style={appStyles.rowSpread}>
              <View>
                <Text>Start Date</Text>
                <Text>
                  {dayjs(taskData?.START_DATE).format('DD MMM, YYYY')}
                </Text>
              </View>
              <View>
                <Text>End Date</Text>
                <Text>{dayjs(taskData?.DUE_DATE).format('DD MMM, YYYY')}</Text>
              </View>
            </View>
            <View
              style={{
                height: 1,
                backgroundColor: GRAY_COLOR,
                marginVertical: 4,
              }}
            />
            <View style={appStyles.rowSpread}>
              <View style={appStyles.row}>
                <Icon
                  name="circle"
                  color={
                    taskData?.PRIORITY === 'LOW'
                      ? '#8FBC8F'
                      : taskData?.PRIORITY === 'MEDIUM'
                      ? '#87CEEB'
                      : taskData?.PRIORITY === 'HEIGH'
                      ? '#FFA500'
                      : taskData?.PRIORITY === 'URGENT'
                      ? '#FF0000'
                      : THEME_COLOR
                  }
                  size={16}
                />
                <Text
                  color={
                    taskData?.PRIORITY === 'LOW'
                      ? '#8FBC8F'
                      : taskData?.PRIORITY === 'MEDIUM'
                      ? '#87CEEB'
                      : taskData?.PRIORITY === 'HEIGH'
                      ? '#FFA500'
                      : taskData?.PRIORITY === 'URGENT'
                      ? '#FF0000'
                      : THEME_COLOR
                  }
                  ml={10}
                  ff={PRIMARY_BOLD}>
                  {taskData?.PRIORITY === 'HEIGH' ? 'HIGH' : taskData?.PRIORITY}
                </Text>
              </View>
              <Dropdown
                style={[checkStyles.dropdown, {flex: 0.7}]}
                placeholderStyle={checkStyles.placeholderStyle}
                selectedTextStyle={checkStyles.selectedTextStyle}
                data={status && status}
                maxHeight={200}
                labelField="name"
                valueField="value"
                placeholder="Status"
                value={value}
                onChange={item => {
                  setValue(item?.value);
                  updateTask({
                    VENDOR_ID: loginData?.company_id,
                    ID: taskData?.ID,
                    VALUE: item?.value,
                  });
                }}
                renderItem={renderItem}
                renderRightIcon={() => (
                  <Icon
                    size={12}
                    name="caret-down"
                    color={TEXT_COLOR_PRIMARY}
                    type={ICON_ORIGIN.FONTISTO}
                  />
                )}
              />
            </View>
            {taskData?.DATE_UPDATED && taskData?.TASK_STATUS === 'COMPLETE' && (
              <Text
                color={SUCCESS_COLOR}
                ta={'right'}
                fs={14}
                ff={PRIMARY_MEDIUM}>
                Completed on{' '}
                {dayjs(taskData?.DATE_UPDATED).format('DD MMM YY, hh:mm a')}
              </Text>
            )}
          </View>
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const MyTasksScreen = () => {
  const navigation = useNavigation();
  const [focused, setFocused] = useState(false);
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);

  const [LeadData] = useState({
    staffToAssign: null,
    status: null,
    fromDate: null,
    toDate: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: LeadData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submit, setSubmit] = useState(false);
  const scrollViewRef = useRef();

  const handlePageChange = newPage => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      scrollViewRef.current.scrollTo({x: 0, y: 0, animated: true});
    }
  };
  const handleFirstPage = () => {
    handlePageChange(1);
  };
  const handleLastPage = () => {
    handlePageChange(totalPages);
  };

  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  const getAllTasks = useCrmStore(s => s.getAllTasks);
  const allTasksStatus = useCrmStore(s => s.allTasksStatus);
  const allTasksData = useCrmStore(s => s.allTasksData);
  const updateTaskStatus = useCrmStore(s => s.updateTaskStatus);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const addTaskStatus = useCrmStore(s => s.addTaskStatus);
  const editTaskStatus = useCrmStore(s => s.editTaskStatus);
  const getFeedbackTasksStatus = useCrmStore(s => s.getFeedbackTasksStatus);
  const feedbackTaskStatus = useCrmStore(s => s.feedbackTaskStatus);
  const feedBackStatusData = useCrmStore(s => s.feedBackStatusData);

  const getStaffList = useCrmStore(s => s.getStaffList);
  const staffListData = useCrmStore(s => s.staffListData);
  const staffListStatus = useCrmStore(s => s.staffListStatus);

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
        } else {
        }
      })
      .catch(error => {});
  }, []);

  useEffect(() => {
    if (loginData) {
      getFeedbackTasksStatus({
        VENDOR_ID: loginData?.company_id,
      });
      getStaffList({
        VENDOR_ID: loginData?.company_id,
        STAFF_ID: userId,
      });
    }
  }, [loginData]);

  useEffect(() => {
    const data = getValues();
    if (loginData) {
      getAllTasks({
        VENDOR_ID: loginData?.company_id,
        filter_startdate:
          data?.fromDate &&
          dayjs(data?.fromDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
        filter_enddate:
          data?.toDate && dayjs(data?.toDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
        filter_staff: data?.staffToAssign?.ID,
        STAFF_ID: userId,
        filter_status: data?.status?.value,
        search: {value: searchStrings},
        start: (currentPage - 1) * 10,
      }).then(res => {
        setTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
      const filters = [
        data?.staffToAssign,
        data?.status,
        data?.fromDate,
        data?.toDate,
      ];

      const selectedCount = filters?.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [
    loginData,
    submit,
    currentPage,
    updateTaskStatus,
    deleteRowStatus,
    addTaskStatus,
    editTaskStatus,
  ]);

  return (
    <BaseView>
      <Loader
        loading={
          allTasksStatus === STATUS.FETCHING ||
          feedbackTaskStatus === STATUS.FETCHING ||
          staffListStatus === STATUS.FETCHING ||
          updateTaskStatus === STATUS.FETCHING
        }
      />
      <BackButton title={'Tasks'} />
      {isTeamLeader && (
        <CustomButton
          title={'Add Task'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_TASK_SCREEN, {
              staffListData,
              loginData,
            })
          }
          containerStyle={{marginHorizontal: 30}}
        />
      )}
      <View
        style={[
          leadStyles.searchBarContainer,
          {
            borderColor: focused ? THEME_COLOR : 'transparent',
            borderWidth: focused ? 1 : 0,
          },
        ]}>
        <SearchBar
          containerStyle={leadStyles.searchBarContainerStyle}
          style={leadStyles.searchBarStyle}
          inputContainerStyle={leadStyles.searchBarInputContainerStyle}
          value={searchStrings}
          onChangeText={txt => setSearchStrings(txt)}
          leftIconContainerStyle={leadStyles.leftContainerStyle}
          placeholder="Search Tasks"
          onFocus={() => setFocused(true)}
          onEndEditing={() => {
            setFocused(false);
            setSubmit(!submit);
          }}
          onClear={() => {
            setSubmit(!submit);
          }}
          returnKeyType="search"
        />
        <TouchableOpacity
          style={leadStyles.filterBtn}
          onPress={() => setModalVisible(true)}>
          <Icon
            size={30}
            name="filter-circle-outline"
            color={SECONDARY}
            type="ionicon"
          />
          <Badge
            value={selectedFilterCount.toString()} // Display the count as a string
            containerStyle={{
              position: 'absolute',
              top: 4,
              right: 15,
            }}
            badgeStyle={{backgroundColor: ERROR_COLOR}}
          />
        </TouchableOpacity>
      </View>
      <ScrollView
        ref={scrollViewRef}
        style={appStyles.scrollStyle}
        showsVerticalScrollIndicator={false}>
        <RenderEmptyData
          myData={allTasksData}
          text={'No Tasks Found'}
          textColor={THEME_COLOR}
        />
        <View style={{marginBottom: 40}}>
          {allTasksData?.map(item => (
            <TaskItem
              key={item?.ID}
              taskData={item}
              status={feedBackStatusData}
              loginData={loginData}
              staffListData={staffListData}
            />
          ))}
        </View>
      </ScrollView>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={leadStyles.modalContainer}
          onPress={() => setModalVisible(false)}>
          <TouchableOpacity style={leadStyles.modal} activeOpacity={1}>
            <View
              style={{
                ...appStyles.rowSpread,
                backgroundColor: BACKGROUNDCOLOR,
                padding: 12,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('staffToAssign', null);
                    setValue('status', null);
                    setValue('fromDate', null);
                    setValue('toDate', null);
                  }}>
                  <Text
                    color={WARNING_COLOR}
                    style={{...appStyles.subTitle, color: WARNING_COLOR}}
                    mr={10}>
                    Reset
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    setSubmit(!submit);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 12,
                marginTop: 20,
              }}>
              {isTeamLeader && (
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => {
                        setStaffDialog(true);
                      }}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.NAME}
                        placeholder="Staff"
                        editable={false}
                        rightIcon={{
                          type: 'ant-design',
                          name: 'down',
                          size: 18,
                        }}
                        inputContainerStyle={leadStyles.inputContainerStyle}
                      />
                    </TouchableOpacity>
                  )}
                  name="staffToAssign"
                  defaultValue=""
                />
              )}
            </View>
            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 12,
              }}>
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      setStatusDialog(true);
                    }}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value?.name}
                      placeholder="Status"
                      editable={false}
                      rightIcon={{
                        type: 'ant-design',
                        name: 'down',
                        size: 18,
                      }}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="status"
                defaultValue=""
              />
            </View>
            <View
              style={{
                ...appStyles.rowSpread,
                paddingHorizontal: 12,
              }}>
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      setOpenFromDatePicker(true);
                    }}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={
                        value && dayjs(value?.fromDate).format('YYYY-MM-DD')
                      }
                      editable={false}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                      containerStyle={{zIndex: 1}}
                      placeholder="From Date"
                      leftIcon={{
                        type: 'ant-design',
                        name: 'calendar',
                        size: 18,
                        color: GRAY_COLOR,
                      }}
                    />
                  </TouchableOpacity>
                )}
                name="fromDate"
                defaultValue=""
              />
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      setOpenToDatePicker(true);
                    }}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value && dayjs(value?.toDate).format('YYYY-MM-DD')}
                      placeholder="To Date"
                      editable={false}
                      containerStyle={{zIndex: 1}}
                      leftIcon={{
                        type: 'ant-design',
                        name: 'calendar',
                        size: 18,
                        color: GRAY_COLOR,
                      }}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="toDate"
                defaultValue=""
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          margin: 10,
          alignItems: 'center',
        }}>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Icon
            name="chevron-back"
            type="ionicon"
            color={currentPage === 1 ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleFirstPage}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Text style={{color: currentPage === 1 ? '#999' : PRIMARY}}>
            First
          </Text>
        </TouchableOpacity>
        <Text
          color={THEME_COLOR}>{`Page ${currentPage} of ${totalPages}`}</Text>

        <TouchableOpacity
          onPress={handleLastPage}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Text style={{color: currentPage === totalPages ? '#999' : PRIMARY}}>
            Last
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Icon
            name="chevron-forward"
            type="ionicon"
            color={currentPage === totalPages ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
      </View>

      <DateTimePickerModal
        isVisible={openFromDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenFromDatePicker(false);
          setValue('fromDate', res);
        }}
        onCancel={() => {
          setOpenFromDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />

      <DateTimePickerModal
        isVisible={openToDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenToDatePicker(false);
          setValue('toDate', res);
        }}
        onCancel={() => {
          setOpenToDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <TaskStatusSelectDialog
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={feedBackStatusData}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />
    </BaseView>
  );
};

export default MyTasksScreen;
