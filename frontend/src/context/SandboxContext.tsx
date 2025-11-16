import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type {
  DeviceInstance,
  DeviceSettings,
  DeviceType,
  FanSettings,
  LightSettings,
  PaletteDevice,
  Preset,
} from '../types';
import { Api } from '../api';

type SandboxContextValue = {
  availableDevices: PaletteDevice[];
  devices: DeviceInstance[];
  presets: Preset[];
  addDevice: (type: DeviceType) => void;
  updateDeviceSettings: (
    id: string,
    updater: (settings: DeviceSettings) => DeviceSettings
  ) => void;
  removeDevice: (id: string) => void;
  savePreset: (name: string) => Preset | null;
  loadPreset: (id: string) => void;
  resetDevices: () => void;
  isLoading: boolean;
};

const SandboxContext = createContext<SandboxContextValue | undefined>(undefined);

const palette: PaletteDevice[] = [
  {
    type: 'light',
    name: 'Smart Light'
  },
  {
    type: 'fan',
    name: 'Ceiling Fan'
  },
];

const createLightSettings = (): LightSettings => ({
  type: 'light',
  power: true,
  brightness: 70,
  color: 'warm',
});

const createFanSettings = (): FanSettings => ({
  type: 'fan',
  power: false,
  speed: 45,
});

const generateId = () =>
  crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;

const cloneDevices = (devices: DeviceInstance[]) =>
  devices.map<DeviceInstance>((device) => ({
    ...device,
    settings: { ...device.settings } as DeviceSettings,
  }));

const buildNewDevice = (
  type: DeviceType,
  existing: DeviceInstance[]
): DeviceInstance => {
  const count = existing.filter((device) => device.type === type).length + 1;
  const baseName = type === 'light' ? 'Light' : 'Fan';

  const settings =
    type === 'light' ? createLightSettings() : createFanSettings();

  return {
    id: generateId(),
    type,
    name: `${baseName} ${count}`,
    settings,
  };
};

export function SandboxProvider({ children }: { children: ReactNode }) {
  const [devices, setDevices] = useState<DeviceInstance[]>([]);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hydrated = useRef(false);

  useEffect(() => {
    const hydrate = async () => {
      try {
        const [fetchedDevices, fetchedPresets] = await Promise.all([
          Api.getDevices(),
          Api.getPresets(),
        ]);
        setDevices(fetchedDevices);
        setPresets(fetchedPresets);
      } catch (error) {
        console.warn('Something is wrong', error);
      } finally {
        hydrated.current = true;
        setIsLoading(false);
      }
    };

    hydrate();
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    Api.saveDevices(devices).catch((error) =>
      console.warn('Failed to persist devices', error)
    );
  }, [devices]);

  const addDevice = (type: DeviceType) => {
    setDevices((prev) => [...prev, buildNewDevice(type, prev)]);
  };

  const updateDeviceSettings = (
    id: string,
    updater: (settings: DeviceSettings) => DeviceSettings
  ) => {
    setDevices((prev) =>
      prev.map((device) =>
        device.id === id
          ? {
              ...device,
              settings: updater(device.settings),
            }
          : device
      )
    );
  };

  const removeDevice = (id: string) => {
    setDevices((prev) => prev.filter((device) => device.id !== id));
  };

  const savePreset = (name: string): Preset | null => {
    const trimmed = name.trim();
    if (!trimmed || devices.length === 0) return null;

    const freshCopy = cloneDevices(devices);

    Api.savePreset(trimmed, freshCopy)
      .then((created) => {
        setPresets((prev) => [created, ...prev]);
      })
      .catch((error) => console.warn('Failed to save preset', error));

    return {
      id: generateId(),
      name: trimmed,
      devices: freshCopy,
    };
  };

  const loadPreset = (id: string) => {
    Api.getPresetById(id)
      .then((payload) => {
        setDevices(cloneDevices(payload.devices));
      })
      .catch((error) => console.warn('Failed to load preset', error));
  };

  const resetDevices = () => setDevices([]);

  const value = useMemo<SandboxContextValue>(
    () => ({
      availableDevices: palette,
      devices,
      presets,
      addDevice,
      updateDeviceSettings,
      removeDevice,
      savePreset,
      loadPreset,
      resetDevices,
      isLoading,
    }),
    [devices, presets, isLoading]
  );

  return (
    <SandboxContext.Provider value={value}>
      {children}
    </SandboxContext.Provider>
  );
}

export const useSandbox = () => {
  const ctx = useContext(SandboxContext);
  if (!ctx) {
    throw new Error('useSandbox must be used within <SandboxProvider />');
  }
  return ctx;
};
