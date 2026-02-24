/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import {Icon} from '@rneui/themed';
import {useNavigation} from '@react-navigation/native';
import BaseView from '../../components/baseView';
import Text from '../../components/customText';
import {LEAVEIMAGE} from '../../images';
import {ROUTES} from '../../navigation/routes';
import {
  BLACK,
  ERROR_COLOR,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  TEXT_COLOR_PRIMARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../theme';
import BackButton from '../../components/backButton';
import {useUserStore} from '../../store/useUserStore';
import {STORAGE_KEYS, getData} from '../../service/local_storage';
import dayjs from 'dayjs';
import {STATUS} from '../../constants';
import Loader from '../../components/loader';
import {Dropdown} from 'react-native-element-dropdown';
import {checkStyles} from './employeeStatus';
import {RenderEmptyData} from '../../components/renderEmptyData';
import {RefreshControl} from 'react-native';
import FastImage from 'react-native-fast-image';

const LeaveScreen = () => {
  const navigation = useNavigation();
  const [loginData, setLoginData] = useState({});
  const myLeaves = useUserStore(s => s.myLeaves);
  const myLeavesDetails = useUserStore(s => s.myLeavesDetails);
  const myLeavesStatus = useUserStore(s => s.myLeavesStatus);
  const appliedLeaveStatus = useUserStore(s => s.appliedLeaveStatus);

  const [myStatus, setMyStatus] = useState(false);
  const [value, setValue] = useState(null);
  const [filteredData, setFilteredData] = useState([]);
  const [refersh, setRefersh] = useState(false);
  const loading = myStatus || myLeavesStatus === STATUS.FETCHING;

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          myLeaves({employee_id: retrievedData?.employer_id}).then(res => {
            setFilteredData(res?.data?.data);
          });
          setLoginData(retrievedData);
        } else {
        }
      })
      .catch(error => {});
  }, [refersh, appliedLeaveStatus]);
  const dropData = [
    {label: 'All', value: 'All'},
    {label: 'Pending', value: 'Pending'},
    {label: 'Approved', value: 'Approved'},
    {label: 'Rejected', value: 'Rejected'},
  ];

  useEffect(() => {
    setMyStatus(true);
    if (value === 'Pending') {
      setFilteredData(
        myLeavesDetails?.filter(d => d.leave_status_text === 'pending'),
      );
      setMyStatus(false);
    } else if (value === 'Approved') {
      setFilteredData(
        myLeavesDetails?.filter(d => d.leave_status_text === 'approved'),
      );
      setMyStatus(false);
    } else if (value === 'Rejected') {
      setFilteredData(
        myLeavesDetails?.filter(item => item?.leave_status_text === 'rejected'),
      );
      setMyStatus(false);
    } else if (value === null || value === 'All') {
      setFilteredData(myLeavesDetails && myLeavesDetails);
      setMyStatus(false);
    } else {
      setFilteredData(myLeavesDetails && myLeavesDetails);
      setMyStatus(false);
    }
  }, [value]);

  const renderItem = item => {
    return (
      <View style={checkStyles.item}>
        <Text style={checkStyles.textItem}>{item.label}</Text>
      </View>
    );
  };
  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={'Leaves'} />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => setRefersh(!refersh)}
          />
        }>
        <View style={styles.baseView}>
          <View style={styles.imageAndBtnContainer}>
            <View>
              <Text style={styles.leaveSection}>Leave Section</Text>
              <Text fs={12} color={WHITE}>
                Manage your leaves here
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.APPLY_LEAVE_SCREEN)}
              style={styles.applyBtn}>
              <Icon
                name="plus"
                type="ant-design"
                size={18}
                color={THEME_COLOR}
              />
              <Text fs={12} ml={5} color={THEME_COLOR}>
                Apply for leave
              </Text>
            </TouchableOpacity>
          </View>

          <Dropdown
            style={checkStyles.dropdown}
            placeholderStyle={checkStyles.placeholderStyle}
            selectedTextStyle={checkStyles.selectedTextStyle}
            data={dropData}
            maxHeight={200}
            labelField="label"
            valueField="value"
            placeholder="Filter"
            value={value}
            onChange={item => {
              setValue(item.value);
            }}
            renderItem={renderItem}
            renderRightIcon={() => (
              <Icon
                size={22}
                name="options-outline"
                color={TEXT_COLOR_PRIMARY}
                type="ionicon"
              />
            )}
          />
          <RenderEmptyData
            text={'No Data Found'}
            textColor={THEME_COLOR}
            myData={filteredData}
          />

          {filteredData?.map(item => (
            <View key={item?.leave_id?.toString()} style={styles.card}>
              <View style={appStyles.row}>
                <FastImage
                  source={LEAVEIMAGE}
                  resizeMode={FastImage.resizeMode.contain}
                  style={styles.imgSpecs}
                />
                <View style={styles.detailContainer}>
                  <Text style={styles.leaveRequest}>Leave Request</Text>
                  <Text style={styles.detailText}>
                    Employee Id: {item?.employee_id}
                  </Text>
                  <Text style={styles.detailText}>
                    Employee Name: {loginData?.employer_name}
                  </Text>
                </View>
              </View>
              <View style={styles.borderLine} />
              <View style={appStyles.rowSpread}>
                <Text style={[styles.leaveRequest, {fontSize: 13}]}>
                  Leave Type - {item?.leave_type}
                </Text>
                <View style={appStyles.rowCenter}>
                  <Icon
                    name="circle"
                    color={
                      item?.leave_status_text === 'rejected'
                        ? ERROR_COLOR
                        : item?.leave_status_text === 'pending'
                        ? WARNING_COLOR
                        : item?.leave_status_text === 'approved'
                        ? SUCCESS_COLOR
                        : BLACK
                    }
                    size={20}
                  />
                  <Text ml={4} style={[styles.leaveRequest, {fontSize: 13}]}>
                    Status - {item?.leave_status_text}
                  </Text>
                </View>
              </View>
              <Text style={styles.detailText}>
                {item?.leave_type === 'SINGLE'
                  ? 'Date of Leave:'
                  : 'Start Date:'}{' '}
                {dayjs(item?.leave_start).format('DD/MM/YYYY')}
              </Text>
              {item?.leave_type === 'MULTIPLE' && (
                <Text style={styles.detailText}>
                  End Date: {dayjs(item?.leave_end).format('DD/MM/YYYY')}
                </Text>
              )}

              {item?.leave_comments && (
                <Text style={styles.detailText}>
                  Reason: {item?.leave_comments}
                </Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  baseView: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    margin: 12,
  },
  imageAndBtnContainer: {
    ...appStyles.rowSpread,
    paddingHorizontal: 12,
    backgroundColor: THEME_COLOR,
    paddingVertical: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  leaveSection: {
    fontSize: 14,
    fontFamily: PRIMARY_SEMIBOLD,
    color: WHITE,
  },
  applyBtn: {
    ...appStyles.rowCenter,
    ...appStyles.shadow,
    backgroundColor: WHITE,
    padding: 5,
    paddingHorizontal: 8,
    borderRadius: 18,
  },
  card: {
    ...appStyles.shadow,
    margin: 12,
    backgroundColor: WHITE,
    padding: 8,
    borderRadius: 10,
  },
  imgSpecs: {
    width: 50,
    height: 50,
  },
  detailContainer: {
    marginLeft: 10,
  },
  leaveRequest: {
    fontSize: 14,
    fontFamily: PRIMARY_SEMIBOLD,
    color: THEME_COLOR,
  },
  detailText: {
    fontSize: 12,
    fontFamily: PRIMARY_MEDIUM,
    color: THEME_COLOR,
  },
  borderLine: {
    height: 2,
    width: '100%',
    backgroundColor: THEME_COLOR,
    marginVertical: 6,
  },
});

export default LeaveScreen;
