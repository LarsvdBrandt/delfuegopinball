import QRCode from "qrcode";

export async function Qr({ url, label, className = "" }: { url: string; label: string; className?: string }) {
  const svg = await QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#070403", light: "#ffffff" } });
  return <div role="img" aria-label={label} className={`bg-white ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
