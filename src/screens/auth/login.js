import React from 'react';
import {Keyboard} from 'react-native';
import BaseView from '../../components/baseView';
import CustomInput from '../../components/customInput';
import {
  MD_MARGIN,
  MD_SPACING,
  PRIMARY_MEDIUM,
  SM_MARGIN,
  THEME_COLOR,
  XL_MARGIN,
  appStyles,
} from '../../theme';
import CustomButton from '../../components/customButton';
import {ScrollView, View} from 'react-native';
import {StyleSheet} from 'react-native';
import MyAppLogo from '../../components/myLogo';
import {LoginValidation} from '../../Validation';
import {useAppStore} from '../../store/useAppStore';
import {Controller, useForm} from 'react-hook-form';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../../service/api';
import {showErrorToast, showSuccessToast} from '../../utils/ToastManager';
import Text from '../../components/customText';
import {TDI} from '../../images';
import FastImage from 'react-native-fast-image';

const LoginScreen = () => {
  const token = useAppStore(s => s.authToken);
  const setLoginData = useAppStore(s => s.setLoginData);

  const [isKeyboardOpen, setIsKeyboardOpen] = React.useState(false);
  React.useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setIsKeyboardOpen(true);
      },
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setIsKeyboardOpen(false);
      },
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const [LoginData] = React.useState({
    phone: __DEV__ ? '8094000177' : null,
    password: __DEV__ ? 'tdi12345' : null,
  });
  const {control, getValues, setFocus} = useForm({
    defaultValues: LoginData,
  });

  const {mutate, isPending} = useMutation({
    mutationFn: async payload => {
      const res = await apis.userLogin(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.data) {
        showSuccessToast('Login Successfully');
        setLoginData(data);
      } else {
        showErrorToast(
          data?.message || data?.error || 'Check your internet connection!',
        );
      }
    },
  });

  const onLogin = () => {
    const data = {
      phone: getValues('phone'),
      password: getValues('password'),
      device_token: token?.token,
    };
    const errors = LoginValidation(data);
    if (!errors) {
      mutate(data);
    }
  };
  return (
    <BaseView>
      <MyAppLogo />
      <ScrollView
        contentContainerStyle={styles.scrollContainerStyle}
        keyboardShouldPersistTaps="handled">
        <View style={styles.loginInputContainer}>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="Username*"
                label="Username*"
                value={value}
                keyboardType="numeric"
                maxLength={10}
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
                onSubmitEditing={() => setFocus('password')}
              />
            )}
            name="phone"
            defaultValue=""
          />
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="Password*"
                label="Password*"
                password
                value={value}
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="password"
            defaultValue=""
          />
          <CustomButton loading={isPending} title={'Login'} onPress={onLogin} />
        </View>
        {!isKeyboardOpen && (
          <View style={styles.tdiLogoContainer}>
            <Text style={styles.smartText}>-- A Smart Initiative by --</Text>
            <View style={appStyles.center}>
              <FastImage
                source={TDI}
                style={styles.imageSpecs}
                resizeMode={FastImage.resizeMode.contain}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  loginInputContainer: {
    marginTop: XL_MARGIN * 6,
    paddingHorizontal: MD_SPACING * 2,
    flex: 1,
  },
  scrollContainerStyle: {
    flexGrow: 1,
  },
  inputContainerStyle: {borderWidth: 1},
  tdiLogoContainer: {
    justifyContent: 'flex-end',
    flex: 1,
    bottom: XL_MARGIN,
  },
  smartText: {
    textAlign: 'center',
    marginTop: MD_MARGIN * 2,
    color: THEME_COLOR,
    fontFamily: PRIMARY_MEDIUM,
  },
  imageSpecs: {
    width: 60,
    height: 60,
    borderRadius: 5,
    marginTop: SM_MARGIN,
  },
  userContainer: {
    ...appStyles.rowSpread,
    padding: 12,
    marginBottom: 20,
  },
  chooseType: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  forCandidate: {height: 27, width: 27, resizeMode: 'center'},
  forOrg: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    marginLeft: 10,
  },
  user: {
    alignItems: 'center',
  },
  orgStyle: {height: 27, width: 27, resizeMode: 'center'},
});

export default LoginScreen;
