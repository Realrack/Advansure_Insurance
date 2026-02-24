import {StyleSheet} from 'react-native';
import React from 'react';
import {Text as RNEText} from '@rneui/themed';
import {PRIMARY_REGULAR, TEXT_COLOR_PRIMARY} from '../theme';

export default function Text({
  children,
  style,
  color,
  mt,
  fs,
  ff,
  ml,
  mb,
  mr,
  ta,
  pt,
  pb,
  pl,
  pr,
  width,
  ...rest
}) {
  return (
    <RNEText
      {...rest}
      style={StyleSheet.flatten([
        StyleSheet.flatten([styles.text, style]),
        color && StyleSheet.flatten([styles.color(color), style]),
        mt && StyleSheet.flatten([styles.mt(mt), style]),
        ml && StyleSheet.flatten([styles.ml(ml), style]),
        mb && StyleSheet.flatten([styles.mb(mb), style]),
        mr && StyleSheet.flatten([styles.mr(mr), style]),
        pt && StyleSheet.flatten([styles.pt(pt), style]),
        pb && StyleSheet.flatten([styles.pb(pb), style]),
        pl && StyleSheet.flatten([styles.pl(pl), style]),
        pr && StyleSheet.flatten([styles.pr(pr), style]),
        fs && StyleSheet.flatten([styles.fs(fs), style]),
        ff && StyleSheet.flatten([styles.ff(ff), style]),
        ta && StyleSheet.flatten([styles.ta(ta), style]),
        width && StyleSheet.flatten([styles.width(width), style]),
      ])}>
      {children}
    </RNEText>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 14,
    color: TEXT_COLOR_PRIMARY,
    fontFamily: PRIMARY_REGULAR,
  },
  color: color => ({
    color,
  }),
  mt: mt => ({
    marginTop: mt,
  }),
  mb: mb => ({
    marginBottom: mb,
  }),
  mr: mr => ({
    marginRight: mr,
  }),
  ml: ml => ({
    marginLeft: ml,
  }),
  pt: pt => ({
    paddingTop: pt,
  }),
  pb: pb => ({
    paddingBottom: pb,
  }),
  pl: pl => ({
    paddingLeft: pl,
  }),
  pr: pr => ({
    paddingRight: pr,
  }),
  fs: fs => ({
    fontSize: fs,
  }),
  ff: ff => ({
    fontFamily: ff,
  }),
  ta: ta => ({
    textAlign: ta,
  }),
  width: width => ({
    width: width,
  }),
});
