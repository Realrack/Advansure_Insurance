import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {ROUTES} from './routes';
import {
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TERTIARY,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
} from '../theme';
import ConnectedCallsScreen from '../screens/main/MyCrm/Telecalling/connectedCalls';
import TeleFolllowUpsScreen from '../screens/main/MyCrm/Telecalling/teleFollowUps';

const Tab = createMaterialTopTabNavigator();

export const ConnectedNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName={ROUTES.TELECALLING_FOLLOWUPS}
      screenOptions={{
        // tabBarScrollEnabled: true,
        tabBarIndicatorStyle: {
          backgroundColor: THEME_COLOR,
          height: 4,
        },
        swipeEnabled: false,

        tabBarPressColor: TERTIARY,
        tabBarLabelStyle: {
          fontSize: 14,
          fontFamily: PRIMARY_SEMIBOLD,
        },
        tabBarActiveTintColor: THEME_COLOR,
        tabBarInactiveTintColor: TEXT_COLOR_SECONDARY,
        tabBarStyle: {
          backgroundColor: SECONDARY,
        },
      }}>
      <Tab.Screen
        name={ROUTES.TELECALLING_FOLLOWUPS}
        component={TeleFolllowUpsScreen}
        options={{tabBarLabel: 'Today Follow Ups', lazy: true}}
      />
      <Tab.Screen
        name={ROUTES.CONNECTED_CALLS_SCREEN}
        component={ConnectedCallsScreen}
        options={{tabBarLabel: 'All', lazy: true}}
      />
    </Tab.Navigator>
  );
};
