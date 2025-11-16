import type { DeviceInstance, Preset } from './types';

const API_BASE = (import.meta.env.VITE_API_BASE ?? 'http://localhost:8000/api').replace(
  /\/$/,
  ''
);

type DevicesPayload = { devices: DeviceInstance[] };
type PresetPayload = { preset: Preset };
type PresetsPayload = { presets: Preset[] };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export const Api = {
  async getDevices(): Promise<DeviceInstance[]> {
    const data = await request<DevicesPayload>('/devices');
    return data.devices;
  },
  async saveDevices(devices: DeviceInstance[]): Promise<void> {
    await request('/devices', {
      method: 'POST',
      body: JSON.stringify({ devices }),
    });
  },
  async getPresets(): Promise<Preset[]> {
    const data = await request<PresetsPayload>('/presets');
    return data.presets;
  },
  async savePreset(name: string, devices: DeviceInstance[]): Promise<Preset> {
    const data = await request<PresetPayload>('/presets', {
      method: 'POST',
      body: JSON.stringify({ name, devices }),
    });
    return data.preset;
  },
  async getPresetById(id: string): Promise<Preset> {
    const data = await request<PresetPayload>(`/presets/${id}`);
    return data.preset;
  },
};
