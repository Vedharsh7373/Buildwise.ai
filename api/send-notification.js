
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  const {
    MAILERSEND_API_TOKEN,
    MAILERSEND_FROM_EMAIL
  } = process.env;

  if (!MAILERSEND_API_TOKEN || !MAILERSEND_FROM_EMAIL) {
    return res.status(500).json({
      success: false,
      message: "MailerSend environment variables are missing."
    });
  }

  const { recipient, eventTitle, details } = req.body || {};

  if (!recipient || !eventTitle) {
    return res.status(400).json({
      success: false,
      message: "Recipient and event title are required."
    });
  }

  const escapeHtml = (value) =>
    String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  try {
    const response = await fetch(
      "https://api.mailersend.com/v1/email",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${MAILERSEND_API_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: {
            email: MAILERSEND_FROM_EMAIL,
            name: "BuildWise AI"
          },
          to: [{ email: recipient }],
          subject: `BuildWise AI: ${eventTitle}`,
          text: `${eventTitle}\n\n${details || "An important update was made to your project."}`,
          html: `
            <div style="font-family:Arial,sans-serif;padding:24px">
              <h2 style="color:#2563eb">BuildWise AI</h2>
              <h3>${escapeHtml(eventTitle)}</h3>
              <p>${escapeHtml(details || "An important update was made to your project.")}</p>
              <hr>
              <small>This is an automated notification from BuildWise AI.</small>
            </div>
          `
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("MailerSend error:", error);

      return res.status(502).json({
        success: false,
        message: "Email delivery failed."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification sent."
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to send notification."
    });
  }
}
