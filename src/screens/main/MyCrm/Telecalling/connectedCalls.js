/* eslint-disable react-hooks/exhaustive-deps */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Text from '../../../../components/customText';
import {TouchableOpacity, View} from 'react-native';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Badge, Icon, SearchBar} from '@rneui/themed';
import {Modal} from 'react-native';
import CustomInput from '../../../../components/customInput';
import {
  SingleSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
  StatusSelectDialog2,
} from '../../../../components/staffSelectDialog';
import {TelecallinCard} from '../../../../components/telecallingCard';
import Loader from '../../../../components/loader';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {StyleSheet} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {useFocusEffect} from '@react-navigation/native';
import Searchbar from '../../../../components/searchbarComponent';

const ConnectedCallsScreen = () => {
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [done, setDone] = useState(false);
  const [TeleFollowUpData] = useState({
    staffToAssign: null,
    multipleData: null,
    status: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: TeleFollowUpData,
  });
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(null);
  const [formModalVisible, setFormModalVisible] = useState(null);
  const [selectedTeleId, setSelectedTeleId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const firstTimeRef = React.useRef(true);
  const [selectedStatus2, setSelectedStatus2] = useState([]);
  const [statusDialog2, setStatusDialog2] = useState(false);
  const toggleStatusDialog2 = () => setStatusDialog2(!statusDialog2);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);
  const [multipleDialog, setMultipleDialog] = useState(false);
  const toggleMultipleDialog = () => setMultipleDialog(!multipleDialog);
  const scrollViewRef = useRef();
  const controllerRef = useRef(new AbortController());

  useFocusEffect(
    useCallback(() => {
      // Create a new AbortController when the screen is focused
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        controllerRef.current = new AbortController();
      }
      return () => {
        // Abort request when screen is unfocused
        controllerRef.current.abort();
      };
    }, [currentPage, done]),
  );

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

  const {
    data: connectedTelecallingData,
    isLoading: isConnectedLoading,
    refetch: refetchConnectedTelecalling,
    isRefetching: isConnectedRefetching,
  } = useQuery({
    queryKey: ['ConnectedTelecallings'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.connectedTelecallings(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          start: (currentPage - 1) * 10,
          search: {value: searchStrings},
          filter_staff: fieldData?.staffToAssign?.ID,
          FILTER_FOLLOWUP_STATUS: fieldData?.status,
        },
        controllerRef.current.signal,
      );
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );

      return res?.data?.data;
    },
    enabled: !!(vendorId && userId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        const fieldData = getValues();
        refetchConnectedTelecalling();
        const filters = [
          fieldData?.staffToAssign,
          fieldData?.multipleData,
          fieldData?.status,
        ];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
      }
      return () => {
        controllerRef.current.abort();
      };
    }, [currentPage, done, controllerRef]),
  );
  const {data: staffListData, isLoading: staffLoading} = useQuery({
    queryKey: ['StaffListData'],
    queryFn: async () => {
      const res = await apis.getAllStaff(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  const {data: teleStatusListData} = useQuery({
    queryKey: ['TeleStatusListData'],
    queryFn: async () => {
      const res = await apis.getTeleStatusList(
        {
          VENDOR_ID: vendorId,
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  const {mutate: convertToLead, isPending: isConvertingToLead} = useMutation({
    mutationFn: async payload => {
      const res = await apis.telecallingToLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        setDone(!done);
      } else {
        showErrorToast(data?.message);
      }
    },
  });
  const {data: leadStatusListData} = useQuery({
    queryKey: ['StatusListData'],
    queryFn: async () => {
      const res = await apis.leadStatus(
        {
          VENDOR_ID: vendorId,
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  useEffect(() => {
    handlePageChange(1);
  }, [done]);
  return (
    <BaseView>
      <Searchbar
        value={searchStrings}
        badgeValue={selectedFilterCount}
        onChangeText={txt => setSearchStrings(txt)}
        isAlsoFilter
        onClickFiter={() => setModalVisible(true)}
        Placeholder="Search Connected Contacts"
        onEndEditing={() => {
          setDone(!done);
        }}
        onClear={() => {
          setDone(!done);
        }}
      />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={appStyles.scrollStyle}>
        <Loader
          loading={
            isConnectedLoading ||
            staffLoading ||
            isConvertingToLead ||
            isConnectedRefetching
          }
        />
        <RenderEmptyData
          myData={connectedTelecallingData}
          textColor={THEME_COLOR}
          style={{marginTop: -60}}
        />
        {connectedTelecallingData?.map(item => (
          <TelecallinCard
            key={item?.ID}
            title={'Follow Up'}
            customerData={item}
            staffListData={staffListData}
            fallback={id => {
              setFormModalVisible(true);
              setSelectedTeleId(id);
            }}
            isAdmin={isAdmin ? true : false}
            vendorId={vendorId}
            onDelete={() => setDone(!done)}
          />
        ))}
      </ScrollView>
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
                marginBottom: 20,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('multipleData', null);
                    setValue('staffToAssign', null);
                    setValue('status', null);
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
                    setDone(!done);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {isTeamLeader && (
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
              </View>
            )}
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
                      value={value}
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
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={formModalVisible}
        onRequestClose={() => setFormModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalContainer}
          onPress={() => setFormModalVisible(false)}>
          <TouchableOpacity style={styles.modal} activeOpacity={1}>
            <Text style={appStyles.title} mt={12} ta={'center'}>
              Convert To Lead
            </Text>

            <Controller
              control={control}
              rules={{
                required: true,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <TouchableOpacity
                  style={{width: WINDOW_WIDTH / 1.2, marginTop: 20}}
                  onPress={() => {
                    setStatusDialog2(true);
                  }}>
                  <CustomInput
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    placeholder="Lead Status"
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
            <View style={styles.btnContainer}>
              <Text
                style={styles.btnTextStyle}
                onPress={() => {
                  setFormModalVisible(false);
                  setValue('status', null);
                }}>
                Cancel
              </Text>
              <Text
                onPress={() => {
                  convertToLead({
                    VENDOR_ID: vendorId,
                    ID: selectedTeleId,
                    STATUS: getValues('status')?.ID,
                  });
                  setFormModalVisible(false);
                  setValue('status', null);
                }}
                style={styles.btnTextStyle}>
                Convert
              </Text>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <SingleSelectDialog
        visible={multipleDialog}
        toggle={toggleMultipleDialog}
        data={['Assigned', 'Non-Assigned']}
        setValue={data => setValue('multipleData', data)}
        title={'Data Type'}
      />
      <StatusSelectDialog2
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={teleStatusListData?.map(i => i.TITLE)}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />
      <StatusSelectDialog
        visible={statusDialog2}
        toggle={toggleStatusDialog2}
        data={leadStatusListData?.statuss}
        setValue={setValue}
        setSelectedValue={setSelectedStatus2}
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    ...appStyles.shadow,
    backgroundColor: BACKGROUNDCOLOR,
    borderRadius: 10,
  },
  alertTitleText: {
    fontFamily: PRIMARY_SEMIBOLD,
    color: WHITE,
    padding: 20,
    fontSize: 20,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  btnTextStyle: {
    color: THEME_COLOR,
    fontSize: 14,
    fontFamily: PRIMARY_BOLD,
    backgroundColor: WHITE,
    padding: 6,
    borderRadius: 5,
    textAlign: 'center',
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: WHITE,
    borderRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '100%',
  },
});

export default ConnectedCallsScreen;
