import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@^9";

const allowedOrigins = [
  "http://localhost:5173",
  "https://siechemsmartcablefinder.netlify.app",
];

function getCorsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const headers = getCorsHeaders(origin);

  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.includes(origin)) {
      return Response.json({ error: "Origin not allowed." }, { status: 403, headers });
    }
    return new Response("ok", { headers });
  }

  if (origin && !allowedOrigins.includes(origin)) {
    return Response.json({ error: "Origin not allowed." }, { status: 403, headers });
  }

  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed." }, { status: 405, headers });
  }

  try {
    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return Response.json({ error: "Authentication required." }, { status: 401, headers });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailPassword = Deno.env.get("GMAIL_APP_PASSWORD");

    if (!supabaseUrl || !anonKey || !gmailUser || !gmailPassword) {
      console.error("Email function configuration is incomplete.");
      return Response.json({ error: "Email service is not configured." }, { status: 500, headers });
    }

    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      return Response.json({ error: "Invalid or expired session." }, { status: 401, headers });
    }

    const { data: isAdmin, error: adminError } = await supabase.rpc("is_siechem_admin");

    if (adminError || isAdmin !== true) {
      return Response.json({ error: "Administrator access required." }, { status: 403, headers });
    }

    const rawBody = await req.text();

    if (new TextEncoder().encode(rawBody).length > 12_000_000) {
      return Response.json({ error: "Quotation attachment is too large." }, { status: 413, headers });
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json({ error: "Invalid JSON request." }, { status: 400, headers });
    }

    if (
      !body ||
      typeof body !== "object" ||
      !("enquiryId" in body) ||
      !("pdfBase64" in body) ||
      typeof body.enquiryId !== "string" ||
      typeof body.pdfBase64 !== "string"
    ) {
      return Response.json({ error: "Invalid quotation details." }, { status: 400, headers });
    }

    const { enquiryId, pdfBase64 } = body;

    if (
      !/^[0-9a-f-]{36}$/i.test(enquiryId) ||
      pdfBase64.length < 1 ||
      pdfBase64.length > 11_000_000 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(pdfBase64)
    ) {
      return Response.json({ error: "Invalid enquiry ID or PDF attachment." }, { status: 400, headers });
    }

    const { data: enquiry, error: enquiryError } = await supabase
      .from("enquiries")
      .select("id, name, email, product")
      .eq("id", enquiryId)
      .single();

    if (enquiryError || !enquiry?.email) {
      return Response.json({ error: "Enquiry or customer email not found." }, { status: 404, headers });
    }

    let pdfBytes: Uint8Array;

    try {
      const binary = atob(pdfBase64);
      pdfBytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    } catch {
      return Response.json({ error: "Invalid PDF attachment." }, { status: 400, headers });
    }

    if (new TextDecoder().decode(pdfBytes.slice(0, 5)) !== "%PDF-") {
      return Response.json({ error: "The attachment is not a valid PDF." }, { status: 400, headers });
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPassword,
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    });

    await transporter.sendMail({
      from: `"Siechem Technologies" <${gmailUser}>`,
      to: enquiry.email,
      subject: "Sales Quotation - Siechem Technologies",
      text: `Dear ${enquiry.name || "Customer"},

Please find attached the sales quotation for your enquiry.

Product: ${enquiry.product || "As discussed"}

Thank you for considering Siechem Technologies.

Regards,
Sales Team
Siechem Technologies`,
      attachments: [
        {
          filename: `Siechem-Quotation-${enquiry.id}.pdf`,
          content: pdfBytes,
          contentType: "application/pdf",
        },
      ],
    });

    const { error: updateError } = await supabase
      .from("enquiries")
      .update({ status: "Quoted" })
      .eq("id", enquiryId);

    if (updateError) {
      console.error("Email sent, but enquiry status update failed:", updateError);
      return Response.json({
        success: true,
        warning: "Email sent, but the enquiry status could not be updated. Please check the dashboard.",
      }, { headers });
    }

    return Response.json({ success: true, message: "Quotation emailed successfully." }, { headers });
  } catch (error) {
    console.error("Quotation email error:", error);
    return Response.json({ error: "Unable to send quotation email." }, { status: 500, headers });
  }
});
