/* eslint-disable react-hooks/exhaustive-deps */
import React, {useCallback, useEffect, useState} from 'react';
import {View, ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import {THEME_COLOR, WHITE, appStyles} from '../../theme';
import {showSuccessToast} from '../../utils/ToastManager';
import BaseView from '../../components/baseView';
import {Icon} from '@rneui/themed';
import {PDF, TEMPUSERIMAGE} from '../../images';
import Text from '../../components/customText';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../navigation/routes';
import {ICON_ORIGIN, STATUS} from '../../constants';
import {STORAGE_KEYS, getData} from '../../service/local_storage';
import SendIntentAndroid from 'react-native-send-intent';
import MonthPicker from 'react-native-month-year-picker';
import dayjs from 'dayjs';
import {useUserStore} from '../../store/useUserStore';
import {RenderEmptyData} from '../../components/renderEmptyData';
import Loader from '../../components/loader';
import {useAppStore} from '../../store/useAppStore';
import {requestStoragePermission} from '../../utils/downloadPermission';
import ReactNativeBlobUtil from 'react-native-blob-util';
import FastImage from 'react-native-fast-image';

const Months = [];

const SalaryCard = ({salaryData, download, date}) => {
  const navigation = useNavigation();
  return (
    <View style={styles.card}>
      <Text ta={'center'} style={appStyles.subTitle}>
        {dayjs(date).format('MMMM YYYY')} Salary Slip
      </Text>
      <View style={appStyles.row}>
        <FastImage
          source={PDF}
          style={styles.imgSpecs}
          resizeMode={FastImage.resizeMode.contain}
        />
        <View style={styles.detailText}>
          <Text>
            Basic Salary: {parseInt(salaryData?.data?.employee_basic_amount)}
          </Text>
          {/* <Text>Absents: 03</Text> */}
        </View>
        <View style={styles.btnContainer}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate(ROUTES.PDF_SCREEN, {
                pdfURL: salaryData?.pdf,
                from: 'SALARY',
              })
            }>
            <Icon name="eye" type="ionicon" size={25} color={THEME_COLOR} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => download(date, salaryData)}
            style={{marginLeft: 20}}>
            <Icon
              name="download"
              type={ICON_ORIGIN.FONT_AWESOME}
              size={25}
              color={THEME_COLOR}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const SalaryScreen = () => {
  const [loginData, setLoginData] = useState({});
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const showPicker = useCallback(value => setShow(value), []);
  const getSalarySlip = useUserStore(s => s.getSalarySlip);
  const [salaryData, setSalaryData] = useState(null);
  const salarySlipStatus = useUserStore(s => s.salarySlipStatus);
  const [myStatus, setMyStatus] = useState(false);
  const userId = useAppStore(s => s.userId);

  const loading = myStatus || salarySlipStatus === STATUS.FETCHING;

  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || date;

      showPicker(false);
      setDate(selectedDate);
    },
    [date, showPicker],
  );

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
          getSalarySlip({
            employee_id: retrievedData?.employer_id,
            month: dayjs(date).format('M'),
            year: dayjs(date).format('YYYY'),
          }).then(res => {
            setSalaryData(res?.data);
          });
        } else {
        }
      })
      .catch(error => {});
  }, [date]);

  const onDwnld = filePath => {
    SendIntentAndroid.openFileChooser({
      fileUrl: `${filePath}`,
      type: 'application/pdf',
      action: SendIntentAndroid.ACTION_VIEW,
    });
  };

  const downloadPDF = (myDate, pdfData) => {
    setMyStatus(true);
    let newDate = new Date();
    let pdfURL = pdfData?.pdf;
    let ext = '.pdf';

    const {config, fs} = ReactNativeBlobUtil;
    let DownloadDir = fs.dirs.DownloadDir;
    const filePath =
      DownloadDir +
      '/TDICRMsalarySlip_' +
      dayjs(myDate).format('MMM-YY') +
      Math.floor(newDate.getTime() + date.getSeconds() / 2) +
      ext;
    let options = {
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        title: 'Salary Slip',
        mime: 'application/pdf',
        mediaScannable: true,
        overwrite: true,
        path: filePath,
        description: 'PDF File Downloaded Successfully',
        notification: true,
      },
    };

    config(options)
      .fetch('GET', pdfURL)
      .then(async res => {
        await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
          {
            name: 'Salary Pdf',
            parentFolder: 'TDI CRM Software',
            mimeType: 'application/pdf',
          },
          'Download',
          res.path(),
        );
        onDwnld(res?.data);
        showSuccessToast('PDF File Downloaded Successfully');
        setMyStatus(false);
      });
  };
  const checkPermission = async (myDate, pdfData) => {
    const hasPermissions = await requestStoragePermission();
    if (hasPermissions) {
      downloadPDF(myDate, pdfData);
    }
  };

  return (
    <BaseView>
      <Loader loading={loading} />
      <View style={styles.profileContainer}>
        <FastImage
          source={
            loginData?.employer_profile
              ? {
                  uri: `https://www.new.advansureinsurance.com/uploads/staff/${loginData?.employer_profile}`,
                }
              : TEMPUSERIMAGE
          }
          resizeMode={FastImage.resizeMode.contain}
          style={styles.tempImg}
        />
        <View>
          <Text ml={8} style={appStyles.title}>
            {loginData?.employer_name}
          </Text>
          <Text ml={10}>({loginData?.employer_position_id})</Text>
          <Text ml={10}>Employee Id: {loginData?.employer_id}</Text>
        </View>
        <TouchableOpacity
          onPress={() => showPicker(true)}
          style={[
            appStyles.rowSpread,
            {
              alignSelf: 'flex-start',
              marginTop: 10,
              borderWidth: 1,
              borderColor: THEME_COLOR,
              padding: 8,
              borderRadius: 10,
            },
          ]}>
          <Text mr={10} color={THEME_COLOR}>
            {dayjs(date).format('YYYY-MM')}
          </Text>
          <Icon
            name="calendar"
            color={THEME_COLOR}
            type={ICON_ORIGIN.FONT_AWESOME}
          />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        {show && (
          <MonthPicker
            onChange={onValueChange}
            value={date}
            maximumDate={new Date()}
          />
        )}
        {salaryData?.error && (
          <RenderEmptyData
            myData={Months}
            text={'No salary slip found'}
            textColor={THEME_COLOR}
            style={{marginTop: -60}}
          />
        )}
        {salaryData?.data && (
          <SalaryCard
            salaryData={salaryData}
            date={date}
            download={checkPermission}
          />
        )}
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  profileContainer: {
    ...appStyles.rowSpread,
    ...appStyles.shadow,
    paddingHorizontal: 12,
    backgroundColor: WHITE,
    borderBottomEndRadius: 40,
    borderBottomStartRadius: 40,
    paddingVertical: 10,
    marginBottom: 10,
  },
  tempImg: {
    width: 70,
    height: 70,
    borderRadius: 30,
  },
  card: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    padding: 8,
    marginBottom: 20,
  },
  imgSpecs: {
    width: 50,
    height: 50,
  },
  detailText: {
    marginLeft: 15,
  },
  btnContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    // alignSelf: 'flex-end',
  },
});

export default SalaryScreen;
