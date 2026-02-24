import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {ROUTES} from './routes';
import {
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TERTIARY,
  THEME_COLOR,
  WHITE,
} from '../theme';
import MeetingsScreen from '../screens/main/meetings/meetings';
import NewMeetingScreen from '../screens/main/meetings/newMeeting';
import TodayMeetings from '../screens/main/meetings/todayMeetings';
import TomorrowMeetings from '../screens/main/meetings/tomorrowMeetings';
import DroppedMeetingsScreen from '../screens/main/meetings/droppedMeetings';

const Tab = createMaterialTopTabNavigator();

export const MeetingsNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName={ROUTES.TODAY_MEETINGS}
      screenOptions={{
        tabBarScrollEnabled: true,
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
        tabBarInactiveTintColor: WHITE,
        tabBarStyle: {
          backgroundColor: SECONDARY,
        },
      }}>
      <Tab.Screen
        name={ROUTES.TODAY_MEETINGS}
        component={TodayMeetings}
        options={{tabBarLabel: 'Today', lazy: true}}
      />
      <Tab.Screen
        name={ROUTES.TOMORROW_MEETINGS}
        component={TomorrowMeetings}
        options={{tabBarLabel: 'Tomorrow', lazy: true}}
      />
      <Tab.Screen
        name={ROUTES.MEETINGS_SCREEN}
        component={MeetingsScreen}
        options={{tabBarLabel: 'All Meetings', lazy: true}}
      />
      <Tab.Screen
        name={ROUTES.DROPPED_MEETINGS_SCREEN}
        component={DroppedMeetingsScreen}
        options={{tabBarLabel: 'Dropped Meetings', lazy: true}}
      />
      {/* <Tab.Screen
        name={ROUTES.NEW_MEETING_SCREEN}
        component={NewMeetingScreen}
        options={{tabBarLabel: 'New Meetings', lazy: true}}
      /> */}
    </Tab.Navigator>
  );
};
