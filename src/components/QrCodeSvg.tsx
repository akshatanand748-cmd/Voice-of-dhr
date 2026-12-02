import {useEffect, useState} from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label: string;
}

export function QrCodeSvg({value, size = 128, label}: QrCodeSvgProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      color: {
        dark: '#1C1917',
        light: '#FBF9F5',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{width: size, height: size}}
        aria-label={label}
        className="flex shrink-0 items-center justify-center border border-stone-300 bg-[#FBF9F5] font-mono text-[10px] text-stone-500"
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={label}
      width={size}
      height={size}
      className="shrink-0 border border-stone-300 bg-[#FBF9F5] p-1"
    />
  );
}

export async function downloadStationQrSvg(value: string, filename: string) {
  const svg = await QRCode.toString(value, {
    type: 'svg',
    margin: 2,
    width: 320,
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  });
  const blob = new Blob([svg], {type: 'image/svg+xml;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
