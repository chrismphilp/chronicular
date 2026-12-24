export enum Theme {
  Light = "light",
  Dark = "dark",
}

export const alternateTheme: Record<Theme, Theme> = {
  [Theme.Light]: Theme.Dark,
  [Theme.Dark]: Theme.Light,
};
