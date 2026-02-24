/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unstable-nested-components */
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Text from '../../../../components/customText';
import BackButton from '../../../../components/backButton';
import Timeline from 'react-native-timeline-flatlist';
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ERROR_COLOR,
  PRIMARY_BOLD,
  THEME_COLOR,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TERTIARY,
  WHITE,
  appStyles,
  PRIMARY,
  BACKGROUNDCOLOR,
  SUCCESS_COLOR,
  WARNING_COLOR,
  BLACK,
} from '../../../../theme';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {CardItem} from '../../../../components/cardItem';
import {Controller, useForm} from 'react-hook-form';
import {
  LeadStatusSelectDialog,
  SourceSelectDialog,
  StaffSelectDialog,
} from '../../../../components/staffSelectDialog';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import dayjs from 'dayjs';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {ProposalCard} from '../Sales/proposals';
import {useAppStore} from '../../../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {size} from 'lodash';

const LeadDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const userId = useAppStore(s => s.userId);
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const vendorId = useAppStore(s => s.vendorId);
  const salesStatus = useAppStore(s => s.salesStatus);

  const firstTimeRef = React.useRef(true);

  const {
    customerData,
    staffListData,
    leadSourceListData,
    leadStatusListData,
    title,
  } = route.params;
  useEffect(() => {
    const tempArrayStaff = customerData?.staff
      ?.filter(i => i.selected == 1)
      .map(i => {
        return {...i, ID: i.id, NAME: i.name};
      });
    setValue('staffToAssign', tempArrayStaff[0]);

    const tempArraySource = customerData?.source
      ?.filter(i => i.selected == 1)
      .map(i => {
        return {...i, ID: i.id, TITLE: i.name};
      });
    setValue('source', tempArraySource[0]);

    const tempArrayStatus = customerData?.status
      ?.filter(i => i.selected == 1)
      .map(i => {
        return {...i, ID: i.id, TITLE: i.name};
      });
    setValue('leadStatus', tempArrayStatus[0]);
  }, []);
  const [selectedButton, setSelectedButton] = useState(1);
  const buttons = [
    {id: 1, label: 'Profile'},
    {id: 2, label: 'Follow Up'},
    ...(salesStatus ? [{id: 3, label: 'Proposal'}] : []),
  ];
  //updating the state value when user press toggle buttons
  const handleButtonPress = buttonId => {
    setSelectedButton(buttonId);
  };
  const [LeadData] = useState({
    source: null,
    staffToAssign: null,
    leadStatus: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: LeadData,
  });
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const [selectedSource, setSelectedSource] = useState([]);
  const [sourceDialog, setSourceDialog] = useState(false);
  const toggleSourceDialog = () => setSourceDialog(!sourceDialog);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);
  const updateLeadStatus = useCrmStore(s => s.updateLeadStatus);
  const updateLeadStatusStatus = useCrmStore(s => s.updateLeadStatusStatus);
  const [isStatusFirstUpdate, setIsStatusFirstUpdate] = useState(0);
  useEffect(() => {
    // Check if it's not the first update
    const currentStatus = getValues('leadStatus')?.ID;
    const previousStatus = LeadData.leadStatus?.ID;
    if (isStatusFirstUpdate > 1 && currentStatus !== previousStatus) {
      // Call the updateLeadSource API
      const params = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        STATUS_ID: getValues('leadStatus')?.ID,
      };
      updateLeadStatus(params);
    } else {
      // It's the first update, set isStatusFirstUpdate to false
      setIsStatusFirstUpdate(isStatusFirstUpdate + 1);
    }
  }, [getValues('leadStatus')]);
  const updateLeadSource = useCrmStore(s => s.updateLeadSource);
  const updateLeadSourceStatus = useCrmStore(s => s.updateLeadSourceStatus);
  const [isSourceFirstUpdate, setIsSourceFirstUpdate] = useState(0);
  useEffect(() => {
    const currentSource = getValues('source')?.ID;
    const previousSource = LeadData.source?.ID;
    // Check if it's not the first update
    if (isSourceFirstUpdate > 1 && currentSource !== previousSource) {
      // Call the updateLeadSource API
      const params = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        SOURCE_ID: getValues('source')?.ID,
      };
      updateLeadSource(params);
    } else {
      // It's the first update, set isSourceFirstUpdate to false
      setIsSourceFirstUpdate(isSourceFirstUpdate + 1);
    }
  }, [getValues('source')]);
  const updateLeadStaff = useCrmStore(s => s.updateLeadStaff);
  const updateLeadStaffStatus = useCrmStore(s => s.updateLeadStaffStatus);
  const [isStaffFirstUpdate, setIsStaffFirstUpdate] = useState(0);
  useEffect(() => {
    // Check if it's not the first update
    const currentStaff = getValues('staffToAssign')?.ID;
    const previousStaff = LeadData.staffToAssign?.ID;
    if (isStaffFirstUpdate > 1 && currentStaff !== previousStaff) {
      // Call the updateLeadSource API
      const params = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        STAFF_ID: getValues('staffToAssign')?.ID,
      };
      updateLeadStaff(params);
    } else {
      // It's the first update, set isStaffFirstUpdate to false
      setIsStaffFirstUpdate(isStaffFirstUpdate + 1);
    }
  }, [getValues('staffToAssign')]);

  const [proposalCurrentPage, setProposalCurrentPage] = useState(1);
  const [proposalTotalPages, setProposalTotalPages] = useState(1);
  const handleProposalPageChange = newPage => {
    if (newPage >= 1 && newPage <= proposalTotalPages) {
      setProposalCurrentPage(newPage);
    }
  };
  const handleProposalFirstPage = () => {
    handleProposalPageChange(1);
  };
  const handleProposalLastPage = () => {
    handleProposalPageChange(proposalTotalPages);
  };
  const getLeadProposals = useCrmStore(s => s.getLeadProposals);
  const getLeadProposalsStatus = useCrmStore(s => s.getLeadProposalsStatus);
  const leadProposalsData = useCrmStore(s => s.leadProposalsData);
  const addProposalStatus = useCrmStore(s => s.addProposalStatus);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const editProposalStatus = useCrmStore(s => s.editProposalStatus);
  const [timeData, setTimeData] = useState(null);

  const {data: customFieldValues, isLoading: isCustomFieldValuesLoading} =
    useQuery({
      queryKey: ['CustomFieldValuesLead', customerData?.ID],
      queryFn: async () => {
        const res = await apis.getLeadCustomFieldValues({
          VENDOR_ID: vendorId,
          ID: customerData?.ID,
        });
        return res.data?.data;
      },
      enabled: !!(vendorId && customerData?.ID),
    });

  const {
    data: leadReminderData,
    isLoading: isLeadFollowupsLoading,
    refetch: refetchLeadFollowUps,
  } = useQuery({
    queryKey: ['AllLeadFollowUps'],
    queryFn: async () => {
      const res = await apis.getAllLeadReminders({
        VENDOR_ID: vendorId,
        LEAD_ID: customerData?.ID,
        STAFF_ID: isAdmin ? null : userId,
      });
      const tempArr = res?.data?.data?.map(item => {
        return {
          time: dayjs(item?.DATE_ADDED).format('DD MMM, YY hh:mm a'),
          title: item?.TITLE,
          description:
            (item?.DURATION ? `Duration: ${item.DURATION} hrs\n` : '') +
            (item?.REMARKS ? `Remarks: ${item.REMARKS}` : '') +
            ((item?.TITLE === 'Interested' ||
              item?.TITLE === 'Call Back' ||
              item?.TITLE === 'Follow Up') &&
            item?.REMARKS &&
            item?.REMINDER_DATE
              ? '\n'
              : '') +
            ((item?.TITLE === 'Interested' ||
              item?.TITLE === 'Call Back' ||
              item?.TITLE === 'Follow Up') &&
            item?.REMINDER_DATE
              ? `Reminder Time: ${dayjs(item.REMINDER_DATE).format(
                  'DD MMM, YY hh:mm a',
                )}`
              : ''),
        };
      });
      setTimeData(tempArr);
      return res?.data?.data;
    },
    enabled: !!(vendorId && userId && customerData) && selectedButton === 2,
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
        return;
      }
      if (vendorId && userId && selectedButton === 2) {
        refetchLeadFollowUps();
      }
    }, [vendorId, userId, selectedButton]),
  );

  useEffect(() => {
    if (selectedButton === 3) {
      getLeadProposals({
        VENDOR_ID: vendorId,
        LEAD_ID: customerData?.ID,
        STAFF_ID: userId,
      }).then(res => {
        setProposalTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
    }
  }, [
    selectedButton,
    addProposalStatus,
    deleteRowStatus,
    editProposalStatus,
    proposalCurrentPage,
  ]);
  const RenderContent = () => {
    if (selectedButton === 1) {
      const description = customerData?.DESCRIPTION || '';
      // Replace <br> with newline characters
      const formattedDescription = description.replace(/<br\s*\/?>/g, '\n');
      return (
        <BaseView style={{padding: 16, backgroundColor: BACKGROUNDCOLOR}}>
          {title !== 'Dropped Lead' && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(ROUTES.CONVERT_TO_CUSTOMER, {
                  staffListData,
                  customerData,
                })
              }
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
              }}>
              <Text color={THEME_COLOR} ff={PRIMARY_SEMIBOLD}>
                Convert To Customer
              </Text>
            </TouchableOpacity>
          )}

          <CardItem
            placeholder={'Name'}
            value={customerData?.NAME}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
          {customerData?.COMPANY && (
            <CardItem
              placeholder={'Company'}
              value={customerData?.COMPANY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.PHONE && (
            <CardItem
              placeholder={'Phone'}
              value={customerData?.PHONE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.EMAIL && (
            <CardItem
              placeholder={'Email'}
              value={customerData?.EMAIL}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.WEBSITE && (
            <CardItem
              placeholder={'Website'}
              value={customerData?.WEBSITE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.GST && (
            <CardItem
              placeholder={'GST Number'}
              value={customerData?.GST}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.ADDRESS && (
            <CardItem
              placeholder={'Address'}
              value={customerData?.ADDRESS}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.CITY && (
            <CardItem
              placeholder={'City'}
              value={customerData?.CITY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.STATE && (
            <CardItem
              placeholder={'State'}
              value={customerData?.STATE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.ZIPCODE && (
            <CardItem
              placeholder={'Zipcode'}
              value={customerData?.ZIPCODE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {size(customFieldValues?.customfields) > 0 &&
            customFieldValues?.customfields?.map(
              item =>
                item?.FIELD_VALUE !== null && (
                  <CardItem
                    key={item?.ID}
                    placeholder={item?.FIELD_NAME}
                    value={
                      item?.FIELD_TYPE === 'datepicker'
                        ? dayjs(item?.FIELD_VALUE).format('DD MMMM, YYYY')
                        : item?.FIELD_VALUE
                    }
                    placeholderColor={THEME_COLOR}
                    valueColor={BLACK}
                  />
                ),
            )}

          {customerData?.FOLLOW_UP && (
            <CardItem
              placeholder={'Last follow up'}
              value={customerData?.FOLLOW_UP}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          <CardItem
            placeholder={'Added on'}
            value={customerData?.DATE_ADDED}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
          {title === 'Dropped Lead' ? null : (
            <>
              <View
                style={{
                  ...appStyles.row,
                  marginTop: 12,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadDetailStyles.containerStyle}
                      onPress={() => setSourceDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.TITLE}
                        editable={false}
                        placeholder="Source"
                        rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                        inputContainerStyle={
                          leadDetailStyles.inputContainerStyle
                        }
                      />
                    </TouchableOpacity>
                  )}
                  name="source"
                  defaultValue=""
                />
                {isTeamLeader ? (
                  <Controller
                    control={control}
                    rules={{
                      required: true,
                    }}
                    render={({field: {onChange, onBlur, value}}) => (
                      <TouchableOpacity
                        style={leadDetailStyles.containerStyle}
                        onPress={() => setStaffDialog(true)}>
                        <CustomInput
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value?.NAME}
                          editable={false}
                          placeholder="Staff"
                          rightIcon={{
                            type: 'ant-design',
                            name: 'down',
                            size: 18,
                          }}
                          inputContainerStyle={
                            leadDetailStyles.inputContainerStyle
                          }
                        />
                      </TouchableOpacity>
                    )}
                    name="staffToAssign"
                    defaultValue=""
                  />
                ) : null}
              </View>
              <View
                style={{
                  ...appStyles.row,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadDetailStyles.containerStyle}
                      onPress={() => setStatusDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.TITLE}
                        editable={false}
                        placeholder="Status"
                        rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                        inputContainerStyle={
                          leadDetailStyles.inputContainerStyle
                        }
                      />
                    </TouchableOpacity>
                  )}
                  name="leadStatus"
                  defaultValue=""
                />
              </View>
            </>
          )}

          {customerData?.TAGS && (
            <CardItem
              style={{
                backgroundColor: SECONDARY,
                paddingHorizontal: 4,
                borderRadius: 4,
              }}
              placeholder={'Items'}
              value={customerData?.TAGS}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.DESCRIPTION && (
            <CardItem
              placeholder={'Description'}
              value={formattedDescription}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
        </BaseView>
      );
    } else if (selectedButton === 2) {
      return (
        <BaseView style={{padding: 16, backgroundColor: BACKGROUNDCOLOR}}>
          {title === 'Dropped Lead' ? null : (
            <CustomButton
              title={'Add Follow Up'}
              onPress={() => {
                navigation.navigate(ROUTES.ADD_FOLLOWUP_SCREEN, {
                  customerData,
                  from: 'Lead',
                });
              }}
            />
          )}

          <RenderEmptyData
            myData={leadReminderData}
            style={{marginTop: 0}}
            text={'No Follow-ups yet!'}
            textColor={THEME_COLOR}
          />
          {size(leadReminderData) > 0 && (
            <Timeline
              data={timeData}
              circleSize={20}
              circleColor={SUCCESS_COLOR}
              lineColor={SUCCESS_COLOR}
              timeContainerStyle={{minWidth: 52, marginTop: -5}}
              timeStyle={{
                textAlign: 'center',
                backgroundColor: WARNING_COLOR,
                color: 'white',
                padding: 5,
                borderRadius: 13,
              }}
              descriptionStyle={{color: THEME_COLOR}}
              titleStyle={{color: THEME_COLOR}}
              options={{
                style: {paddingTop: 15},
              }}
            />
          )}
        </BaseView>
      );
    } else if (selectedButton === 3) {
      return (
        <BaseView
          style={{
            padding: 16,
            backgroundColor: BACKGROUNDCOLOR,
            marginBottom: 40,
          }}>
          {title === 'Dropped Lead' ? null : (
            <CustomButton
              title={'Add Proposal'}
              onPress={() => {
                navigation.navigate(ROUTES.ADD_PROPOSAL_SCREEN, {
                  from: 'Lead',
                  customerData,
                  staffListData,
                });
              }}
            />
          )}
          <RenderEmptyData
            myData={leadProposalsData}
            text={'No Proposals Yet!'}
            textColor={THEME_COLOR}
            style={{marginTop: 0}}
          />
          <View style={{height: 20}} />
          {leadProposalsData?.map(item => (
            <ProposalCard
              key={item?.ID}
              proposalData={item}
              vendorId={vendorId}
              from={'Lead'}
              staffListData={staffListData}
            />
          ))}
        </BaseView>
      );
    }
  };

  return (
    <BaseView style={{backgroundColor: SECONDARY}}>
      <Loader
        loading={
          updateLeadStatusStatus === STATUS.FETCHING ||
          updateLeadStaffStatus === STATUS.FETCHING ||
          updateLeadSourceStatus === STATUS.FETCHING ||
          getLeadProposalsStatus === STATUS.FETCHING ||
          isLeadFollowupsLoading ||
          isCustomFieldValuesLoading
        }
      />
      <BackButton
        title={'Lead Detail'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        stickyHeaderIndices={[3]}
        showsVerticalScrollIndicator={false}>
        <Text mt={20} style={leadDetailStyles.tempImg}>
          {customerData?.NAME?.slice(0, 1)}
        </Text>
        <Text
          style={{...appStyles.title, color: THEME_COLOR}}
          ta={'center'}
          mt={20}>
          {customerData?.NAME}
        </Text>

        <View
          style={{
            ...appStyles.row,
            justifyContent: 'space-evenly',
            marginTop: 20,
          }}>
          <View>
            <TouchableOpacity
              style={[leadDetailStyles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() => {
                RNImmediatePhoneCall.immediatePhoneCall(
                  `${customerData?.PHONE?.match(/\d{10}$/)[0]}`,
                );
                navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                  customerData,
                  from: 'Lead',
                  leadStatusListData,
                });
              }}>
              <Icon
                name="phone"
                type={ICON_ORIGIN.FONT_AWESOME}
                color={'#0057cc'}
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Phone
            </Text>
          </View>
          <View>
            <TouchableOpacity
              style={[leadDetailStyles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() =>
                Linking.openURL(
                  `whatsapp://send?phone=+91${
                    customerData?.PHONE?.match(/\d{10}$/)[0]
                  }&text=${encodeURIComponent('Hello')}`,
                )
              }>
              <Icon
                name="whatsapp"
                type={ICON_ORIGIN.FONT_AWESOME}
                color="#77d952"
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Whatsapp
            </Text>
          </View>
          {customerData?.EMAIL && (
            <View>
              <TouchableOpacity
                style={[leadDetailStyles.iconTouch, {backgroundColor: WHITE}]}
                onPress={() =>
                  Linking.openURL(
                    `mailto:${customerData?.EMAIL}?subject=${encodeURIComponent(
                      'Lead Subject',
                    )}&body=${encodeURIComponent('body items')}`,
                  )
                }>
                <Icon
                  name="email-outline"
                  type={ICON_ORIGIN.MATERIAL_COMMUNITY}
                  color={ERROR_COLOR}
                  size={25}
                />
              </TouchableOpacity>
              <Text
                ff={PRIMARY_SEMIBOLD}
                color={THEME_COLOR}
                fs={14}
                ta={'center'}>
                Mail
              </Text>
            </View>
          )}
        </View>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: SECONDARY,
          }}>
          <View style={leadDetailStyles.buttonGroup}>
            {buttons.map(button => (
              <TouchableOpacity
                key={button.id}
                style={leadDetailStyles.button}
                onPress={() => handleButtonPress(button.id)}>
                <Text
                  style={[
                    leadDetailStyles.buttonText,
                    selectedButton === button.id &&
                      leadDetailStyles.selectedButtonText,
                  ]}>
                  {button.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <RenderContent />
      </ScrollView>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
        // loading={loading}
      />
      <SourceSelectDialog
        visible={sourceDialog}
        toggle={toggleSourceDialog}
        data={leadSourceListData?.sources}
        setValue={setValue}
        setSelectedValue={setSelectedSource}
        // loading={loading}
      />
      <LeadStatusSelectDialog
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={leadStatusListData?.statuss}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
        // loading={loading}
      />
      {selectedButton === 3 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 10,
            backgroundColor: BACKGROUNDCOLOR,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          }}>
          <TouchableOpacity
            onPress={() => handleProposalPageChange(proposalCurrentPage - 1)}
            disabled={proposalCurrentPage === 1}
            style={{marginRight: 10}}>
            <Icon
              name="chevron-back"
              type="ionicon"
              color={proposalCurrentPage === 1 ? '#999' : PRIMARY}
              size={30}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleProposalFirstPage}
            disabled={proposalCurrentPage === 1}
            style={{marginRight: 10}}>
            <Text style={{color: proposalCurrentPage === 1 ? '#999' : PRIMARY}}>
              First
            </Text>
          </TouchableOpacity>
          <Text
            color={
              THEME_COLOR
            }>{`Page ${proposalCurrentPage} of ${proposalTotalPages}`}</Text>

          <TouchableOpacity
            onPress={handleProposalLastPage}
            disabled={proposalCurrentPage === proposalTotalPages}
            style={{marginLeft: 10}}>
            <Text
              style={{
                color:
                  proposalCurrentPage === proposalTotalPages ? '#999' : PRIMARY,
              }}>
              Last
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleProposalPageChange(proposalCurrentPage + 1)}
            disabled={proposalCurrentPage === proposalTotalPages}
            style={{marginLeft: 10}}>
            <Icon
              name="chevron-forward"
              type="ionicon"
              color={
                proposalCurrentPage === proposalTotalPages ? '#999' : PRIMARY
              }
              size={30}
            />
          </TouchableOpacity>
        </View>
      )}
    </BaseView>
  );
};
export const leadDetailStyles = StyleSheet.create({
  tempImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: TERTIARY,
    textAlign: 'center',
    fontSize: 60,
    color: THEME_COLOR,
    verticalAlign: 'middle',
    alignSelf: 'center',
    marginTop: 20,
  },
  companyName: {
    backgroundColor: TERTIARY,
    padding: 5,
    paddingHorizontal: 8,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: 15,
  },
  iconTouch: {
    // backgroundColor: TERTIARY,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 15,
    color: WHITE,
    fontFamily: PRIMARY_BOLD,
  },
  selectedButtonText: {
    borderBottomWidth: 4,
    borderColor: THEME_COLOR,
    paddingBottom: 4,
    color: THEME_COLOR,
  },
  containerStyle: {
    flex: 1,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
});

export default LeadDetailScreen;
