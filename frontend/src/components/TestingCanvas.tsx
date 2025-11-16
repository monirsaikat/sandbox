import { useEffect, useState } from "react";
import type { DragEvent } from "react";
import { useSandbox } from "../context/SandboxContext";
import { DeviceCard } from "./DeviceCard";
import type { DeviceSettings } from "../types";
import { FanIcon } from "./FanIcon";

type DragPayload = {
  kind?: "device" | "preset";
  type?: string;
  id?: string;
};

const parseDragPayload = (
  event: DragEvent<HTMLDivElement>
): DragPayload | null => {
  try {
    const raw = event.dataTransfer.getData("application/json");
    return JSON.parse(raw);
  } catch (error) {
    console.warn("Invalid drag payload", error);
    return null;
  }
};

export const TestingCanvas = () => {
  const {
    devices,
    addDevice,
    loadPreset,
    updateDeviceSettings,
    removeDevice,
    isLoading,
    resetDevices,
    savePreset,
  } = useSandbox();

  const [isDragOver, setIsDragOver] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);

    const payload = parseDragPayload(event);
    if (!payload || !payload.kind) return;

    if (payload.kind === "device" && payload.type) {
      addDevice(payload.type as "light" | "fan");
      return;
    }

    if (payload.kind === "preset" && payload.id) {
      loadPreset(payload.id);
    }
  };

  const renderVisual = (settings: DeviceSettings) => {
    if (settings.type === "light") {
      const glowColor =
        settings.color === "warm"
          ? "#f3c37b"
          : settings.color === "neutral"
          ? "#e9e7e1"
          : settings.color === "cool"
          ? "#a6d4ff"
          : settings.color === "pink"
          ? "#f2b3c5"
          : "#baf1d8";

      const intensity = settings.power ? settings.brightness / 100 : 0.15;
      const bulbOpacity = settings.power ? 0.95 : 0.35;

      return (
        <div className="visual light-hero">
          <div
            className="light-glow"
            style={{
              background: glowColor,
              boxShadow: `0 0 ${160 * intensity}px ${
                55 * intensity
              }px ${glowColor}`,
              opacity: bulbOpacity,
            }}
          >
            <div className="light-stem" />
          </div>
        </div>
      );
    }

    const normalizedSpeed =
      settings.type === "fan" && settings.power ? settings.speed : 0;
    const spinDuration = `${Math.max(0.6, 2.4 - normalizedSpeed / 40)}s`;

    return (
      <div className="visual fan-hero">
        <div
          className="fan hero-fan"
          style={{
            animationDuration: spinDuration,
            animationPlayState: normalizedSpeed > 0 ? "running" : "paused",
            opacity: settings.power ? 1 : 0.5,
          }}
        >
          <FanIcon />
        </div>
      </div>
    );
  };

  const handleSavePreset = () => {
    if (!devices.length) {
      setSaveMessage("Add a device before saving.");
      return;
    }
    setIsModalOpen(true);
    setPresetName("");
    setSaveMessage(null);
  };

  const handleConfirmPreset = () => {
    if (!presetName.trim()) {
      setSaveMessage("Please name this preset.");
      return;
    }
    savePreset(presetName);
    setIsModalOpen(false);
    setSaveMessage("Preset saved");
  };

  useEffect(() => {
    if (!saveMessage) return;

    const timer = setTimeout(() => {
      setSaveMessage(null);
    },3000);

    return () => clearTimeout(timer);
  }, [saveMessage]);

  return (
    <section
      className={`canvas ${isDragOver ? "canvas--over" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
    >
      <header className="canvas__header">
        <div>
          <p className="muted small">Testing Canvas</p>
          <h2>Drop a device to start testing</h2>
        </div>
        <div className="canvas-actions">
          <button
            className="ghost"
            type="button"
            onClick={() => resetDevices()}
          >
            Clear
          </button>
          <button className="primary" type="button" onClick={handleSavePreset}>
            Save Preset
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="empty-state">
          <div className="empty-icon">⏳</div>
          <p className="muted">Loading devices from the backend...</p>
        </div>
      ) : devices.length === 0 ? (
        <div className="empty-state">
          <p className="muted">
            Drag a Light or Fan from the sidebar, then configure it here.
            Presets can be dropped to restore saved configurations.
          </p>
        </div>
      ) : (
        <div className="stack">
          {devices.map((device) => (
            <div className="device-stack" key={device.id}>
              {renderVisual(device.settings)}
              <DeviceCard
                device={device}
                onUpdate={(settings: DeviceSettings) =>
                  updateDeviceSettings(device.id, () => settings)
                }
                onRemove={() => removeDevice(device.id)}
                showHeader={false}
                showVisual={false}
                className="control-overlay"
              />
            </div>
          ))}
        </div>
      )}

      {saveMessage && <div className="save-toast">{saveMessage}</div>}

      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3>Name this preset</h3>
            <input
              type="text"
              placeholder="Cozy evening"
              value={presetName}
              onChange={(event) => setPresetName(event.target.value)}
              autoFocus
              className="w-full"
            />
            <div className="modal-actions">
              <button className="ghost" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button className="primary" onClick={handleConfirmPreset}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
