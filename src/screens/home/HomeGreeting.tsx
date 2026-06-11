// Greeting block at the top of the Home screen — weekday + day number +
// time-of-day greeting + the standing copy line.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BO } from '../../theme/tokens';
import { Eyebrow, Sans, Serif } from '../../theme/primitives';
import { greetingFor } from '../greeting';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface HomeGreetingProps {
  /** User's display name. Omitted = greeting without a name. */
  name?: string;
  /** 1-based day in the user's practice journey. */
  dayNumber: number;
}

export function HomeGreeting({ name, dayNumber }: HomeGreetingProps) {
  const now = new Date();
  const weekday = WEEKDAYS[now.getDay()];
  const greeting = greetingFor(now.getHours());
  const trimmed = name?.trim();

  return (
    <View style={styles.greeting}>
      <Eyebrow>
        {weekday} · Day {dayNumber}
      </Eyebrow>
      <Serif size={30} style={{ marginTop: 10 }}>
        {trimmed ? `${greeting},\n${trimmed}.` : `${greeting}.`}
      </Serif>
      <Sans size={15} color={BO.textSec} style={{ marginTop: 12 }}>
        A little stillness is waiting. Take it slowly — there's nothing to get to.
      </Sans>
    </View>
  );
}

const styles = StyleSheet.create({
  greeting: { paddingHorizontal: 20, paddingTop: 14 },
});
