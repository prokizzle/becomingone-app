// SF-Symbol-style icon set, ported from bo-kit.jsx.
// 1.6–1.8px rounded strokes. react-native-svg under the hood so it scales cleanly.

import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { BO } from './tokens';

export type IconName =
  | 'gear' | 'person' | 'search' | 'heart' | 'heart.fill'
  | 'play' | 'play.circle' | 'pause' | 'back15' | 'fwd15'
  | 'lock' | 'check' | 'chevron.right' | 'chevron.left' | 'chevron.down'
  | 'plus' | 'flame' | 'wave' | 'mic' | 'book'
  | 'home' | 'parts' | 'link' | 'sun' | 'moon'
  | 'leaf' | 'sparkle' | 'clock' | 'ellipsis' | 'xmark'
  | 'arrow.right' | 'refresh' | 'waveform';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}

export function Icon({ name, size = 22, color = BO.text, strokeWidth = 1.7, style }: IconProps) {
  const stroke = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const fill = { fill: color };

  const svg = (children: React.ReactNode, vb = '0 0 24 24') => (
    <Svg width={size} height={size} viewBox={vb} style={style as any}>
      {children}
    </Svg>
  );

  switch (name) {
    case 'gear':
      return svg(
        <>
          <Circle cx={12} cy={12} r={3.4} {...stroke} />
          <Path {...stroke} d="M12 2.2v2.4M12 19.4v2.4M2.2 12h2.4M19.4 12h2.4M5.1 5.1l1.7 1.7M17.2 17.2l1.7 1.7M18.9 5.1l-1.7 1.7M6.8 17.2l-1.7 1.7" />
        </>
      );
    case 'person':
      return svg(
        <>
          <Circle cx={12} cy={8} r={3.6} {...stroke} />
          <Path {...stroke} d="M4.5 20c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" />
        </>
      );
    case 'search':
      return svg(
        <>
          <Circle cx={11} cy={11} r={6.5} {...stroke} />
          <Path {...stroke} d="M16 16l4.5 4.5" />
        </>
      );
    case 'heart':
      return svg(<Path {...stroke} d="M12 20S3.8 14.6 3.8 8.9C3.8 6.1 5.9 4 8.5 4c1.8 0 3 .9 3.5 2 .5-1.1 1.7-2 3.5-2 2.6 0 4.7 2.1 4.7 4.9C20.2 14.6 12 20 12 20Z" />);
    case 'heart.fill':
      return svg(<Path {...fill} d="M12 20S3.8 14.6 3.8 8.9C3.8 6.1 5.9 4 8.5 4c1.8 0 3 .9 3.5 2 .5-1.1 1.7-2 3.5-2 2.6 0 4.7 2.1 4.7 4.9C20.2 14.6 12 20 12 20Z" />);
    case 'play':
      return svg(<Path {...fill} d="M7 4.5l13 7.5-13 7.5z" />);
    case 'play.circle':
      return svg(
        <>
          <Circle cx={12} cy={12} r={9.2} {...stroke} />
          <Path {...fill} d="M9.5 8.2l6.5 3.8-6.5 3.8z" />
        </>
      );
    case 'pause':
      return svg(
        <>
          <Rect x={6.5} y={5} width={3.6} height={14} rx={1.2} {...fill} />
          <Rect x={13.9} y={5} width={3.6} height={14} rx={1.2} {...fill} />
        </>
      );
    case 'back15':
      return svg(
        <>
          <Path {...stroke} d="M11 5.5A6.8 6.8 0 1 0 17.8 12" />
          <Path {...stroke} d="M11 2.6 8.4 5.5 11 8.2" />
          <SvgText x="12" y="15.2" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={color} fontFamily={BO.sans}>
            15
          </SvgText>
        </>
      );
    case 'fwd15':
      return svg(
        <>
          <Path {...stroke} d="M13 5.5A6.8 6.8 0 1 1 6.2 12" />
          <Path {...stroke} d="M13 2.6 15.6 5.5 13 8.2" />
          <SvgText x="12" y="15.2" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={color} fontFamily={BO.sans}>
            15
          </SvgText>
        </>
      );
    case 'lock':
      return svg(
        <>
          <Rect x={5} y={10.5} width={14} height={9.5} rx={2.2} {...stroke} />
          <Path {...stroke} d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" />
        </>
      );
    case 'check':
      return svg(<Path {...stroke} d="M5 12.5l4.5 4.5L19 7" />);
    case 'chevron.right':
      return svg(<Path {...stroke} d="M9 5l7 7-7 7" />);
    case 'chevron.left':
      return svg(<Path {...stroke} d="M15 5l-7 7 7 7" />);
    case 'chevron.down':
      return svg(<Path {...stroke} d="M5 9l7 7 7-7" />);
    case 'plus':
      return svg(<Path {...stroke} d="M12 5v14M5 12h14" />);
    case 'flame':
      return svg(<Path {...stroke} d="M12 3c.4 3-2.5 4.2-2.5 7 0 1.2.7 2 1.6 2.4-.3-1.6.9-2.4.9-2.4.2 2 2.5 2.4 2.5 4.8 0 1.6-1.1 3.2-2.9 3.2C8.6 20 6.5 17.9 6.5 14.6 6.5 9.4 12 8.2 12 3Z" />);
    case 'wave':
      return svg(<Path {...stroke} d="M2 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0" />);
    case 'mic':
      return svg(
        <>
          <Rect x={8.8} y={3} width={6.4} height={11} rx={3.2} {...stroke} />
          <Path {...stroke} d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
        </>
      );
    case 'book':
      return svg(
        <>
          <Path {...stroke} d="M12 6.5C10.5 5 7.5 4.5 4.5 5v13c3-.5 6 0 7.5 1.5 1.5-1.5 4.5-2 7.5-1.5V5c-3-.5-6 0-7.5 1.5Z" />
          <Path {...stroke} d="M12 6.5v13" />
        </>
      );
    case 'home':
      return svg(<Path {...stroke} d="M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5" />);
    case 'parts':
      return svg(
        <>
          <Circle cx={7} cy={7.5} r={3} {...stroke} />
          <Circle cx={17} cy={7.5} r={3} {...stroke} />
          <Circle cx={12} cy={16.5} r={3} {...stroke} />
        </>
      );
    case 'link':
      return svg(
        <>
          <Path {...stroke} d="M9 15l6-6" />
          <Path {...stroke} d="M10.5 6.5l1.2-1.2a3.5 3.5 0 0 1 5 5l-2.3 2.3" />
          <Path {...stroke} d="M13.5 17.5l-1.2 1.2a3.5 3.5 0 0 1-5-5l2.3-2.3" />
        </>
      );
    case 'sun':
      return svg(
        <>
          <Circle cx={12} cy={12} r={4} {...stroke} />
          <Path {...stroke} d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
        </>
      );
    case 'moon':
      return svg(<Path {...stroke} d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" />);
    case 'leaf':
      return svg(
        <>
          <Path {...stroke} d="M5 19C4 12 9 5 19 5c1 9-4 15-11 14" />
          <Path {...stroke} d="M9 15c2-3 5-5 8-6" />
        </>
      );
    case 'sparkle':
      return svg(<Path {...stroke} d="M12 3l1.8 5.7L19.5 10l-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.3z" />);
    case 'clock':
      return svg(
        <>
          <Circle cx={12} cy={12} r={8.5} {...stroke} />
          <Path {...stroke} d="M12 7v5.2l3.4 2" />
        </>
      );
    case 'ellipsis':
      return svg(
        <>
          <Circle cx={5} cy={12} r={1.6} {...fill} />
          <Circle cx={12} cy={12} r={1.6} {...fill} />
          <Circle cx={19} cy={12} r={1.6} {...fill} />
        </>
      );
    case 'xmark':
      return svg(<Path {...stroke} d="M6 6l12 12M18 6L6 18" />);
    case 'arrow.right':
      return svg(<Path {...stroke} d="M4 12h15M13 6l6 6-6 6" />);
    case 'refresh':
      return svg(
        <>
          <Path {...stroke} d="M4 12a8 8 0 0 1 13.7-5.6L20 8" />
          <Path {...stroke} d="M20 4v4h-4" />
          <Path {...stroke} d="M20 12a8 8 0 0 1-13.7 5.6L4 16" />
          <Path {...stroke} d="M4 20v-4h4" />
        </>
      );
    case 'waveform':
      return svg(<Path {...stroke} d="M3 12h2l2-5 3 11 3-14 3 11 2-3h3" />);
    default:
      return null;
  }
}
