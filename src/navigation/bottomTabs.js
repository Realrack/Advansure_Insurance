/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import {Icon} from '@rneui/themed';
import {THEME_COLOR, PRIMARY_BOLD, PRIMARY} from '../theme';
import HomeScreen from '../screens/main/home';
import {ROUTES} from './routes';
import ProfileScreen from '../screens/main/profile';
import {ICON_ORIGIN} from '../constants';
import MyCrmScreen from '../screens/main/myCrm';
import MyLeadsScreen from '../screens/main/MyCrm/Leads/myLeads';
import MyTelecallingScreen from '../screens/main/MyCrm/Telecalling/myTelecalling';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import DialerScreen from '../screens/main/MyCrm/Telecalling/dialer';
import {useAppStore} from '../store/useAppStore';
import NotificationsScreen from '../screens/main/notifications';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  const isAdmin = useAppStore(s => s.isAdmin);
  return (
    <Tab.Navigator
      initialRouteName={ROUTES.HOME_SCREEN}
      screenOptions={({route}) => ({
        tabBarIcon: ({color, focused}) => {
          let iconName;
          let type;
          let size;

          if (route.name === ROUTES.HOME_SCREEN) {
            iconName = focused ? 'home' : 'home-outline';
            type = ICON_ORIGIN.IONICON;
          } else if (route.name === ROUTES.MY_CRM_SCREEN) {
            iconName = focused ? 'pie-chart' : 'pie-chart-outline';
            type = ICON_ORIGIN.IONICON;
            size = 25;
          } else if (route.name === ROUTES.MY_TELECALLING_SCREEN) {
            iconName = focused ? 'call' : 'call-outline';
            type = ICON_ORIGIN.IONICON;
          } else if (route.name === ROUTES.MY_LEADS_SCREEN) {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
            type = ICON_ORIGIN.IONICON;
          } else if (route.name === ROUTES.PROFILE_SCREEN) {
            iconName = focused ? 'person' : 'person-outline';
            type = ICON_ORIGIN.IONICON;
          } else if (route.name === ROUTES.DIALER) {
            iconName = focused ? 'keypad' : 'keypad-outline';
            type = ICON_ORIGIN.IONICON;
          } else if (route.name === ROUTES.NOTIFICATION_SCREEN) {
            iconName = 'bell';
            type = ICON_ORIGIN.ENTYPO;
          }

          return (
            <Icon
              name={iconName}
              size={size ?? 22}
              color={color}
              type={type ?? 'font-awesome'}
            />
          );
        },
        tabBarStyle: {
          margin: 0,
          height: 60,
          padding: 4,
          borderTopRightRadius: 20,
          borderTopLeftRadius: 20,
          display: 'flex',
        },
        tabBarLabelStyle: {
          fontFamily: PRIMARY_BOLD,
          fontSize: 10,
          alignSelf: 'center',
          zIndex: 2,
          marginBottom: 4,
        },
        tabBarActiveTintColor: THEME_COLOR,
        tabBarHideOnKeyboard: true,
        headerShown: false,
      })}>
      <Tab.Screen
        name={ROUTES.HOME_SCREEN}
        component={HomeScreen}
        options={{tabBarLabel: 'Home'}}
      />
      <Tab.Screen
        name={ROUTES.MY_CRM_SCREEN}
        component={MyCrmScreen}
        options={{tabBarLabel: 'My CRM'}}
      />
      {!isAdmin && (
        <Tab.Screen
          name={ROUTES.DIALER}
          component={DialerScreen}
          options={{tabBarLabel: 'Dialer'}}
        />
      )}

      <Tab.Screen
        name={ROUTES.MY_TELECALLING_SCREEN}
        component={MyTelecallingScreen}
        options={{tabBarLabel: 'Telecalling'}}
      />
      <Tab.Screen
        name={ROUTES.MY_LEADS_SCREEN}
        component={MyLeadsScreen}
        options={{tabBarLabel: 'Leads'}}
      />
      <Tab.Screen
        name={ROUTES.NOTIFICATION_SCREEN}
        component={NotificationsScreen}
        options={{tabBarLabel: 'Notifications'}}
      />
      <Tab.Screen
        name={ROUTES.PROFILE_SCREEN}
        component={ProfileScreen}
        options={{tabBarLabel: 'Profile'}}
      />
    </Tab.Navigator>
  );
};

export default BottomTabs;
