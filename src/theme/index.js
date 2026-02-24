import {Dimensions, StyleSheet} from 'react-native';

//colors
export const PRIMARY = '#11c26d';
export const SECONDARY = '#4ae080';
export const TERTIARY = 'rgba(139, 240, 174,0.6)';
export const BACKGROUNDCOLOR = '#f5f5f5';
export const WHITE = '#fff';
export const BLACK = '#000';
export const TEXT_COLOR_PRIMARY = '#0D0D26';
export const TEXT_COLOR_SECONDARY = '#AFB0B6';
export const GRAY_COLOR = '#cccdc6';
export const THEME_COLOR = '#563232';
export const SUCCESS_COLOR = '#11c36d';
export const WARNING_COLOR = '#FDB93C';
export const ERROR_COLOR = '#FF4500';

//window dimensions
export const WINDOW_WIDTH = Dimensions.get('window').width;
export const WINDOW_HEIGHT = Dimensions.get('window').height;

//font-families
export const PRIMARY_REGULAR = 'Raleway-Regular';
export const PRIMARY_BOLD = 'Raleway-Bold';
export const PRIMARY_SEMIBOLD = 'Raleway-SemiBold';
export const PRIMARY_MEDIUM = 'Raleway-Medium';

//padding
export const XS_SPACING = 2;
export const SM_SPACING = 4;
export const MD_SPACING = 8;
export const LG_SPACING = 12;
export const XL_SPACING = 24;

//margin
export const XS_MARGIN = 5;
export const SM_MARGIN = 10;
export const MD_MARGIN = 15;
export const LG_MARGIN = 20;
export const XL_MARGIN = 25;

//font-size
export const FONT_SIZE = {
  f10: 10,
  f12: 12,
  f13: 13,
  f14: 14,
  f15: 15,
  f16: 16,
  f18: 18,
  f20: 20,
  f22: 22,
};

export const appStyles = StyleSheet.create({
  regularGray: {
    fontSize: 14,
    color: TEXT_COLOR_SECONDARY,
    fontFamily: PRIMARY_MEDIUM,
  },
  scrollStyle: {
    flexGrow: 1,
    padding: 12,
  },
  title: {
    fontSize: 18,
    color: THEME_COLOR,
    fontFamily: PRIMARY_BOLD,
  },
  subTitle: {
    fontSize: 16,
    color: THEME_COLOR,
    fontFamily: PRIMARY_SEMIBOLD,
  },
  row: {flexDirection: 'row', alignItems: 'center'},
  rowSpread: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerAndWhite: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: WHITE,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSelf: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  shadow: {
    shadowColor: BLACK,
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  splashImageStyle: {
    width: 350,
    height: 350,
  },
});
