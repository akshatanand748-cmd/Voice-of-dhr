import {StationStop} from '../types/railway';

interface ElevationProfileProps {
  stations: StationStop[];
  activeStationId: string;
  visitedStationIds?: string[];
  onSelectStation: (stationId: string) => void;
}

export function ElevationProfile({
  stations,
  activeStationId,
  visitedStationIds = [],
  onSelectStation,
}: ElevationProfileProps) {
  const width = 920;
  const height = 240;
  const padX = 56;
  const padTop = 36;
  const padBottom = 56;
  const maxKm = 88;
  const maxElev = 2400;

  const visitedCount = stations.filter((s) =>
    visitedStationIds.includes(s.id),
  ).length;

  const getX = (km: number) => padX + (km / maxKm) * (width - padX * 2);
  const getY = (elev: number) =>
    height - padBottom - (elev / maxElev) * (height - padTop - padBottom);

  const linePoints = stations
    .map(
      (s) =>
        `${getX(s.kmMarker).toFixed(1)},${getY(s.elevationMeters).toFixed(1)}`,
    )
    .join(' ');

  const areaPoints = `${getX(stations[0].kmMarker).toFixed(1)},${height - padBottom} ${linePoints} ${getX(stations[stations.length - 1].kmMarker).toFixed(1)},${height - padBottom}`;

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
            Narrow-Gauge Ascent Profile · {visitedCount}/{stations.length} Stops
            Explored
          </p>
          <h3 className="mt-1 font-serif text-xl font-medium text-[var(--text-primary)]">
            88 Kilometres from Plains to Cloudline
          </h3>
        </div>
        <p className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
          Select a station node to open its QR plaque &amp; audio story
        </p>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-52 w-full min-w-[640px]"
          role="img"
          aria-label="Darjeeling Himalayan Railway elevation profile from New Jalpaiguri (116 m) to Ghum (2,258 m) and Darjeeling (2,076 m)"
        >
          <defs>
            <linearGradient id="dhrSlopeFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--accent-primary)"
                stopOpacity="0.22"
              />
              <stop
                offset="100%"
                stopColor="var(--accent-primary)"
                stopOpacity="0.02"
              />
            </linearGradient>
          </defs>

          {[500, 1000, 1500, 2000].map((m) => {
            const y = getY(m);
            return (
              <g key={m}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
                <text
                  x={padX - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--text-muted)"
                  className="font-mono text-[10px]"
                >
                  {m}m
                </text>
              </g>
            );
          })}

          <line
            x1={padX}
            y1={height - padBottom}
            x2={width - padX}
            y2={height - padBottom}
            stroke="var(--border-hairline)"
            strokeWidth="1"
          />

          <polygon points={areaPoints} fill="url(#dhrSlopeFill)" />
          <polyline
            points={linePoints}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {stations.map((station, idx) => {
            const cx = getX(station.kmMarker);
            const cy = getY(station.elevationMeters);
            const isActive = station.id === activeStationId;
            const labelAbove = idx % 2 === 0 || station.id === 'ghum';

            return (
              <g
                key={station.id}
                onClick={() => onSelectStation(station.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${station.name}, ${station.elevationMeters} metres`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStation(station.id);
                  }
                }}
              >
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx}
                  y2={height - padBottom}
                  stroke={
                    isActive
                      ? 'var(--accent-secondary)'
                      : 'var(--border-hairline)'
                  }
                  strokeWidth={isActive ? '1.5' : '1'}
                  strokeDasharray={isActive ? undefined : '2 3'}
                />

                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? 7 : 5}
                  fill={
                    isActive ? 'var(--accent-secondary)' : 'var(--bg-surface)'
                  }
                  stroke={
                    isActive
                      ? 'var(--accent-secondary)'
                      : 'var(--accent-primary)'
                  }
                  strokeWidth="2"
                />

                <text
                  x={cx}
                  y={labelAbove ? cy - 14 : cy + 18}
                  textAnchor="middle"
                  fill={
                    isActive ? 'var(--accent-secondary)' : 'var(--text-primary)'
                  }
                  className="font-sans text-[11px] font-semibold"
                >
                  {station.name}
                </text>
                <text
                  x={cx}
                  y={height - padBottom + 18}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  className="font-mono text-[10px]"
                >
                  {station.elevationMeters}m
                </text>
                <text
                  x={cx}
                  y={height - padBottom + 32}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  opacity="0.8"
                  className="font-mono text-[9px]"
                >
                  {station.kmMarker} km
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Touch-friendly mobile station stop chips */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
        {stations.map((station) => {
          const isActive = station.id === activeStationId;
          return (
            <button
              key={station.id}
              type="button"
              onClick={() => onSelectStation(station.id)}
              className={`min-h-[44px] border px-3 py-2 text-left transition-colors ${
                isActive
                  ? 'border-[var(--accent-primary)] bg-[var(--bg-muted)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
              }`}
            >
              <div className="text-xs font-semibold">{station.name}</div>
              <div className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                {station.elevationMeters} m · {station.kmMarker} km
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
