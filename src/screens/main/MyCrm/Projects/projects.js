/* eslint-disable react/no-unstable-nested-components */
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import {ROUTES} from '../../../../navigation/routes';
import {useNavigation} from '@react-navigation/native';
import CustomButton from '../../../../components/customButton';
import {Icon, ListItem, SearchBar} from '@rneui/themed';
import BackButton from '../../../../components/backButton';
import Text from '../../../../components/customText';
import {Dropdown} from 'react-native-element-dropdown';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import {
  BLACK,
  GRAY_COLOR,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import {ICON_ORIGIN} from '../../../../constants';
import dayjs from 'dayjs';

const dropData = [
  {label: 'All', value: 'All'},
  {label: 'Regular', value: 'Regular'},
  {label: 'Non-Regular', value: 'Non-Regular'},
];
const dummy = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const renderItem = item => {
  return (
    <View style={projectStyles.item}>
      <Text style={projectStyles.textItem}>{item.label}</Text>
    </View>
  );
};

export const ProjectCard = ({
  detailScreen,
  isNewContact,
  title,
  companyName,
  mobile,
  date,
  isAdmin,
}) => {
  const navigation = useNavigation();
  return (
    <>
      <ListItem.Swipeable
        leftContent={reset => (
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Edit triggerd');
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
        )}
        rightContent={
          isAdmin
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert('Delete triggerd');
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
          <View
            style={{
              ...appStyles.rowSpread,
              backgroundColor: SECONDARY,
              margin: -12,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              paddingRight: 12,
            }}>
            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 8,
                paddingBottom: 8,
              }}>
              <Icon
                name="bookmark"
                type={ICON_ORIGIN.FONT_AWESOME}
                color={THEME_COLOR}
                containerStyle={{marginTop: -2}}
              />
              <Text
                style={{
                  ...appStyles.subTitle,
                  color: THEME_COLOR,
                  marginLeft: 16,
                }}>
                {title}
              </Text>
            </View>
            <View style={{...appStyles.rowSpread}}>
              <TouchableOpacity
                onPress={() => {
                  RNImmediatePhoneCall.immediatePhoneCall('8094000177');
                  setTimeout(() => {
                    navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN);
                  }, 500);
                }}>
                <Icon name="phone" color={THEME_COLOR} />
              </TouchableOpacity>
              {!isNewContact ? (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(detailScreen);
                  }}
                  style={{marginLeft: 12}}>
                  <Icon name="eye" color={THEME_COLOR} type="feather" />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          <Text mt={20} ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
            {companyName ?? 'N/A'}
          </Text>
          <Text mt={3} ff={PRIMARY_MEDIUM} fs={15} color={TEXT_COLOR_SECONDARY}>
            {mobile}
          </Text>
          <View style={{...appStyles.row, marginTop: 10}}>
            <Icon name="clock" type={ICON_ORIGIN.FEATHER} color={GRAY_COLOR} />
            <Text ml={10} color={GRAY_COLOR}>
              {date}
            </Text>
          </View>
          {isNewContact && (
            <TouchableOpacity
              onPress={() => Alert.alert('Converted To Lead')}
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
              }}>
              <Text color={THEME_COLOR} ff={PRIMARY_SEMIBOLD}>
                Convert To Lead
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const ProjectsScreen = () => {
  const navigation = useNavigation();
  const [searchStrings, setSearchStrings] = useState(null);
  const [value, setValue] = useState(null);

  return (
    <BaseView>
      <BackButton title={'Projects'} />
      <View style={projectStyles.searchBarContainer}>
        <SearchBar
          containerStyle={projectStyles.searchBarContainerStyle}
          style={projectStyles.searchBarStyle}
          inputContainerStyle={projectStyles.searchBarInputContainerStyle}
          value={searchStrings}
          onChangeText={txt => setSearchStrings(txt)}
          leftIconContainerStyle={projectStyles.leftContainerStyle}
          placeholder="Search Project"
        />
        <Dropdown
          style={projectStyles.dropdown}
          placeholderStyle={projectStyles.placeholderStyle}
          selectedTextStyle={projectStyles.selectedTextStyle}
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
              name="filter-circle-outline"
              color={TEXT_COLOR_SECONDARY}
              type="ionicon"
            />
          )}
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={projectStyles.scrollStyle}>
        {dummy?.map(item => (
          <ProjectCard key={item} />
        ))}
      </ScrollView>
      <View style={projectStyles.absStyle}>
        <CustomButton
          iconRight
          containerStyle={projectStyles.btnContainerStyle}
          title={'Add New Project'}
          onPress={() => navigation.navigate(ROUTES.ADD_PROJECTS_SCREEN)}
          icon={() => (
            <Icon
              name="pluscircleo"
              type="antdesign"
              size={22}
              color={'#fff'}
              style={projectStyles.buttonIcon}
            />
          )}
        />
      </View>
    </BaseView>
  );
};

export const projectStyles = StyleSheet.create({
  btnContainerStyle: {
    marginBottom: 30,
    marginTop: 30,
    zIndex: 0,
  },
  scrollStyle: {
    ...appStyles.scrollStyle,
    paddingBottom: 100,
  },
  buttonIcon: {
    marginLeft: 10,
  },
  absStyle: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  searchBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '60%',
  },
  searchBarStyle: {
    borderRadius: 20,
    padding: 0,
    borderColor: WHITE,
    color: THEME_COLOR,
    fontSize: 15,
  },
  searchBarInputContainerStyle: {
    backgroundColor: 'white',
    borderRadius: 30,
    borderColor: WHITE,
    padding: 0,
  },
  leftContainerStyle: {
    width: 30,
    height: 30,
  },
  dropdown: {
    width: '40%',
    backgroundColor: 'white',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    paddingRight: 15,
  },
  placeholderStyle: {
    fontSize: 15,
    color: GRAY_COLOR,
    marginLeft: 10,
  },
  selectedTextStyle: {
    fontSize: 14,
    color: BLACK,
    marginLeft: 10,
  },
  item: {
    paddingLeft: 10,
    backgroundColor: WHITE,
  },
  textItem: {
    fontSize: 15,
    color: BLACK,
    paddingVertical: 6,
  },

  /////card
  buttonStyle: {
    ...appStyles.center,
    minHeight: '100%',
    maxWidth: '100%',
    backgroundColor: WHITE,
    borderRadius: 10,
  },
  swipeContainerStyle: {
    ...appStyles.shadow,
    borderRadius: 8,
    padding: 12,
    backgroundColor: WHITE,
    justifyContent: 'flex-start',
  },
});
export default ProjectsScreen;
