import 'react';

// Allows CSS custom properties in inline styles, e.g. style={{ '--category-color': color }}.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
