import fs from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface InvoiceOrderItem {
  brand: string;
  model: string;
  size: string;
  condition: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceOrderData {
  id: string;
  createdAt: Date | string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  licensePlate?: string | null;
  fulfillment: string;
  preferredDate?: string | null;
  address?: string | null;
  postalCity?: string | null;
  mountingTotal: number;
  shippingFee: number;
  total: number;
  status: string;
  items: InvoiceOrderItem[];
}

export interface InvoiceShopInfo {
  shopName: string;
  address: string;
  phone: string;
  email: string;
  vatNumber?: string;
}

function safeWinAnsi(text: string): string {
  return text.replace(/[^\x20-\x7E\xA0-\xFF\u20AC]/g, "-");
}

function formatStatusNl(status: string): string {
  switch (status) {
    case "confirmed":
      return "BEVESTIGD / BETAALD";
    case "pending":
      return "IN AFWACHTING";
    case "ready_for_pickup":
      return "KLAAR VOOR MONTAGE / AFHALING";
    case "shipped":
      return "VERZONDEN";
    case "completed":
      return "VOLTOOID";
    case "cancelled":
      return "GEANNULEERD";
    default:
      return status.toUpperCase();
  }
}

export async function generateOrderInvoicePdf(
  order: InvoiceOrderData,
  shop: InvoiceShopInfo
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const brandBlue = rgb(0, 0.4, 1);
  const darkSlate = rgb(0.06, 0.09, 0.16);
  const mutedSlate = rgb(0.39, 0.45, 0.55);
  const lightBorder = rgb(0.88, 0.91, 0.94);
  const bgTint = rgb(0.97, 0.98, 0.99);

  let y = height - 48;

  // Embed shop logo from public/logo.png
  let drewLogo = false;
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    const logoBytes = await fs.readFile(logoPath);
    const logoImage = await pdfDoc.embedPng(logoBytes);
    const targetHeight = 36;
    const scale = targetHeight / logoImage.height;
    const targetWidth = logoImage.width * scale;
    page.drawImage(logoImage, {
      x: 48,
      y: y - targetHeight + 12,
      width: targetWidth,
      height: targetHeight,
    });
    drewLogo = true;
  } catch {
    // Fallback to text brand name if logo.png cannot be read
  }

  if (!drewLogo) {
    page.drawText(safeWinAnsi(shop.shopName), {
      x: 48,
      y,
      size: 20,
      font: fontBold,
      color: brandBlue,
    });
  }

  page.drawText("FACTUUR", {
    x: width - 48 - fontBold.widthOfTextAtSize("FACTUUR", 18),
    y,
    size: 18,
    font: fontBold,
    color: darkSlate,
  });

  y -= drewLogo ? 34 : 18;
  page.drawText(safeWinAnsi(shop.shopName), {
    x: 48,
    y,
    size: 10.5,
    font: fontBold,
    color: darkSlate,
  });

  const orderLabel = `Factuurnr / Bestelling: ${order.id}`;
  page.drawText(safeWinAnsi(orderLabel), {
    x: width - 48 - fontBold.widthOfTextAtSize(orderLabel, 10),
    y,
    size: 10,
    font: fontBold,
    color: darkSlate,
  });

  y -= 14;
  page.drawText(safeWinAnsi(shop.address), {
    x: 48,
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });

  const dateStr = new Date(order.createdAt).toLocaleDateString("nl-BE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const dateLabel = `Factuurdatum: ${dateStr}`;
  page.drawText(safeWinAnsi(dateLabel), {
    x: width - 48 - fontRegular.widthOfTextAtSize(dateLabel, 9.5),
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });

  y -= 14;
  page.drawText(safeWinAnsi(`Tel: ${shop.phone} | E-mail: ${shop.email}`), {
    x: 48,
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });

  const statusText = `Status: ${formatStatusNl(order.status)}`;
  page.drawText(safeWinAnsi(statusText), {
    x: width - 48 - fontBold.widthOfTextAtSize(statusText, 9.5),
    y,
    size: 9.5,
    font: fontBold,
    color: brandBlue,
  });

  y -= 14;
  const btwText = `BTW-nummer: ${shop.vatNumber || "BE1007381127"}`;
  page.drawText(btwText, {
    x: 48,
    y,
    size: 9.5,
    font: fontBold,
    color: darkSlate,
  });

  // Divider
  y -= 16;
  page.drawLine({
    start: { x: 48, y },
    end: { x: width - 48, y },
    thickness: 1.5,
    color: brandBlue,
  });

  // Customer & Fulfillment Box
  y -= 26;
  page.drawRectangle({
    x: 48,
    y: y - 78,
    width: width - 96,
    height: 92,
    color: bgTint,
    borderColor: lightBorder,
    borderWidth: 1,
  });

  page.drawText("KLANTGEGEVENS", {
    x: 62,
    y: y - 4,
    size: 8.5,
    font: fontBold,
    color: mutedSlate,
  });
  page.drawText("LEVERING / MONTAGE", {
    x: 320,
    y: y - 4,
    size: 8.5,
    font: fontBold,
    color: mutedSlate,
  });

  page.drawText(safeWinAnsi(order.customerName), {
    x: 62,
    y: y - 20,
    size: 11,
    font: fontBold,
    color: darkSlate,
  });
  page.drawText(safeWinAnsi(order.customerEmail), {
    x: 62,
    y: y - 35,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });
  page.drawText(safeWinAnsi(order.customerPhone), {
    x: 62,
    y: y - 49,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });
  if (order.licensePlate) {
    page.drawText(safeWinAnsi(`Kenteken: ${order.licensePlate}`), {
      x: 62,
      y: y - 63,
      size: 9.5,
      font: fontBold,
      color: darkSlate,
    });
  }

  const isWorkshop = order.fulfillment === "workshop";
  page.drawText(
    isWorkshop ? "Montage in werkplaats" : "Thuislevering",
    {
      x: 320,
      y: y - 20,
      size: 11,
      font: fontBold,
      color: darkSlate,
    }
  );
  if (isWorkshop) {
    page.drawText(safeWinAnsi(shop.address), {
      x: 320,
      y: y - 35,
      size: 9.5,
      font: fontRegular,
      color: mutedSlate,
    });
    if (order.preferredDate) {
      page.drawText(safeWinAnsi(`Gewenste datum: ${order.preferredDate}`), {
        x: 320,
        y: y - 49,
        size: 9.5,
        font: fontRegular,
        color: mutedSlate,
      });
    }
  } else {
    page.drawText(safeWinAnsi(order.address || "-"), {
      x: 320,
      y: y - 35,
      size: 9.5,
      font: fontRegular,
      color: mutedSlate,
    });
    page.drawText(safeWinAnsi(order.postalCity || ""), {
      x: 320,
      y: y - 49,
      size: 9.5,
      font: fontRegular,
      color: mutedSlate,
    });
  }

  // Table Header
  y -= 114;
  page.drawRectangle({
    x: 48,
    y: y - 6,
    width: width - 96,
    height: 24,
    color: darkSlate,
  });

  page.drawText("OMSCHRIJVING", {
    x: 58,
    y: y + 2,
    size: 8.5,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("AANTAL", {
    x: 340,
    y: y + 2,
    size: 8.5,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("PRIJS / STUK", {
    x: 400,
    y: y + 2,
    size: 8.5,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText("TOTAAL", {
    x: 495,
    y: y + 2,
    size: 8.5,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  y -= 26;

  // Items
  for (const item of order.items) {
    const condNl = item.condition === "used" ? "2DEHANDS" : "NIEUW";
    const title = safeWinAnsi(`${item.brand} ${item.model}`);
    const sub = safeWinAnsi(`${item.size} • ${condNl}`);
    const lineTotal = `€${(item.unitPrice * item.quantity).toFixed(2)}`;
    const unitStr = `€${item.unitPrice.toFixed(2)}`;

    page.drawText(title, {
      x: 58,
      y,
      size: 10,
      font: fontBold,
      color: darkSlate,
    });
    page.drawText(String(item.quantity), {
      x: 350,
      y,
      size: 10,
      font: fontRegular,
      color: darkSlate,
    });
    page.drawText(safeWinAnsi(unitStr), {
      x: 408,
      y,
      size: 10,
      font: fontRegular,
      color: darkSlate,
    });
    page.drawText(safeWinAnsi(lineTotal), {
      x: 495,
      y,
      size: 10,
      font: fontBold,
      color: darkSlate,
    });

    y -= 13;
    page.drawText(sub, {
      x: 58,
      y,
      size: 8.5,
      font: fontRegular,
      color: mutedSlate,
    });

    y -= 12;
    page.drawLine({
      start: { x: 48, y },
      end: { x: width - 48, y },
      thickness: 0.5,
      color: lightBorder,
    });
    y -= 16;
  }

  // Mounting & Shipping lines
  if (order.mountingTotal > 0) {
    page.drawText("Montage & Digitaal Balanceren in werkplaats", {
      x: 58,
      y,
      size: 9.5,
      font: fontRegular,
      color: darkSlate,
    });
    page.drawText(safeWinAnsi(`€${order.mountingTotal.toFixed(2)}`), {
      x: 495,
      y,
      size: 9.5,
      font: fontBold,
      color: darkSlate,
    });
    y -= 18;
  }

  if (order.shippingFee > 0) {
    page.drawText("Verzendkosten", {
      x: 58,
      y,
      size: 9.5,
      font: fontRegular,
      color: darkSlate,
    });
    page.drawText(safeWinAnsi(`€${order.shippingFee.toFixed(2)}`), {
      x: 495,
      y,
      size: 9.5,
      font: fontBold,
      color: darkSlate,
    });
    y -= 18;
  }

  // Totals Box
  y -= 12;
  const exclVat = order.total / 1.21;
  const vatAmount = order.total - exclVat;

  page.drawLine({
    start: { x: 325, y },
    end: { x: width - 48, y },
    thickness: 1,
    color: lightBorder,
  });
  y -= 18;

  page.drawText("Subtotaal (excl. 21% BTW)", {
    x: 325,
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });
  page.drawText(safeWinAnsi(`€${exclVat.toFixed(2)}`), {
    x: 495,
    y,
    size: 9.5,
    font: fontRegular,
    color: darkSlate,
  });

  y -= 16;
  page.drawText("BTW (21%)", {
    x: 325,
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedSlate,
  });
  page.drawText(safeWinAnsi(`€${vatAmount.toFixed(2)}`), {
    x: 495,
    y,
    size: 9.5,
    font: fontRegular,
    color: darkSlate,
  });

  y -= 22;
  page.drawRectangle({
    x: 320,
    y: y - 7,
    width: width - 48 - 320,
    height: 26,
    color: bgTint,
    borderColor: brandBlue,
    borderWidth: 1,
  });

  page.drawText("TOTAAL (incl. BTW)", {
    x: 328,
    y: y + 2,
    size: 10.5,
    font: fontBold,
    color: darkSlate,
  });
  page.drawText(safeWinAnsi(`€${order.total.toFixed(2)}`), {
    x: 492,
    y: y + 2,
    size: 11,
    font: fontBold,
    color: brandBlue,
  });

  // Footer
  page.drawText(
    safeWinAnsi(
      `${shop.shopName} • ${shop.address} • BTW: ${shop.vatNumber || "BE1007381127"} • Bedankt voor uw bestelling!`
    ),
    {
      x: 48,
      y: 44,
      size: 8.5,
      font: fontRegular,
      color: mutedSlate,
    }
  );

  return pdfDoc.save();
}
