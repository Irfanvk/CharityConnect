/*
 * Member ID card picture, made on the phone (no upload, nothing stored).
 * The card is drawn as plain HTML with inline styles (html2canvas reads those reliably),
 * then turned into a PNG. Card text stays in English: it is shared publicly, like an ID card.
 */
import { initialsOf } from "@/components/UserAvatar";

export const CARD_SHAPES = {
  card: { width: 1012, height: 638 }, // wallet ID card proportions
  square: { width: 1080, height: 1080 }, // Instagram / Facebook post
};

const GREEN = "#2f7d4f";
const DARK_GREEN = "#1f5c39";
const INK = "#0f172a";
const MUTED = "#64748b";
const FONT = "Inter, 'Segoe UI', Roboto, 'Noto Sans', Arial, sans-serif";
export const LOGO_SRC = "/brand/gcc-poyyathabail-charity-high-resolution-logo-transparent.png";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function monthLabel(ym) {
  const m = /^(\d{4})-(\d{2})/.exec(String(ym || ""));
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : "";
}

export function placeLabel(card) {
  return [card?.city, card?.country_name].filter(Boolean).join(", ");
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Smaller, face-centred copy from Cloudinary when the link is a Cloudinary upload. */
function sizedAvatarUrl(url) {
  if (!/res\.cloudinary\.com\/.+\/upload\//.test(url)) return url;
  return url.replace("/upload/", "/upload/c_fill,g_face,w_600,h_600,q_auto/");
}

/** The photo cropped to w x h as a data URL (html2canvas has no object-fit); null if it fails. */
export async function avatarData(url, w, h) {
  if (!url) return null;
  let img;
  try {
    img = await loadImage(sizedAvatarUrl(url));
  } catch {
    try { img = await loadImage(url); } catch { return null; }
  }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    canvas.getContext("2d").drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.92);
  } catch {
    return null; // the photo server did not allow reading it
  }
}

export async function qrData(text) {
  const QRCode = (await import("qrcode")).default;
  return QRCode.toDataURL(text, { margin: 1, width: 360, errorCorrectionLevel: "M", color: { dark: "#0f2f1e", light: "#ffffff" } });
}

function nameSize(name, big) {
  const n = String(name || "").length;
  if (n <= 18) return big;
  if (n <= 26) return Math.round(big * 0.8);
  return Math.round(big * 0.66);
}

function Photo({ src, name, w, h, radius }) {
  const box = { width: w, height: h, borderRadius: radius, flexShrink: 0, border: "6px solid #ffffff", boxShadow: "0 6px 18px rgba(15,23,42,0.18)" };
  if (src) return <img src={src} alt="" width={w} height={h} style={{ ...box, display: "block" }} />;
  return (
    <div style={{ ...box, background: `linear-gradient(135deg, #34d399, ${GREEN})`, color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.round(h * 0.36), fontWeight: 700, lineHeight: 1 }}>
      {initialsOf(name)}
    </div>
  );
}

function Field({ label, value, size = 30, color = INK, mono = false }) {
  if (!value) return null;
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 17, letterSpacing: 2, textTransform: "uppercase", color: MUTED, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: size, fontWeight: 700, color, letterSpacing: mono ? 1.5 : 0, lineHeight: 1.2 }}>{value}</div>
    </div>
  );
}

function Header({ card, height, centered }) {
  return (
    <div style={{ height, background: `linear-gradient(120deg, ${DARK_GREEN}, ${GREEN} 55%, #3f9d63)`, display: "flex", alignItems: "center", justifyContent: centered ? "center" : "flex-start", gap: 24, padding: "0 40px", color: "#ffffff" }}>
      <div style={{ width: height - 40, height: height - 40, borderRadius: "50%", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <img src={LOGO_SRC} alt="" width={height - 58} height={height - 58} style={{ display: "block" }} />
      </div>
      <div>
        <div style={{ fontSize: centered ? 40 : 34, fontWeight: 800, lineHeight: 1.1 }}>{card.organisation || "GCC Poyyathabail Charity"}</div>
        <div style={{ fontSize: centered ? 22 : 19, letterSpacing: 6, marginTop: 8, opacity: 0.9, fontWeight: 600 }}>MEMBER ID CARD</div>
      </div>
    </div>
  );
}

function Qr({ src, size }) {
  return (
    <div style={{ textAlign: "center", flexShrink: 0 }}>
      <div style={{ background: "#ffffff", padding: 8, borderRadius: 14, border: "2px solid #e2e8f0" }}>
        <img src={src} alt="" width={size} height={size} style={{ display: "block" }} />
      </div>
      <div style={{ fontSize: 16, color: MUTED, marginTop: 6, fontWeight: 600 }}>Scan here</div>
    </div>
  );
}

function Footer({ card, height }) {
  const host = (() => { try { return new URL(card.check_url).host; } catch { return ""; } })();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height, background: "#ecfdf3", borderTop: "2px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", fontSize: 21, color: DARK_GREEN, fontWeight: 600 }}>
      <span><span style={{ color: "#16a34a", marginRight: 10 }}>●</span>Active member · valid {monthLabel(card.valid_on)}</span>
      <span style={{ color: MUTED, fontWeight: 500 }}>{host}</span>
    </div>
  );
}

/** The card as HTML at its real pixel size. */
export function MemberCardArt({ card, shape, photo, qr }) {
  const { width, height } = CARD_SHAPES[shape];
  const base = { width, height, position: "relative", overflow: "hidden", background: "#ffffff", fontFamily: FONT, color: INK, boxSizing: "border-box" };
  const since = monthLabel(card.member_since);
  const place = placeLabel(card);

  if (shape === "square") {
    return (
      <div style={base}>
        <Header card={card} height={210} centered />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 44 }}>
          <Photo src={photo} name={card.full_name} w={300} h={300} radius={150} />
          <div style={{ fontSize: nameSize(card.full_name, 56), fontWeight: 800, marginTop: 24, textAlign: "center", padding: "0 60px", lineHeight: 1.15 }}>{card.full_name}</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: GREEN, letterSpacing: 2, marginTop: 10 }}>{card.card_id || card.member_code}</div>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 104, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <Field label="Member since" value={since} />
            <Field label="Lives in" value={place} size={place.length > 30 ? 24 : 30} />
          </div>
          <Qr src={qr} size={170} />
        </div>
        <Footer card={card} height={76} />
      </div>
    );
  }

  return (
    <div style={base}>
      <Header card={card} height={150} />
      <div style={{ display: "flex", gap: 40, padding: "36px 40px 0" }}>
        <Photo src={photo} name={card.full_name} w={210} h={250} radius={24} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: nameSize(card.full_name, 44), fontWeight: 800, lineHeight: 1.15 }}>{card.full_name}</div>
          <Field label="Member ID" value={card.card_id || card.member_code} size={34} color={GREEN} mono />
          <Field label="Member since" value={since} size={26} />
          <Field label="Lives in" value={place} size={place.length > 28 ? 21 : 26} />
        </div>
        <div style={{ alignSelf: "flex-end" }}><Qr src={qr} size={150} /></div>
      </div>
      <Footer card={card} height={70} />
    </div>
  );
}

export function cardFileName(card, shape) {
  return `Member card ${card.card_id || card.member_code}${shape === "square" ? " (square)" : ""}.png`;
}

/** Draws the card off-screen and returns it as a PNG File. */
export async function makeCardFile(card, shape) {
  const [{ default: html2canvas }, { createRoot }, { flushSync }] = await Promise.all([
    import("html2canvas"), import("react-dom/client"), import("react-dom"),
  ]);
  const [photo, qr] = await Promise.all([
    avatarData(card.avatar_url, shape === "square" ? 600 : 420, shape === "square" ? 600 : 500),
    qrData(card.check_url),
  ]);
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-20000px;top:0;pointer-events:none;";
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<MemberCardArt card={card} shape={shape} photo={photo} qr={qr} />));
    const node = host.firstElementChild;
    await Promise.all([...node.querySelectorAll("img")].map((img) => (img.complete ? null : new Promise((r) => { img.onload = r; img.onerror = r; }))));
    if (document.fonts?.ready) await document.fonts.ready;
    const canvas = await html2canvas(node, { scale: 1.5, backgroundColor: "#ffffff", useCORS: true, logging: false });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    return new File([blob], cardFileName(card, shape), { type: "image/png" });
  } finally {
    root.unmount();
    host.remove();
  }
}
