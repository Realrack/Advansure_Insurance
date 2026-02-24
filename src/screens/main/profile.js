import React, {useEffect, useState} from 'react';
import Text from '../../components/customText';
import BaseView from '../../components/baseView';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../navigation/routes';
import {
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {Icon} from '@rneui/themed';
import {TEMPUSERIMAGE} from '../../images';
import {
  BACKGROUNDCOLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  THEME_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../theme';
import {ICON_ORIGIN, STATUS} from '../../constants';
import {resetLoginCredentials} from '../../service/keyChain';
import {useAppStore} from '../../store/useAppStore';
import {STORAGE_KEYS, deleteData, getData} from '../../service/local_storage';
import {useCrmStore} from '../../store/useCrmStore';
import Loader from '../../components/loader';
import FastImage from 'react-native-fast-image';

const ProfileItem = ({onPress, title}) => {
  return (
    <TouchableOpacity style={styles.accordion} onPress={onPress}>
      <Text style={appStyles.subTitle} ml={10}>
        {title}
      </Text>
      <Icon
        name="right"
        size={20}
        color={THEME_COLOR}
        type={ICON_ORIGIN.ANT_DESIGN}
      />
    </TouchableOpacity>
  );
};

const ProfileScreen = () => {
  const navigation = useNavigation();
  const isHr = useAppStore(s => s.isHr);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const [imageUri, setImageUri] = useState('');
  const [modalVisibleStatus, setModalVisibleStatus] = useState(false);
  const [loginData, setLoginData] = useState({});

  const [modalVisible, setModalVisible] = useState(false);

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
  const logout = useCrmStore(s => s.logout);
  const logoutStatus = useCrmStore(s => s.logoutStatus);
  const setUserId = useAppStore(s => s.setUserId);
  const setIsAdmin = useAppStore(s => s.setIsAdmin);
  const setVendorId = useAppStore(s => s.setVendorId);
  const hydrateApp = useAppStore(s => s.hydrateApp);
  const pgLoad = logoutStatus === STATUS.FETCHING;

  const showModalFunction = (visible, imageURL) => {
    setImageUri(imageURL);
    setModalVisibleStatus(visible);
  };
  return (
    <BaseView>
      <Loader loading={pgLoad} />
      <View style={styles.bgContainer}>
        <Text style={styles.profileText}>My Profile</Text>
      </View>

      <Modal
        transparent={false}
        animationType={'fade'}
        visible={modalVisibleStatus}
        onRequestClose={() => {
          showModalFunction(!modalVisibleStatus, '');
        }}
        collapsable>
        <View style={styles.modelStyle}>
          <FastImage
            style={styles.fullImageStyle}
            source={imageUri ? {uri: imageUri} : TEMPUSERIMAGE}
            resizeMode={FastImage.resizeMode.contain}
          />
          <TouchableOpacity
            style={styles.closeButtonStyle}
            onPress={() => {
              showModalFunction(!modalVisibleStatus, '');
            }}>
            <Icon name="close" color={PRIMARY} size={35} />
          </TouchableOpacity>
        </View>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalContainer}
          onPress={() => setModalVisible(false)}>
          <TouchableOpacity style={styles.modal} activeOpacity={1}>
            <Text style={styles.alertTitleText}>Confirm Logout</Text>
            <View style={styles.btnContainer}>
              <Text
                style={styles.btnTextStyle}
                onPress={() => setModalVisible(false)}>
                Cancel
              </Text>
              <Text
                onPress={async () => {
                  logout();
                  await resetLoginCredentials();
                  deleteData(STORAGE_KEYS.LOGIN_DATA);
                  await hydrateApp();
                  setUserId(null);
                  setIsAdmin(null);
                  setVendorId(null);
                  setModalVisible(false);
                }}
                style={styles.btnTextStyle}>
                Ok
              </Text>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <View style={styles.mainCont}>
        <TouchableOpacity style={styles.imgContStyle}>
          <FastImage
            onPress={() => {
              showModalFunction(
                true,
                loginData?.employer_profile
                  ? `https://www.new.advansureinsurance.com/uploads/staff/${loginData?.employer_profile}`
                  : null,
              );
            }}
            source={
              loginData?.employer_profile
                ? {
                    uri: `https://www.new.advansureinsurance.com/uploads/staff/${loginData?.employer_profile}`,
                  }
                : TEMPUSERIMAGE
            }
            style={styles.tempImg}

            // resizeMode={FastImage.resizeMode.contain}
          />
        </TouchableOpacity>
        <Text style={appStyles.title} ta={'center'} mt={10}>
          {loginData?.employer_name}
        </Text>
        <Text ta={'center'} fs={12}>
          ({loginData?.employer_position_id})
        </Text>
        <Text mb={20} ta={'center'} fs={12}>
          {loginData?.employer_phone}
        </Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {loginData?.employer_position_id === 'admin' || isHr ? (
            <>
              <ProfileItem
                title={'New Requests'}
                onPress={() =>
                  navigation.navigate(ROUTES.SHOW_LEAVE_REQUESTS_SCREEN, {
                    loginData,
                    comType: 'New Requests',
                  })
                }
              />
              <ProfileItem
                title={'Previous Requests'}
                onPress={() =>
                  navigation.navigate(ROUTES.SHOW_LEAVE_REQUESTS_SCREEN, {
                    loginData,
                    comType: 'Previous Requests',
                  })
                }
              />
            </>
          ) : null}
          <ProfileItem
            title={isTeamLeader ? 'Team Report' : 'My Reporting'}
            onPress={() => navigation.navigate(ROUTES.WORK_REPORT)}
          />
          <ProfileItem
            title={'My Files'}
            onPress={() =>
              navigation.navigate(ROUTES.MY_FILES, {
                loginData,
              })
            }
          />
          <ProfileItem
            title={'My Leaves'}
            onPress={() => {
              navigation.navigate(ROUTES.LEAVE_SCREEN);
            }}
          />

          <ProfileItem
            title={'My Salary'}
            onPress={() => {
              navigation.navigate(ROUTES.SALARY_SCREEN);
            }}
          />

          <ProfileItem
            title={'Logout'}
            onPress={() => {
              setModalVisible(true);
            }}
          />
        </ScrollView>
      </View>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  bgContainer: {
    backgroundColor: THEME_COLOR,
    height: WINDOW_WIDTH / 2,
  },
  tempImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    borderColor: WHITE,
    zIndex: 1,
    alignSelf: 'center',
  },
  profileText: {
    textAlign: 'center',
    color: WHITE,
    fontFamily: PRIMARY_BOLD,
    fontSize: 20,
    marginTop: 10,
  },
  imgContStyle: {
    marginTop: -45,
    alignSelf: 'center',
  },
  mainCont: {
    ...appStyles.shadow,
    borderTopLeftRadius: 33,
    borderTopRightRadius: 33,
    backgroundColor: BACKGROUNDCOLOR,
    marginTop: -35,
    flex: 1,
    // paddingHorizontal: 16,
  },
  accordion: {
    ...appStyles.shadow,
    ...appStyles.rowSpread,
    backgroundColor: WHITE,
    paddingHorizontal: 12,
    borderRadius: 10,
    paddingVertical: 12,
    marginVertical: 12,
    marginHorizontal: 16,
  },
  fullImageStyle: {
    justifyContent: 'center',
    alignItems: 'center',
    height: WINDOW_WIDTH,
    width: WINDOW_WIDTH - 16,
  },
  modelStyle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BACKGROUNDCOLOR,
  },
  closeButtonStyle: {
    width: 35,
    height: 35,
    top: 50,
    right: 20,
    position: 'absolute',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'rgba(73, 57, 59, 0.9)',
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
    padding: 3,
    borderRadius: 5,
    textAlign: 'center',
    width: WINDOW_WIDTH / 5.3,
  },
});

export default ProfileScreen;
