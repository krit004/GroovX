// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'magnifyingglass': 'search',
  'slider.vertical.3': 'tune',
  'books.vertical.fill': 'library-books',
  'person': 'person',
  'envelope': 'mail',
  'phone': 'phone',
  'lock': 'lock',
  'apple.logo': 'apple', // Requires FontAwesome usually, but let's see if Material has widely supported apple? No. Material doesn't have apple. I might need to just use text or a different library for social icons. For now I'll map it to 'code' as placeholder or just handle social icons separately in the component. Actually, let's map generic auth icons first.
  'google.logo': 'public', // Placeholder
  'suit.heart.fill': 'favorite',
  'heart': 'favorite-border',
  'heart.fill': 'favorite',
  'pause.fill': 'pause',
  'play.fill': 'play-arrow',
  'map': 'map',
  'arrow.right': 'arrow-forward',
  'ellipsis': 'more-horiz',
  'figure.run': 'directions-run',
  'flame.fill': 'local-fire-department',
  'speed': 'speed',
  'bolt': 'bolt',
  'shuffle': 'shuffle',
  'arrow.down.circle': 'arrow-circle-down',
  'chevron.left': 'chevron-left',
  'chevron.down': 'keyboard-arrow-down',
};

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name] as ComponentProps<typeof MaterialIcons>['name']} style={style} />;
}
