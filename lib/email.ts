import { Resend } from "resend";
import { prisma } from "./prisma";
import { generateOrderInvoicePdf } from "./invoice-pdf";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

type EmailChannel = "verification" | "appointment" | "contact" | "default";

function getFromAddress(channel: EmailChannel = "default") {
  if (channel === "verification") {
    return (
      process.env.RESEND_FROM_VERIFICATION ||
      process.env.RESEND_FROM_EMAIL ||
      "Ariana Bandenservice <noreply@arianabandenservice.be>"
    );
  }
  if (channel === "appointment") {
    return (
      process.env.RESEND_FROM_APPOINTMENT ||
      process.env.RESEND_FROM_EMAIL ||
      "Ariana Bandenservice Afspraken <afspraak@arianabandenservice.be>"
    );
  }
  if (channel === "contact") {
    return (
      process.env.RESEND_FROM_CONTACT ||
      process.env.RESEND_FROM_EMAIL ||
      "Ariana Bandenservice Contact <contact@arianabandenservice.be>"
    );
  }
  return (
    process.env.RESEND_FROM_EMAIL ||
    "Ariana Bandenservice <noreply@arianabandenservice.be>"
  );
}

export function getShopDetails() {
  return {
    name: "Ariana Bandenservice",
    address: process.env.ADDRESS || "Provinciebaan 192, 8880 Ledegem",
    phone: process.env.Phone || process.env.PHONE || "+32 467 66 21 97",
    email:
      process.env.CONTACT_EMAIL ||
      process.env.SHOP_EMAIL ||
      "contact@arianabandenservice.be",
    appointmentEmail:
      process.env.APPOINTMENT_EMAIL || "afspraak@arianabandenservice.be",
    openingHours: "Ma–Vr: 08:30–18:00 • Za: 09:00–16:00",
    baseUrl: (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.BETTER_AUTH_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "") ||
      "http://localhost:3000"
    ).replace(/\/$/, ""),
  };
}

async function getLiveShopDetails() {
  const fallback = getShopDetails();
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    if (!row) return fallback;
    return {
      ...fallback,
      name: row.shopName || fallback.name,
      address: row.address || fallback.address,
      phone: row.phone || fallback.phone,
      email: process.env.CONTACT_EMAIL || row.email || fallback.email,
      openingHours: row.openingHours || fallback.openingHours,
    };
  } catch {
    return fallback;
  }
}

async function sendEmailSafe({
  to,
  subject,
  html,
  fallbackLog,
  channel = "default",
  replyTo,
  attachments,
}: {
  to: string;
  subject: string;
  html: string;
  fallbackLog: string;
  channel?: EmailChannel;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
}) {
  const resend = getResendClient();
  if (!resend) {
    console.warn(`[Resend] RESEND_API_KEY not set. ${fallbackLog}`);
    return;
  }

  const { error } = await resend.emails.send({
    from: getFromAddress(channel),
    to,
    ...(replyTo ? { replyTo } : {}),
    ...(attachments && attachments.length > 0 ? { attachments } : {}),
    subject,
    html,
  });

  if (error) {
    console.error("[Resend] Failed to send email:", error);
    console.info(`[Resend Fallback] ${fallbackLog}`);
  }
}

interface VerificationEmailParams {
  to: string;
  name: string;
  url: string;
}

export async function sendVerificationEmail({
  to,
  name,
  url,
}: VerificationEmailParams) {
  const shop = await getLiveShopDetails();
  await sendEmailSafe({
    to,
    channel: "verification",
    subject: `Bevestig uw account — ${shop.name}`,
    fallbackLog: `Verification link for ${to}: ${url}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 38px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">E-mailadres bevestigen</p>
        </div>
        <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.5;">
          Beste ${name || "klant"},
        </p>
        <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.5;">
          Bedankt voor uw registratie bij ${shop.name}. Bevestig uw e-mailadres om uw account te activeren en uw bestellingen en montageafspraken te beheren.
        </p>
        <a href="${url}" style="display: inline-block; background: #0066FF; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 22px; border-radius: 10px; font-size: 14px;">
          E-mailadres Bevestigen
        </a>
        <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; line-height: 1.6;">
          <strong>${shop.name}</strong><br />
          ${shop.address}<br />
          Tel: ${shop.phone} • E-mail: ${shop.email}<br />
          ${shop.openingHours}
        </div>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({
  to,
  name,
  url,
}: {
  to: string;
  name?: string;
  url: string;
}) {
  const shop = await getLiveShopDetails();
  await sendEmailSafe({
    to,
    channel: "verification",
    subject: `Wachtwoord resetten — ${shop.name}`,
    fallbackLog: `Password reset link for ${to}: ${url}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 38px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">Wachtwoord herstellen</p>
        </div>
        <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.5;">
          Beste ${name || "klant"},
        </p>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #334155;">
          Wij hebben een verzoek ontvangen om het wachtwoord van uw account bij ${shop.name} te resetten. Klik op de knop hieronder om een nieuw wachtwoord in te stellen:
        </p>
        <a href="${url}" style="display: inline-block; background: #0066FF; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 22px; border-radius: 10px; font-size: 14px;">
          Nieuw Wachtwoord Instellen
        </a>
        <p style="margin: 18px 0 0; font-size: 12px; color: #64748b; line-height: 1.5;">
          Heeft u dit niet aangevraagd? Dan kunt u deze e-mail veilig negeren.
        </p>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; line-height: 1.6;">
          <strong>${shop.name}</strong><br />
          ${shop.address}<br />
          Tel: ${shop.phone} • E-mail: ${shop.email}
        </div>
      </div>
    `,
  });
}

export async function sendAppointmentOtpEmail({
  to,
  name,
  code,
}: {
  to: string;
  name: string;
  code: string;
}) {
  const shop = await getLiveShopDetails();
  await sendEmailSafe({
    to,
    channel: "verification",
    subject: `${code} is uw verificatiecode — ${shop.name}`,
    fallbackLog: `Appointment OTP code for ${to}: ${code}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 38px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">Afspraak verificatiecode</p>
        </div>
        <p style="margin: 0 0 12px; font-size: 15px;">Beste ${name || "klant"},</p>
        <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.5;">
          Voer deze 6-cijferige verificatiecode in om uw werkplaatsafspraak te bevestigen:
        </p>
        <div style="display: inline-block; font-family: monospace; font-size: 28px; font-weight: 800; letter-spacing: 6px; background: #f1f5f9; color: #0f172a; padding: 14px 24px; border-radius: 12px; border: 1px solid #cbd5e1;">
          ${code}
        </div>
        <p style="margin: 18px 0 0; font-size: 12px; color: #64748b;">
          Deze code is 15 minuten geldig.
        </p>
        <div style="margin-top: 28px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; line-height: 1.6;">
          <strong>${shop.name}</strong><br />
          ${shop.address}<br />
          Tel: ${shop.phone} • E-mail: ${shop.email}<br />
          ${shop.openingHours}
        </div>
      </div>
    `,
  });
}

export async function sendAppointmentStatusEmail({
  to,
  name,
  appointmentId,
  tireSummary,
  serviceType,
  appointmentDate,
  timeSlot,
  licensePlate,
  carModel,
  estimatedTotal,
  status,
  manageToken,
}: {
  to: string;
  name: string;
  appointmentId: string;
  tireSummary: string;
  serviceType?: string;
  appointmentDate: string;
  timeSlot: string;
  licensePlate?: string | null;
  carModel?: string | null;
  estimatedTotal?: number;
  status: string;
  manageToken?: string | null;
}) {
  const shop = await getLiveShopDetails();
  const manageUrl = manageToken
    ? `${shop.baseUrl}/appointments/${appointmentId}?token=${manageToken}`
    : `${shop.baseUrl}/appointments/${appointmentId}`;

  const serviceLabels: Record<string, string> = {
    mounting: "Monteren & Digitaal Balanceren",
    mounting_alignment: "Montage, Balanceren & 3D-Uitlijning",
    seasonal_swap: "Seizoenswissel & TPMS-controle",
  };

  const statusLabel: Record<string, { title: string; label: string; body: string; badgeBg: string; badgeText: string }> = {
    pending: {
      title: "Afspraakaanvraag Ontvangen",
      label: "IN AFWACHTING",
      body: `Bedankt voor uw boeking bij ${shop.name}! Wij hebben uw gekozen tijdstip gereserveerd en bevestigen deze spoedig. Wilt u uw afspraak wijzigen of annuleren? Gebruik de knop hieronder.`,
      badgeBg: "#eff6ff",
      badgeText: "#0066FF",
    },
    confirmed: {
      title: "Afspraak Bevestigd",
      label: "BEVESTIGD",
      body: "Goed nieuws — uw werkplaatsafspraak is bevestigd! Gelieve 10 minuten vóór uw afgesproken tijdstip aanwezig te zijn in onze werkplaats.",
      badgeBg: "#ecfdf5",
      badgeText: "#047857",
    },
    in_progress: {
      title: "Uw Voertuig Staat in Onze Werkplaats",
      label: "IN BEHANDELING",
      body: "Onze monteurs zijn momenteel bezig met het monteren en balanceren van uw banden.",
      badgeBg: "#fef3c7",
      badgeText: "#b45309",
    },
    completed: {
      title: "Montage Voltooid — Klaar voor Vertrek",
      label: "VOLTOOID",
      body: `Uw banden zijn gemonteerd, gebalanceerd en klaar! Bedankt voor uw vertrouwen in ${shop.name}.`,
      badgeBg: "#ecfdf5",
      badgeText: "#047857",
    },
    cancelled: {
      title: "Afspraak Geannuleerd",
      label: "GEANNULEERD",
      body: "Uw werkplaatsafspraak is geannuleerd. U kunt op elk moment een nieuwe datum kiezen via de knop hieronder.",
      badgeBg: "#fef2f2",
      badgeText: "#b91c1c",
    },
  };

  const info = statusLabel[status] ?? {
    title: `Afspraakupdate: ${status}`,
    label: status.toUpperCase(),
    body: `De status van uw afspraak is bijgewerkt naar "${status}".`,
    badgeBg: "#f1f5f9",
    badgeText: "#0f172a",
  };

  await sendEmailSafe({
    to,
    channel: "appointment",
    replyTo: shop.appointmentEmail,
    subject: `[${appointmentId}] ${info.title} — ${shop.name}`,
    fallbackLog: `Status email (${status}) for ${to} [${appointmentId}] | Manage: ${manageUrl}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 40px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">Nieuwe &amp; Gekeurde 2dehands Banden • Werkplaats &amp; Montage</p>
        </div>

        <span style="display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; background: ${info.badgeBg}; color: ${info.badgeText}; margin-bottom: 12px;">
          ${info.label}
        </span>

        <h3 style="margin: 0 0 12px; font-size: 20px; color: #0f172a;">${info.title}</h3>
        <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.55;">
          Beste ${name},
        </p>
        <p style="margin: 0 0 20px; font-size: 15px; line-height: 1.55; color: #334155;">
          ${info.body}
        </p>

        <!-- Appointment Details Card -->
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; font-size: 14px; line-height: 1.7; margin-bottom: 22px;">
          <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; margin-bottom: 8px;">
            Afspraakgegevens
          </div>
          <div><strong>Referentie:</strong> <span style="font-family: monospace;">${appointmentId}</span></div>
          <div><strong>Band:</strong> ${tireSummary}</div>
          ${serviceType ? `<div><strong>Service:</strong> ${serviceLabels[serviceType] || serviceType.replace("_", " ")}</div>` : ""}
          <div><strong>Datum &amp; Tijdstip:</strong> ${appointmentDate} om ${timeSlot}</div>
          ${licensePlate || carModel ? `<div><strong>Voertuig:</strong> ${licensePlate || ""} ${carModel ? `(${carModel})` : ""}</div>` : ""}
          ${typeof estimatedTotal === "number" ? `<div><strong>Geschat totaal (incl. BTW):</strong> €${estimatedTotal.toFixed(2)}</div>` : ""}
        </div>

        <!-- Manage / Update / Cancel CTA -->
        <div style="margin-bottom: 24px;">
          <a href="${manageUrl}" style="display: inline-block; background: #0066FF; color: #ffffff; text-decoration: none; font-weight: 700; padding: 13px 24px; border-radius: 12px; font-size: 14px;">
            Afspraak Beheren, Wijzigen of Annuleren
          </a>
          <p style="margin: 10px 0 0; font-size: 12px; color: #64748b;">
            Of open deze link: <a href="${manageUrl}" style="color: #0066FF;">${manageUrl}</a>
          </p>
        </div>

        <!-- Workshop Location & Contact -->
        <div style="background: #0b1220; color: #cbd5e1; border-radius: 14px; padding: 18px 20px; font-size: 13px; line-height: 1.7;">
          <div style="color: #ffffff; font-weight: 800; font-size: 14px; margin-bottom: 6px;">
            ${shop.name} — Locatie &amp; Contact
          </div>
          <div><strong>Adres:</strong> ${shop.address}</div>
          <div><strong>Telefoon:</strong> <a href="tel:${shop.phone.replace(/\s+/g, "")}" style="color: #60a5fa; text-decoration: none;">${shop.phone}</a></div>
          <div><strong>E-mail:</strong> <a href="mailto:${shop.appointmentEmail}" style="color: #60a5fa; text-decoration: none;">${shop.appointmentEmail}</a></div>
          <div style="margin-top: 6px; font-size: 12px; color: #94a3b8;">
            <strong>Openingsuren:</strong> ${shop.openingHours}
          </div>
        </div>
      </div>
    `,
  });
}

export async function sendContactInquiryEmail({
  name,
  email,
  phone,
  tireInfo,
  message,
}: {
  name: string;
  email: string;
  phone?: string;
  tireInfo?: string;
  message: string;
}) {
  const shop = await getLiveShopDetails();
  const shopRecipient =
    process.env.CONTACT_EMAIL || process.env.SHOP_EMAIL || shop.email;

  await sendEmailSafe({
    to: shopRecipient,
    channel: "contact",
    replyTo: email,
    subject: `Nieuw contactbericht van ${name} — ${shop.name}`,
    fallbackLog: `Contact inquiry from ${name} (${email}): ${message}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin: 0 0 12px; color: #0066FF;">Nieuw Contactbericht</h2>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; font-size: 14px; line-height: 1.7; margin-bottom: 16px;">
          <div><strong>Naam:</strong> ${name}</div>
          <div><strong>E-mail:</strong> ${email}</div>
          ${phone ? `<div><strong>Telefoon:</strong> ${phone}</div>` : ""}
          ${tireInfo ? `<div><strong>Bandenmaat / Kenteken:</strong> ${tireInfo}</div>` : ""}
        </div>
        <div style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</div>
      </div>
    `,
  });

  await sendEmailSafe({
    to: email,
    channel: "contact",
    replyTo: shopRecipient,
    subject: `Wij hebben uw bericht ontvangen — ${shop.name}`,
    fallbackLog: `Contact auto-reply to ${email}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 38px; width: auto; display: block; margin-bottom: 8px;" />
        </div>
        <p style="font-size: 15px; line-height: 1.5;">Beste ${name},</p>
        <p style="font-size: 15px; line-height: 1.5;">
          Bedankt voor uw bericht aan ${shop.name}. Ons team neemt zo spoedig mogelijk contact met u op.
        </p>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; line-height: 1.6;">
          <strong>${shop.name}</strong><br />
          ${shop.address}<br />
          Tel: ${shop.phone} • E-mail: ${shop.email}<br />
          ${shop.openingHours}
        </div>
      </div>
    `,
  });
}

export interface OrderEmailItem {
  brand: string;
  model: string;
  size: string;
  condition: string;
  quantity: number;
  unitPrice: number;
}

export async function sendOrderConfirmationEmail({
  to,
  customerName,
  orderId,
  fulfillment,
  preferredDate,
  address,
  postalCity,
  mountingTotal,
  shippingFee,
  total,
  items,
  customerPhone = "",
  licensePlate = null,
}: {
  to: string;
  customerName: string;
  orderId: string;
  fulfillment: string;
  preferredDate?: string | null;
  address?: string | null;
  postalCity?: string | null;
  mountingTotal: number;
  shippingFee: number;
  total: number;
  items: OrderEmailItem[];
  customerPhone?: string;
  licensePlate?: string | null;
}) {
  const shop = await getLiveShopDetails();
  const isWorkshop = fulfillment === "workshop";

  let pdfAttachment: { filename: string; content: Buffer }[] | undefined;
  try {
    const pdfBytes = await generateOrderInvoicePdf(
      {
        id: orderId,
        createdAt: new Date(),
        customerName,
        customerEmail: to,
        customerPhone,
        licensePlate,
        fulfillment,
        preferredDate,
        address,
        postalCity,
        mountingTotal,
        shippingFee,
        total,
        status: "confirmed",
        items,
      },
      {
        shopName: shop.name,
        address: shop.address,
        phone: shop.phone,
        email: shop.email,
        vatNumber: "BE1007381127",
      }
    );
    pdfAttachment = [
      {
        filename: `factuur-${orderId}.pdf`,
        content: Buffer.from(pdfBytes),
      },
    ];
  } catch (err) {
    console.error("Failed to generate PDF invoice attachment:", err);
  }

  const itemsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px;">
          <strong>${item.quantity}x ${item.brand} ${item.model}</strong><br />
          <span style="color: #64748b;">${item.size} • ${item.condition.toUpperCase()}</span>
        </td>
        <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-size: 13px; font-weight: 700;">
          €${(item.unitPrice * item.quantity).toFixed(2)}
        </td>
      </tr>`
    )
    .join("");

  await sendEmailSafe({
    to,
    channel: "default",
    replyTo: shop.email,
    attachments: pdfAttachment,
    subject: `Bestelling bevestigd [${orderId}] — ${shop.name}`,
    fallbackLog: `Order confirmation email for ${orderId} to ${to} (€${total.toFixed(2)})`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 40px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">Orderbevestiging &amp; Factuur (PDF in bijlage)</p>
        </div>

        <span style="display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: #ecfdf5; color: #047857; margin-bottom: 12px;">
          Betaling Bevestigd
        </span>

        <h3 style="margin: 0 0 8px; font-size: 20px;">Bedankt, ${customerName}!</h3>
        <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #334155;">
          Wij hebben uw betaling voor bestelling <strong style="font-family: monospace;">${orderId}</strong> goed ontvangen. In de bijlage vindt u uw factuur in PDF-formaat.
        </p>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          ${itemsHtml}
          ${
            mountingTotal > 0
              ? `<tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #475569;">Montage &amp; Digitaal Balanceren</td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-size: 13px;">€${mountingTotal.toFixed(2)}</td>
                </tr>`
              : ""
          }
          ${
            shippingFee > 0
              ? `<tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #475569;">Verzendkosten</td>
                  <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0; text-align: right; font-size: 13px;">€${shippingFee.toFixed(2)}</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="padding: 12px 0 0; font-size: 15px; font-weight: 800;">Totaal Betaald (incl. BTW)</td>
            <td style="padding: 12px 0 0; text-align: right; font-size: 16px; font-weight: 800; color: #0066FF;">€${total.toFixed(2)}</td>
          </tr>
        </table>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; font-size: 13px; line-height: 1.6; margin-bottom: 18px;">
          <strong>${isWorkshop ? "Montage in werkplaats:" : "Thuislevering:"}</strong><br />
          ${
            isWorkshop
              ? `${shop.address}${preferredDate ? ` • Gewenste datum: ${preferredDate}` : ""}`
              : `${address || ""} ${postalCity || ""}`
          }
        </div>

        <div style="background: #0b1220; color: #cbd5e1; border-radius: 14px; padding: 16px 18px; font-size: 12px; line-height: 1.7;">
          <div style="color: #ffffff; font-weight: 800; margin-bottom: 4px;">${shop.name}</div>
          <div>${shop.address}</div>
          <div>Tel: ${shop.phone} • E-mail: ${shop.email} • BTW: BE1007381127</div>
        </div>
      </div>
    `,
  });

  // Notify workshop inbox
  await sendEmailSafe({
    to: shop.email,
    channel: "default",
    replyTo: to,
    subject: `Nieuwe betaalde bestelling [${orderId}] — €${total.toFixed(2)}`,
    fallbackLog: `Admin notification for paid order ${orderId}`,
    html: `
      <div style="font-family: sans-serif; max-width: 560px; padding: 20px;">
        <h2 style="color: #0066FF; margin: 0 0 12px;">Nieuwe betaalde bestelling ${orderId}</h2>
        <p><strong>Klant:</strong> ${customerName} (${to})</p>
        <p><strong>Levering/Montage:</strong> ${isWorkshop ? "Werkplaats" : "Thuislevering"}</p>
        <p><strong>Totaal Betaald:</strong> €${total.toFixed(2)}</p>
        <table style="width: 100%; border-collapse: collapse;">${itemsHtml}</table>
      </div>
    `,
  });
}

export async function sendOrderFailedEmail({
  to,
  customerName,
  orderId,
  total,
}: {
  to: string;
  customerName: string;
  orderId: string;
  total: number;
}) {
  const shop = await getLiveShopDetails();
  await sendEmailSafe({
    to,
    channel: "default",
    replyTo: shop.email,
    subject: `Betaling niet voltooid [${orderId}] — ${shop.name}`,
    fallbackLog: `Order payment failed email for ${orderId} to ${to}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 36px; width: auto; display: block; margin-bottom: 12px;" />
        <h2 style="margin: 0 0 12px; color: #dc2626;">Betaling niet voltooid</h2>
        <p style="font-size: 14px; line-height: 1.6;">
          Beste ${customerName}, uw betaling voor bestelling <strong style="font-family: monospace;">${orderId}</strong> (€${total.toFixed(2)}) is niet voltooid of verlopen.
        </p>
        <p style="font-size: 14px; line-height: 1.6;">
          Er werd geen bedrag aangerekend. U kunt op elk moment opnieuw afrekenen via onze webshop of contact opnemen via ${shop.phone}.
        </p>
        <a href="${shop.baseUrl}/checkout" style="display: inline-block; margin-top: 10px; background: #0066FF; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 22px; border-radius: 10px; font-size: 14px;">
          Opnieuw afrekenen
        </a>
      </div>
    `,
  });
}

export async function sendOrderStatusEmail({
  to,
  customerName,
  orderId,
  status,
  fulfillment,
  total,
  items,
}: {
  to: string;
  customerName: string;
  orderId: string;
  status: string;
  fulfillment: string;
  total: number;
  items: OrderEmailItem[];
}) {
  const shop = await getLiveShopDetails();

  const statusMeta: Record<
    string,
    { title: string; label: string; body: string; badgeBg: string; badgeText: string }
  > = {
    pending: {
      title: "Bestelling in afwachting",
      label: "IN AFWACHTING",
      body: "Uw bestelling is geregistreerd en wacht op bevestiging.",
      badgeBg: "#fef3c7",
      badgeText: "#92400e",
    },
    confirmed: {
      title: "Bestelling bevestigd",
      label: "BEVESTIGD",
      body: "Uw bestelling is bevestigd en wordt klaargemaakt door ons team.",
      badgeBg: "#eff6ff",
      badgeText: "#1d4ed8",
    },
    ready_for_pickup: {
      title: "Klaar voor montage / afhaling",
      label: "KLAAR IN WERKPLAATS",
      body: `Uw banden liggen klaar in onze werkplaats te ${shop.address}.`,
      badgeBg: "#ecfeff",
      badgeText: "#0e7490",
    },
    shipped: {
      title: "Bestelling verzonden",
      label: "VERZONDEN",
      body: "Uw banden zijn meegegeven met onze koerier en zijn onderweg.",
      badgeBg: "#eff6ff",
      badgeText: "#1d4ed8",
    },
    completed: {
      title: "Bestelling voltooid",
      label: "VOLTOOID",
      body: `Bedankt om te kiezen voor ${shop.name}! Uw bestelling is afgehandeld.`,
      badgeBg: "#ecfdf5",
      badgeText: "#047857",
    },
    cancelled: {
      title: "Bestelling geannuleerd",
      label: "GEANNULEERD",
      body: "Uw bestelling werd geannuleerd. Neem contact met ons op bij vragen.",
      badgeBg: "#fef2f2",
      badgeText: "#b91c1c",
    },
  };

  const info = statusMeta[status] ?? {
    title: `Statusupdate bestelling: ${status}`,
    label: status.toUpperCase(),
    body: `De status van uw bestelling werd gewijzigd naar "${status}".`,
    badgeBg: "#f1f5f9",
    badgeText: "#0f172a",
  };

  const itemsList = items
    .map(
      (i) =>
        `<li>${i.quantity}x ${i.brand} ${i.model} (${i.size}) — €${(
          i.unitPrice * i.quantity
        ).toFixed(2)}</li>`
    )
    .join("");

  await sendEmailSafe({
    to,
    channel: "default",
    replyTo: shop.email,
    subject: `[${orderId}] ${info.title} — ${shop.name}`,
    fallbackLog: `Order status email (${status}) for ${orderId} to ${to}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff;">
        <div style="border-bottom: 2px solid #0066FF; padding-bottom: 14px; margin-bottom: 20px;">
          <img src="${shop.baseUrl}/logo.png" alt="${shop.name}" style="height: 40px; width: auto; display: block; margin-bottom: 8px;" />
          <p style="margin: 0; font-size: 12px; color: #64748b;">Statusupdate van uw bestelling</p>
        </div>

        <span style="display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; text-transform: uppercase; background: ${info.badgeBg}; color: ${info.badgeText}; margin-bottom: 12px;">
          ${info.label}
        </span>

        <h3 style="margin: 0 0 8px; font-size: 20px;">${info.title}</h3>
        <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #334155;">
          Beste ${customerName}, ${info.body}
        </p>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; font-size: 13px; line-height: 1.6; margin-bottom: 18px;">
          <div><strong>Bestelnummer:</strong> <span style="font-family: monospace;">${orderId}</span></div>
          <div><strong>Methode:</strong> ${fulfillment === "workshop" ? "Montage in werkplaats" : "Thuislevering"}</div>
          <div><strong>Totaal:</strong> €${total.toFixed(2)}</div>
          <ul style="margin: 8px 0 0; padding-left: 18px;">${itemsList}</ul>
        </div>

        <a href="${shop.baseUrl}/account" style="display: inline-block; background: #0066FF; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 22px; border-radius: 10px; font-size: 14px; margin-bottom: 18px;">
          Bestelling &amp; Factuur Bekijken
        </a>

        <div style="background: #0b1220; color: #cbd5e1; border-radius: 14px; padding: 16px 18px; font-size: 12px; line-height: 1.7;">
          <div style="color: #ffffff; font-weight: 800; margin-bottom: 4px;">${shop.name}</div>
          <div>${shop.address}</div>
          <div>Tel: ${shop.phone} • E-mail: ${shop.email} • BTW: BE1007381127</div>
        </div>
      </div>
    `,
  });
}
