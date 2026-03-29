declare module 'react-simple-maps' {
  import type { ComponentType, SVGProps } from 'react';

  interface ComposableMapProps extends SVGProps<SVGSVGElement> {
    projection?: string;
    projectionConfig?: {
      rotate?: [number, number, number];
      center?: [number, number];
      scale?: number;
    };
    width?: number;
    height?: number;
  }

  interface GeographiesChildrenArgs {
    geographies: GeographyType[];
  }

  interface GeographiesProps {
    geography: string | object;
    children: (args: GeographiesChildrenArgs) => React.ReactNode;
  }

  interface GeographyType {
    rsmKey: string;
    properties: {
      name: string;
      [key: string]: unknown;
    };
  }

  interface GeographyStyleMap {
    default?: React.CSSProperties;
    hover?: React.CSSProperties;
    pressed?: React.CSSProperties;
  }

  interface GeographyProps extends SVGProps<SVGPathElement> {
    geography: GeographyType;
    style?: GeographyStyleMap;
  }

  export const ComposableMap: ComponentType<ComposableMapProps>;
  export const Geographies: ComponentType<GeographiesProps>;
  export const Geography: ComponentType<GeographyProps>;
}
