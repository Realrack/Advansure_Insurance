import React, {useState} from 'react';
import {useRoute} from '@react-navigation/native';
import {useAppStore} from '../../store/useAppStore';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import {ScrollView, TouchableOpacity, View} from 'react-native';
import {PersonalDetailItem} from '../../components/personalDetailItem';
import Text from '../../components/customText';
import dayjs from 'dayjs';
import {appStyles, GRAY_COLOR, PRIMARY_SEMIBOLD} from '../../theme';
import {Icon} from '@rneui/themed';
import {StaffShowDialog} from '../../components/staffSelectDialog';

const NotificationDetail = () => {
  const route = useRoute();
  const {notice} = route.params;
  const isHr = useAppStore(s => s.isHr);
  const [dialog, setDialog] = useState(false);
  const toggleDialog = () => setDialog(!dialog);

  return (
    <BaseView>
      <BackButton title={'Notification Details'} />
      <ScrollView>
        <View style={{padding: 12}}>
          {isHr && notice?.staff_names?.length > 0 ? (
            <TouchableOpacity
              onPress={toggleDialog}
              activeOpacity={0.89}
              style={{
                backgroundColor: GRAY_COLOR,
                borderRadius: 10,
                height: 50,
                justifyContent: 'center',
                flex: 1,
                marginVertical: 20,
              }}>
              <View style={appStyles.row}>
                <Text flex={1} fs={14} ml={12} ff={PRIMARY_SEMIBOLD}>
                  Selected Staffs
                </Text>
                <Icon
                  name="chevron-down"
                  type="entypo"
                  containerStyle={{marginRight: 8}}
                />
              </View>
            </TouchableOpacity>
          ) : null}
          <PersonalDetailItem
            title={'Sender Name'}
            value={notice?.sender_name}
          />
          <PersonalDetailItem title={'Message'} value={notice?.massage} />
          <PersonalDetailItem
            title={'Time'}
            value={dayjs(notice?.created_at).format('hh:mm a')}
          />
          <PersonalDetailItem
            title={'Date'}
            value={dayjs(notice?.created_at).format('DD MMM YYYY')}
          />
        </View>
      </ScrollView>
      <StaffShowDialog
        visible={dialog}
        toggle={toggleDialog}
        data={notice?.staff_names}
        isMeeting
      />
    </BaseView>
  );
};

export default NotificationDetail;
