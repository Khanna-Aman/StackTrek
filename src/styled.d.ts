import 'styled-components';
import { WorkbenchTheme } from '@/styles/theme';

declare module 'styled-components' {
  export interface DefaultTheme extends WorkbenchTheme {}
}
