import { useSandbox } from '../context/SandboxContext';
import type { PaletteDevice, Preset } from '../types';

type DraggableItem = {
  kind: 'device' | 'preset';
  type?: PaletteDevice['type'];
  id?: string;
};

const encodeDragPayload = (payload: DraggableItem) =>
  JSON.stringify(payload);

export const Palette = () => {
  const { availableDevices, presets, loadPreset } = useSandbox();

  const handlePresetDropRequest = (preset: Preset) => {
    loadPreset(preset.id);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="section-header">
          <h2>Devices</h2>
          <p className="muted">Drag onto the Testing Canvas</p>
        </div>
        <div className="device-list">
          {availableDevices.map((device) => (
            <button
              key={device.type}
              className="draggable-card"
              draggable
              aria-label={`Add ${device.name}`}
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  'application/json',
                  encodeDragPayload({ kind: 'device', type: device.type })
                );
                event.dataTransfer.effectAllowed = 'copy';
              }}
            >
              <div className="card-title">
                <div className="device-avatar">
                  {device.type === 'light' ? '💡' : '🌀'}
                </div>
                <div>
                  <strong>{device.name}</strong>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="section-header">
          <h2>Saved Presets</h2>
          <p className="muted">Drag to restore</p>
        </div>

        <div className="preset-list">
          {presets.length === 0 && (
            <div className="draggable-card preset-card muted small">
              Nothing added yet
            </div>
          )}
          {presets.map((preset) => (
            <button
              key={preset.id}
              className="draggable-card preset-card"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  'application/json',
                  encodeDragPayload({ kind: 'preset', id: preset.id })
                );
                event.dataTransfer.effectAllowed = 'copyMove';
              }}
              onDoubleClick={() => handlePresetDropRequest(preset)}
            >
              <div className="card-title">
                <div className="device-avatar preset">⭐</div>
                <div>
                  <strong>{preset.name}</strong>
                  <p className="muted small">
                    {preset.devices.length} device
                    {preset.devices.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
