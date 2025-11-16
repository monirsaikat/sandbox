export type DeviceType = 'light' | 'fan';

export type LightColor = 'warm' | 'neutral' | 'cool' | 'pink' | 'mint';

export type LightSettings = {
  type: 'light';
  power: boolean;
  brightness: number;
  color: LightColor;
};

export type FanSettings = {
  type: 'fan';
  power: boolean;
  speed: number;
};

export type DeviceSettings = LightSettings | FanSettings;

export type DeviceInstance = {
  id: string;
  type: DeviceType;
  name: string;
  settings: DeviceSettings;
};

export type Preset = {
  id: string;
  name: string;
  devices: DeviceInstance[];
};

export type PaletteDevice = {
  type: DeviceType;
  name: string;
};
