import { Resend } from "resend";

export interface SendReportEmailParams {
  to: string;
  reportUrl: string;
  monthlySavings: number;
  annualSavings: number;
}

export async function sendReportEmail({
  to,
  reportUrl,
  monthlySavings,
  annualSavings,
}: SendReportEmailParams): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL ?? "TokenWise AI <reports@tokenwise.ai>";

  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY is not configured." };
  }

  const resend = new Resend(apiKey);
  const formattedMonthly = monthlySavings.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  const formattedAnnual = annualSavings.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  const { error } = await resend.emails.send({
    from: fromEmail,
    to,
    subject: `Your TokenWise AI Report: ${formattedAnnual}/yr potential LLM savings`,
    html: `
      <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
        <h2 style="margin-bottom: 8px;">Your TokenWise AI Optimization Report</h2>
        <p style="color: #475569; font-size: 14px; line-height: 1.5;">
          Here is your saved LLM cost optimization breakdown. Based on your workload inputs,
          you could save approximately <strong>${formattedMonthly}/month</strong>
          (<strong>${formattedAnnual}/year</strong>).
        </p>
        <p style="margin: 24px 0;">
          <a href="${reportUrl}" style="display: inline-block; background: #059669; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            View Your Public Report
          </a>
        </p>
        <p style="color: #64748b; font-size: 12px;">
          Note: Public report links strip your email address and company name, showing only models, volumes, and savings.
        </p>
      </div>
    `,
  });

  if (error) {
    return { sent: false, reason: error.message };
  }

  return { sent: true };
}
