// Dialogue — chat-style "talk to a part" surface
// Ported from becomingone/project/bo-screens-b.jsx::PartsScreen.
//
// The design source is an in-session conversation overlay. We surface it
// here as a modal pushed from the Parts library — same visual contract,
// different entry point. Real chat threading + voice/text input wires
// behind the audio + LLM layer in a later PR.

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BO } from '../theme/tokens';
import { Chip, Eyebrow, NavBtn, Sans, Screen, Serif } from '../theme/primitives';
import { Icon } from '../theme/Icon';

type Speaker = 'guide' | 'you';

interface GuideMessage {
  id: string;
  speaker: 'guide';
  body: string;
  caption?: string;
}

interface YouMessage {
  id: string;
  speaker: 'you';
  body: string;
  caption?: string;
}

type Message = GuideMessage | YouMessage;

const SAMPLE_THREAD: ReadonlyArray<Message> = [
  {
    id: 'g1',
    speaker: 'guide',
    body: '“What part of you is here right now?”',
    caption: 'Guide · spoken prompt',
  },
  {
    id: 'y1',
    speaker: 'you',
    body: "The one that's always pushing. It never lets me rest.",
    caption: 'You · named a part',
  },
  {
    id: 'g2',
    speaker: 'guide',
    body: '“Where do you feel them in your body?”',
  },
];

const BODY_LOCATIONS = ['chest', 'shoulders', 'stomach', 'jaw', 'elsewhere'] as const;

interface DialogueProps {
  title?: string;
  elapsedLabel?: string;
  thread?: ReadonlyArray<Message>;
  onClose?: () => void;
  onSendChip?: (location: string) => void;
  onMicPress?: () => void;
  onPause?: () => void;
}

export function Dialogue({
  title = 'Meeting a Protector',
  elapsedLabel = '6:24',
  thread = SAMPLE_THREAD,
  onClose,
  onSendChip,
  onMicPress,
  onPause,
}: DialogueProps) {
  const insets = useSafeAreaInsets();

  return (
    <Screen>
      <View style={[styles.root, { paddingTop: insets.top }]}>
        {/* Top nav — close left, title center, elapsed right */}
        <View style={styles.nav}>
          <NavBtn name="chevron.down" onPress={onClose} accessibilityLabel="Close dialogue" />
          <Serif size={16} italic={false} weight="600" style={styles.navTitle}>
            {title}
          </Serif>
          <Text style={styles.elapsed}>{elapsedLabel}</Text>
        </View>

        <View style={styles.eyebrowWrap}>
          <Eyebrow>Guided · staying with it</Eyebrow>
        </View>

        {/* Conversation */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.conversation}
          showsVerticalScrollIndicator={false}
        >
          {thread.map((message) =>
            message.speaker === 'guide' ? (
              <GuideBubble key={message.id} message={message} />
            ) : (
              <YouBubble key={message.id} message={message} />
            ),
          )}

          {/* Quick reply chips for "where do you feel them" prompt */}
          <View style={styles.chipsAlignEnd}>
            {BODY_LOCATIONS.map((location) => (
              <Chip key={location} onPress={() => onSendChip?.(location)}>
                {location}
              </Chip>
            ))}
          </View>

          {/* Listening indicator */}
          <View
            accessibilityLabel="Holding space, listening"
            style={styles.listening}
          >
            <View style={styles.listenDots}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={styles.listenDot} />
              ))}
            </View>
            <Text style={styles.listenLabel}>holding space — listening</Text>
          </View>
        </ScrollView>

        {/* Voice input footer */}
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.inputBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Speak"
              onPress={onMicPress}
              hitSlop={6}
              style={({ pressed }) => [styles.micBtn, { opacity: pressed ? 0.85 : 1 }]}
            >
              <Icon name="mic" size={19} color="#fff" strokeWidth={1.8} />
            </Pressable>
            <Text style={styles.inputPlaceholder}>Speak, type, or stay silent</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pause session"
              onPress={onPause}
              hitSlop={8}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Icon name="pause" size={18} color={BO.textTer} strokeWidth={1.8} />
            </Pressable>
          </View>
        </View>
      </View>
    </Screen>
  );
}

// ── bubbles ────────────────────────────────────────────────────────────

function GuideBubble({ message }: { message: GuideMessage }) {
  return (
    <View style={styles.guideRow}>
      <View style={styles.guideBubble}>
        <Serif size={16} italic color={BO.textSec} style={{ lineHeight: 16 * 1.4 }}>
          {message.body}
        </Serif>
      </View>
      {message.caption ? <Text style={styles.guideCaption}>{message.caption.toUpperCase()}</Text> : null}
    </View>
  );
}

function YouBubble({ message }: { message: YouMessage }) {
  return (
    <View style={styles.youRow}>
      <View style={styles.youBubble}>
        <Sans size={14.5} color="#fff" style={{ lineHeight: 14.5 * 1.4 }}>
          {message.body}
        </Sans>
      </View>
      {message.caption ? <Text style={styles.youCaption}>{message.caption.toUpperCase()}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    minHeight: 48,
    gap: 10,
  },
  navTitle: {
    flex: 1,
    textAlign: 'center',
  },
  elapsed: {
    width: 38,
    textAlign: 'right',
    fontFamily: BO.sans,
    fontSize: 12.5,
    fontWeight: '600',
    color: BO.textTer,
    fontVariant: ['tabular-nums'],
  },
  eyebrowWrap: {
    paddingHorizontal: 22,
    paddingTop: 6,
  },
  conversation: {
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 14,
    paddingBottom: 24,
  },
  guideRow: {
    alignSelf: 'flex-start',
    maxWidth: '82%',
  },
  guideBubble: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
    shadowColor: 'rgba(41,31,25,0.06)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 2,
  },
  guideCaption: {
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.63,
    color: BO.textTer,
    marginTop: 6,
    marginLeft: 4,
  },
  youRow: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
  },
  youBubble: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: BO.primary,
  },
  youCaption: {
    fontFamily: BO.sans,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.63,
    color: BO.textTer,
    marginTop: 6,
    marginRight: 4,
    textAlign: 'right',
  },
  chipsAlignEnd: {
    alignSelf: 'flex-end',
    maxWidth: '92%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 7,
  },
  listening: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  listenDots: {
    flexDirection: 'row',
    gap: 4,
  },
  listenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BO.locked,
  },
  listenLabel: {
    fontFamily: BO.sans,
    fontSize: 12,
    fontStyle: 'italic',
    color: BO.textTer,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 9,
    borderRadius: 18,
    backgroundColor: BO.surface,
    borderWidth: 0.5,
    borderColor: BO.line,
    shadowColor: 'rgba(41,31,25,0.08)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 3,
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BO.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputPlaceholder: {
    flex: 1,
    fontFamily: BO.sans,
    fontSize: 14,
    color: BO.textTer,
  },
});
