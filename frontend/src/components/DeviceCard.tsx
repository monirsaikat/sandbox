import type {
  DeviceInstance,
  FanSettings,
  LightColor,
  LightSettings,
} from '../types';

type DeviceCardProps = {
  device: DeviceInstance;
  onUpdate: (settings: LightSettings | FanSettings) => void;
  onRemove: () => void;
  showHeader?: boolean;
  showVisual?: boolean;
  className?: string;
};

const colorTokens: Record<LightColor, string> = {
  warm: '#f5b041',
  neutral: '#f3f0e8',
  cool: '#6ec1ff',
  pink: '#f18ad0',
  mint: '#72e1b8',
};

const LightControls = ({
  settings,
  onUpdate,
  controlId,
  showVisual = true,
}: {
  settings: LightSettings;
  onUpdate: (next: LightSettings) => void;
  controlId: string;
  showVisual?: boolean;
}) => {
  const intensity = settings.power ? settings.brightness / 100 : 0.12;
  const swatchColor = colorTokens[settings.color];

  return (
    <>
      {showVisual && (
        <div className="device-visual light-visual">
          <div
            className="lightbulb"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${swatchColor}, #fff5)`,
              boxShadow: `0 0 ${10 + settings.brightness / 6}px ${
                settings.power ? swatchColor : '#0f172a'
              }`,
              opacity: settings.power ? 0.92 : 0.25,
              filter: `brightness(${0.6 + intensity}) saturate(${0.8 + intensity})`,
            }}
          />
          <div className="light-metrics">
            <span>{settings.color} tone</span>
            <span>{settings.brightness}% brightness</span>
          </div>
        </div>
      )}

      <div className="control-row">
        <label>Power</label>
        <button
          type="button"
          className={`chip ${settings.power ? 'active' : ''}`}
          onClick={() => onUpdate({ ...settings, power: !settings.power })}
        >
          {settings.power ? 'On' : 'Off'}
        </button>
      </div>

      <div className="control-row">
        <label>Color temperature</label>
        <div className="swatch-row">
          {(Object.keys(colorTokens) as LightColor[]).map((color) => (
            <button
              key={color}
              type="button"
              className={`swatch ${settings.color === color ? 'selected' : ''}`}
              style={{ backgroundColor: colorTokens[color] }}
              onClick={() => onUpdate({ ...settings, color })}
              aria-label={`Set ${color} color`}
            />
          ))}
        </div>
      </div>

      <div className="control-row">
        <label htmlFor={`brightness-${controlId}`}>Brightness</label>
        <div className="slider-row">
          <input
            id={`brightness-${controlId}`}
            type="range"
            min={0}
            max={100}
            value={settings.brightness}
            onChange={(event) =>
              onUpdate({ ...settings, brightness: Number(event.target.value) })
            }
          />
          <span className="muted small">{settings.brightness}%</span>
        </div>
      </div>
    </>
  );
};

const FanControls = ({
  settings,
  onUpdate,
  controlId,
  showVisual = true,
}: {
  settings: FanSettings;
  onUpdate: (next: FanSettings) => void;
  controlId: string;
  showVisual?: boolean;
}) => {
  const normalizedSpeed = settings.power ? settings.speed : 0;
  const spinDuration = `${Math.max(0.4, 2.2 - normalizedSpeed / 60)}s`;

  return (
    <>
      {showVisual && (
        <div className="device-visual fan-visual">
          <div
            className="fan"
            style={{
              animationDuration: spinDuration,
              animationPlayState: normalizedSpeed > 0 ? 'running' : 'paused',
              opacity: settings.power ? 1 : 0.4,
            }}
          >
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="light-metrics">
            <span>{settings.power ? 'Running' : 'Powered off'}</span>
            <span>{settings.speed}% speed</span>
          </div>
        </div>
      )}

      <div className="control-row">
        <label>Power</label>
        <button
          type="button"
          className={`chip ${settings.power ? 'active' : ''}`}
          onClick={() => onUpdate({ ...settings, power: !settings.power })}
        >
          {settings.power ? 'On' : 'Off'}
        </button>
      </div>

      <div className="control-row">
        <label htmlFor={`speed-${controlId}`}>Speed</label>
        <div className="slider-row">
          <input
            id={`speed-${controlId}`}
            type="range"
            min={0}
            max={100}
            value={settings.speed}
            onChange={(event) =>
              onUpdate({ ...settings, speed: Number(event.target.value) })
            }
          />
          <span className="muted small">{settings.speed}%</span>
        </div>
      </div>
    </>
  );
};

export const DeviceCard = ({
  device,
  onUpdate,
  onRemove,
  showHeader = true,
  showVisual = true,
  className = '',
}: DeviceCardProps) => {
  const { settings } = device;

  return (
    <article className={`device-card ${className}`}>
      {showHeader && (
        <header className="device-card__header">
          <div>
            <p className="muted small">Controller</p>
            <h3>{device.name}</h3>
          </div>
          <button className="ghost" type="button" onClick={onRemove}>
            ✕
          </button>
        </header>
      )}

      {settings.type === 'light' ? (
        <LightControls
          settings={settings}
          controlId={device.id}
          showVisual={showVisual}
          onUpdate={(next) => onUpdate({ ...next })}
        />
      ) : (
        <FanControls
          settings={settings}
          controlId={device.id}
          showVisual={showVisual}
          onUpdate={(next) => onUpdate({ ...next })}
        />
      )}
    </article>
  );
};
