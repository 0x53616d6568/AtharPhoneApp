/**
 * Expo inlines `process.env.EXPO_PUBLIC_*` at build time. This declaration
 * keeps TypeScript happy without pulling in the whole Node type package.
 */

declare const process: {
  env: Record<string, string | undefined>;
};

declare module '*.ttf' {
  const asset: number;
  export default asset;
}

declare module '*.jpg' {
  const asset: number;
  export default asset;
}

declare module '*.png' {
  const asset: number;
  export default asset;
}
