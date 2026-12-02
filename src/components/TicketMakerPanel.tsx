import {useMemo, useState} from 'react';
import {
  Check,
  Download,
  Printer,
  RefreshCw,
  RotateCcw,
  Stamp,
  Ticket,
  TrainFront,
} from 'lucide-react';
import {
  CustomTicketConfig,
  StationStampRecord,
  StationStop,
  TicketCardStyle,
  TicketClass,
} from '../types/railway';
import {playStationBell} from '../utils/railwaySoundEngine';

interface TicketMakerPanelProps {
  stations: StationStop[];
  activeStationId: string;
  ticketConfig: CustomTicketConfig;
  stamps: Record<string, StationStampRecord>;
  onUpdateTicket: (next: CustomTicketConfig) => void;
  onStampStation: (
    stationId: string,
    method?: StationStampRecord['method'],
  ) => void;
  onResetStamps: () => void;
  onOpenStation?: (stationId: string) => void;
}

const TRAVEL_CLASSES: TicketClass[] = [
  'First Class Observation',
  'Heritage Steam Coach',
  'Ghum Festival Pass',
];

const CARD_STYLES: Array<{
  id: TicketCardStyle;
  label: string;
  paperBg: string;
  headerBg: string;
  inkColor: string;
  accentColor: string;
  borderColor: string;
}> = [
  {
    id: 'edmondson',
    label: 'Edmondson Buff',
    paperBg: '#F4ECD8',
    headerBg: '#1C1917',
    inkColor: '#292018',
    accentColor: '#9A3412',
    borderColor: '#A68D67',
  },
  {
    id: 'heritage-red',
    label: 'Imperial Crimson',
    paperBg: '#F9F0E6',
    headerBg: '#5C1414',
    inkColor: '#2B1412',
    accentColor: '#7F1D1D',
    borderColor: '#B5896B',
  },
  {
    id: 'slate-mist',
    label: 'Kanchenjunga Slate',
    paperBg: '#EEF3F8',
    headerBg: '#0F172A',
    inkColor: '#0F172A',
    accentColor: '#1E3A8A',
    borderColor: '#8CA0B8',
  },
];

const STAMP_COLORS = [
  '#1E3A8A',
  '#9A3412',
  '#14532D',
  '#0E7490',
  '#7F1D1D',
  '#1E3A8A',
  '#78350F',
  '#0F766E',
];

const STAMP_ROTATIONS = [-6, 4, -3, 5, -4, 5, -5, 3];

function getStationCode(stationId: string): string {
  switch (stationId) {
    case 'njp':
      return 'NJP';
    case 'sukna':
      return 'SN';
    case 'rangtong':
      return 'RTG';
    case 'tindharia':
      return 'TDH';
    case 'kurseong':
      return 'KGN';
    case 'ghum':
      return 'GHUM';
    case 'batasia':
      return 'BTS';
    case 'darjeeling':
      return 'DJ';
    default:
      return stationId.slice(0, 3).toUpperCase();
  }
}

export function TicketMakerPanel({
  stations,
  activeStationId,
  ticketConfig,
  stamps,
  onUpdateTicket,
  onStampStation,
  onResetStamps,
  onOpenStation,
}: TicketMakerPanelProps) {
  const [downloadedNotice, setDownloadedNotice] = useState(false);

  const activeStation = useMemo(
    () => stations.find((s) => s.id === activeStationId) ?? stations[0],
    [stations, activeStationId],
  );

  const originStation = useMemo(
    () =>
      stations.find((s) => s.id === ticketConfig.originStationId) ??
      stations[0],
    [stations, ticketConfig.originStationId],
  );

  const destStation = useMemo(
    () =>
      stations.find((s) => s.id === ticketConfig.destinationStationId) ??
      stations[stations.length - 1],
    [stations, ticketConfig.destinationStationId],
  );

  const stylePreset =
    CARD_STYLES.find((c) => c.id === ticketConfig.cardStyle) ?? CARD_STYLES[0];

  const stampedCount = useMemo(
    () => stations.filter((s) => Boolean(stamps[s.id])).length,
    [stations, stamps],
  );

  const routeDistanceKm = Math.abs(
    destStation.kmMarker - originStation.kmMarker,
  ).toFixed(1);

  const routeMaxElev = useMemo(() => {
    const oIdx = stations.findIndex((s) => s.id === originStation.id);
    const dIdx = stations.findIndex((s) => s.id === destStation.id);
    const startIdx = Math.min(oIdx, dIdx);
    const endIdx = Math.max(oIdx, dIdx);
    const spanStations =
      startIdx >= 0 && endIdx >= startIdx
        ? stations.slice(startIdx, endIdx + 1)
        : [originStation, destStation];
    const stampedElevs = stations
      .filter((s) => Boolean(stamps[s.id]))
      .map((s) => s.elevationMeters);
    return Math.max(
      ...spanStations.map((s) => s.elevationMeters),
      ...stampedElevs,
    );
  }, [stations, originStation, destStation, stamps]);

  const regenerateSerial = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    onUpdateTicket({
      ...ticketConfig,
      serialNumber: `DHR-2026-${num}`,
    });
  };

  const handleDownloadTicketPng = () => {
    const width = 1200;
    const height = 740;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Outer backing & Edmondson card background
    ctx.fillStyle = stylePreset.paperBg;
    ctx.fillRect(0, 0, width, height);

    // Subtle paper grain lines
    ctx.strokeStyle = 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    for (let y = 0; y < height; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Outer double border
    ctx.strokeStyle = stylePreset.borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, 30, width - 60, height - 60);

    // Top dark brass-stamped header strip
    ctx.fillStyle = stylePreset.headerBg;
    ctx.fillRect(30, 30, width - 60, 118);

    ctx.fillStyle = '#FCD34D';
    ctx.font = '600 18px monospace';
    ctx.fillText(
      'DARJEELING HIMALAYAN RAILWAY · UNESCO WORLD HERITAGE · EST. 1881',
      64,
      72,
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('COMMEMORATIVE JOURNEY TICKET', 64, 118);

    ctx.fillStyle = '#FCD34D';
    ctx.textAlign = 'right';
    ctx.font = '700 20px monospace';
    ctx.fillText(ticketConfig.serialNumber, width - 64, 72);
    ctx.fillStyle = '#E7E5E4';
    ctx.font = '500 16px monospace';
    ctx.fillText(
      `${ticketConfig.travelClass.toUpperCase()} · 2 FT GAUGE`,
      width - 64,
      115,
    );
    ctx.textAlign = 'left';

    // Route Banner
    ctx.fillStyle = stylePreset.inkColor;
    ctx.font = '600 15px monospace';
    ctx.fillText('PASSENGER NAME', 64, 196);
    ctx.fillText('JOURNEY DATE', 540, 196);
    ctx.fillText('ROUTE SPAN', 820, 196);

    ctx.font = '700 32px Georgia, serif';
    ctx.fillText(
      (ticketConfig.passengerName || 'Heritage Traveler').slice(0, 26),
      64,
      235,
    );
    ctx.font = '600 24px monospace';
    ctx.fillText(ticketConfig.journeyDate || '2026-12-01', 540, 235);
    ctx.fillStyle = stylePreset.accentColor;
    ctx.fillText(
      `${getStationCode(originStation.id)} → ${getStationCode(destStation.id)} (${routeDistanceKm} KM)`,
      820,
      235,
    );

    // Divider hairline
    ctx.strokeStyle = stylePreset.borderColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(64, 264);
    ctx.lineTo(width - 64, 264);
    ctx.stroke();

    // Origin -> Destination full prose + keepsake
    ctx.fillStyle = stylePreset.inkColor;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(
      `From ${originStation.name} (${originStation.elevationMeters} m)  to  ${destStation.name} (${destStation.elevationMeters} m)`,
      64,
      305,
    );

    if (ticketConfig.keepsakeNote.trim()) {
      ctx.fillStyle = '#57534E';
      ctx.font = 'italic 20px Georgia, serif';
      ctx.fillText(`“${ticketConfig.keepsakeNote.trim().slice(0, 68)}”`, 64, 342);
    }

    // Stamp Ledger Header
    ctx.fillStyle = stylePreset.inkColor;
    ctx.font = '700 16px monospace';
    ctx.fillText(
      `STATION CANCELLATION STAMPS COLLECTED (${stampedCount}/${stations.length})`,
      64,
      398,
    );

    // Draw Station Stamp Slots dynamically so all stops fit neatly
    const innerPad = 60;
    const usableW = width - innerPad * 2;
    const slotSpacing = usableW / Math.max(1, stations.length);
    const centerY = 518;

    stations.forEach((station, idx) => {
      const cx = innerPad + slotSpacing * idx + slotSpacing / 2;
      const isStamped = Boolean(stamps[station.id]);
      const color = STAMP_COLORS[idx % STAMP_COLORS.length];

      ctx.save();
      ctx.translate(cx, centerY);

      if (isStamped) {
        const angle = (STAMP_ROTATIONS[idx % STAMP_ROTATIONS.length] * Math.PI) / 180;
        ctx.rotate(angle);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;

        // Outer double ring stamp
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 58, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 49, 0, Math.PI * 2);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '700 11px monospace';
        ctx.fillText('DHR · INDIA', 0, -24);

        ctx.font = '700 20px monospace';
        ctx.fillText(getStationCode(station.id), 0, 4);

        ctx.font = '600 11px monospace';
        ctx.fillText(`${station.elevationMeters}M`, 0, 22);
        ctx.fillText(`KM ${station.kmMarker}`, 0, 36);
      } else {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = stylePreset.borderColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 54, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#78716C';
        ctx.textAlign = 'center';
        ctx.font = '600 13px monospace';
        ctx.fillText(getStationCode(station.id), 0, -4);
        ctx.font = '500 11px monospace';
        ctx.fillText('UNSTAMPED', 0, 14);
      }

      ctx.restore();

      // Station label under ring
      ctx.fillStyle = stylePreset.inkColor;
      ctx.textAlign = 'center';
      ctx.font = '600 13px sans-serif';
      ctx.fillText(station.name.split(' ')[0], cx, 606);
    });

    ctx.textAlign = 'left';

    // Perforated footer strip
    ctx.strokeStyle = stylePreset.borderColor;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(40, 646);
    ctx.lineTo(width - 40, 646);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#57534E';
    ctx.font = '500 14px monospace';
    ctx.fillText(
      `GHUM FESTIVAL 2026 · VOICES OF THE HIMALAYAN RAILWAY · SUMMIT ${routeMaxElev} M`,
      64,
      684,
    );

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${ticketConfig.serialNumber.toLowerCase()}-dhr-ticket.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setDownloadedNotice(true);
    window.setTimeout(() => setDownloadedNotice(false), 2400);
  };

  return (
    <div className="ornate-frame grid grid-cols-1 gap-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid-cols-12">
      {/* Left Column: Ticket Customization & Stamping Controls */}
      <div className="space-y-5 lg:col-span-5">
        <div className="space-y-2">
          <h3 className="font-serif text-2xl font-medium leading-tight text-[var(--text-primary)] sm:text-3xl">
            Customize Your Heritage Ticket
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Every station you visit, scan via QR, or listen through adds an
            authentic cancellation stamp to your Edmondson railway pass.
          </p>
        </div>

        <div className="space-y-3.5">
          <div>
            <label
              htmlFor="ticket-passenger"
              className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Passenger Name
            </label>
            <input
              id="ticket-passenger"
              type="text"
              maxLength={40}
              value={ticketConfig.passengerName}
              onChange={(e) =>
                onUpdateTicket({
                  ...ticketConfig,
                  passengerName: e.target.value,
                })
              }
              placeholder="Enter traveller name"
              className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-origin"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                From Station
              </label>
              <select
                id="ticket-origin"
                value={ticketConfig.originStationId}
                onChange={(e) =>
                  onUpdateTicket({
                    ...ticketConfig,
                    originStationId: e.target.value,
                  })
                }
                className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.kmMarker} km)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-dest"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                To Station
              </label>
              <select
                id="ticket-dest"
                value={ticketConfig.destinationStationId}
                onChange={(e) =>
                  onUpdateTicket({
                    ...ticketConfig,
                    destinationStationId: e.target.value,
                  })
                }
                className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.kmMarker} km)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticket-class"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Coach Class
              </label>
              <select
                id="ticket-class"
                value={ticketConfig.travelClass}
                onChange={(e) =>
                  onUpdateTicket({
                    ...ticketConfig,
                    travelClass: e.target.value as TicketClass,
                  })
                }
                className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
              >
                {TRAVEL_CLASSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ticket-date"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Journey Date
              </label>
              <input
                id="ticket-date"
                type="date"
                value={ticketConfig.journeyDate}
                onChange={(e) =>
                  onUpdateTicket({
                    ...ticketConfig,
                    journeyDate: e.target.value,
                  })
                }
                className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Card Stock Finish
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CARD_STYLES.map((preset) => {
                const active = ticketConfig.cardStyle === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onUpdateTicket({...ticketConfig, cardStyle: preset.id})
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 border px-2.5 py-1 text-xs transition-colors sm:min-h-[32px] ${
                      active
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-muted)] font-semibold text-[var(--text-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{backgroundColor: preset.paperBg}}
                      className="h-3 w-3 shrink-0 border border-stone-400"
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="ticket-note"
              className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Keepsake Note (Printed on Ticket)
            </label>
            <input
              id="ticket-note"
              type="text"
              maxLength={70}
              value={ticketConfig.keepsakeNote}
              onChange={(e) =>
                onUpdateTicket({...ticketConfig, keepsakeNote: e.target.value})
              }
              placeholder="e.g., Witnessed morning mist at Batasia Loop"
              className="min-h-[42px] w-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none sm:min-h-[38px]"
            />
          </div>
        </div>

        {/* Interactive Stamp Action Strip */}
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between font-mono text-xs text-[var(--text-muted)]">
            <span>PASSBOOK PROGRESS</span>
            <span className="tabular-nums font-semibold text-[var(--text-primary)]">
              {stampedCount}/{stations.length} STAMPS
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playStationBell();
                onStampStation(activeStation.id, 'manual');
              }}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 sm:min-h-[36px]"
            >
              <Stamp className="h-3.5 w-3.5" />
              <span>Stamp {activeStation.name}</span>
            </button>

            <button
              type="button"
              onClick={onResetStamps}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-secondary)] hover:text-[var(--text-primary)] sm:min-h-[36px]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Stamps</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Vintage Commemorative Ticket + 7 Station Stamp Grid */}
      <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
        <div
          style={{
            backgroundColor: stylePreset.paperBg,
            color: stylePreset.inkColor,
            borderColor: stylePreset.borderColor,
          }}
          className="relative overflow-hidden border-2 shadow-sm"
        >
          {/* Decorative Edmondson Side Notches */}
          <span
            aria-hidden="true"
            className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-stone-400/50 bg-[var(--bg-surface)]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-stone-400/50 bg-[var(--bg-surface)]"
          />

          {/* Ticket Header */}
          <div
            style={{backgroundColor: stylePreset.headerBg}}
            className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[#FBF9F5] sm:px-7"
          >
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">
                <TrainFront className="h-3.5 w-3.5" />
                <span>Darjeeling Himalayan Railway · Est. 1881</span>
              </div>
              <div className="mt-1 font-plaque text-lg font-semibold tracking-wider text-white sm:text-xl">
                Commemorative Journey Ticket
              </div>
            </div>

            <div className="text-right font-mono">
              <div className="text-xs font-bold tracking-wider text-amber-300 tabular-nums">
                {ticketConfig.serialNumber}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-stone-300">
                {ticketConfig.travelClass}
              </div>
            </div>
          </div>

          {/* Ticket Passenger & Route Details */}
          <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
            <div className="grid grid-cols-1 gap-4 border-b border-black/15 pb-4 sm:grid-cols-3">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">
                  Passenger
                </div>
                <div className="mt-0.5 truncate font-serif text-lg font-semibold">
                  {ticketConfig.passengerName.trim() || 'Heritage Traveler'}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">
                  Route Span
                </div>
                <div
                  style={{color: stylePreset.accentColor}}
                  className="mt-0.5 font-mono text-base font-bold tabular-nums"
                >
                  {getStationCode(originStation.id)} →{' '}
                  {getStationCode(destStation.id)} · {routeDistanceKm} km
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">
                  Date · Gauge
                </div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                  {ticketConfig.journeyDate} · 2 ft (610 mm)
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div className="font-serif text-base font-medium">
                {originStation.name} ({originStation.elevationMeters} m) to{' '}
                {destStation.name} ({destStation.elevationMeters} m)
              </div>
              {ticketConfig.keepsakeNote.trim() ? (
                <div className="font-editorial text-sm italic opacity-80">
                  &ldquo;{ticketConfig.keepsakeNote.trim()}&rdquo;
                </div>
              ) : null}
            </div>

            {/* 7-Station Rubber Stamp Collection */}
            <div className="space-y-3 border-t border-black/15 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider opacity-75">
                <span className="inline-flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Station Cancellation Stamps</span>
                </span>
                <span className="tabular-nums">
                  {stampedCount} / {stations.length} Collected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {stations.map((station, idx) => {
                  const stampRecord = stamps[station.id];
                  const isStamped = Boolean(stampRecord);
                  const ink = STAMP_COLORS[idx % STAMP_COLORS.length];
                  const rot = STAMP_ROTATIONS[idx % STAMP_ROTATIONS.length];
                  const shortCode = getStationCode(station.id);

                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => {
                        playStationBell();
                        onStampStation(station.id, 'manual');
                        onOpenStation?.(station.id);
                      }}
                      title={
                        isStamped
                          ? `${station.name} stamped (${stampRecord.method})`
                          : `Click to visit & stamp ${station.name}`
                      }
                      className="group flex flex-col items-center gap-1.5 p-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
                    >
                      <div
                        style={
                          isStamped
                            ? {
                                borderColor: ink,
                                color: ink,
                                transform: `rotate(${rot}deg)`,
                              }
                            : undefined
                        }
                        className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 p-1 font-mono transition-transform group-hover:scale-105 ${
                          isStamped
                            ? 'bg-white/45 shadow-inner'
                            : 'border-dashed border-black/25 text-black/40 hover:border-black/50 hover:text-black/70'
                        }`}
                      >
                        <span className="text-[8px] uppercase tracking-widest">
                          {isStamped ? 'DHR · STAMP' : 'PENDING'}
                        </span>
                        <span className="text-sm font-bold leading-tight">
                          {shortCode}
                        </span>
                        <span className="text-[9px] tabular-nums">
                          {station.elevationMeters}M
                        </span>
                      </div>
                      <span className="text-[11px] font-medium leading-tight opacity-85">
                        {station.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Export & Utility Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTicketPng}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)',
              }}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 sm:min-h-[36px]"
            >
              {downloadedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Ticket PNG Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Ticket (PNG)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] sm:min-h-[36px]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Ticket</span>
            </button>
          </div>

          <button
            type="button"
            onClick={regenerateSerial}
            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:min-h-[34px]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>New Serial</span>
          </button>
        </div>
      </div>
    </div>
  );
}
