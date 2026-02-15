import { simpleParser } from "mailparser";
import sanitizeHtml from "sanitize-html";
import fs from "fs";
import path from "path";

export async function buildEmlPreview(emlBuffer, baseName) {
  const parsed = await simpleParser(emlBuffer);

  const rawHtml = parsed.html || `<pre>${parsed.text || ""}</pre>`;

  const safeHtml = sanitizeHtml(rawHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img",
      "table",
      "tbody",
      "thead",
      "tr",
      "td",
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ["src", "alt"],
      table: ["border", "cellpadding", "cellspacing"],
    },
  });

  // Ensure upload folders exist
  const uploadDir = path.join(process.cwd(), "uploads");
  const attachmentDir = path.join(uploadDir, "attachments");

  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
  if (!fs.existsSync(attachmentDir)) fs.mkdirSync(attachmentDir);

  // ---------- Save preview HTML ----------
  const previewFileName = `${baseName}.preview.html`;
  const previewPath = path.join(uploadDir, previewFileName);

  fs.writeFileSync(previewPath, safeHtml);

  const previewUrl = `http://localhost:5000/uploads/${previewFileName}`;

  // ---------- Save attachments ----------
  const attachmentUrls = [];

  for (const att of parsed.attachments || []) {
    const attName = `${baseName}_${att.filename}`;
    const attPath = path.join(attachmentDir, attName);

    fs.writeFileSync(attPath, att.content);

    attachmentUrls.push({
      fileName: att.filename,
      url: `http://localhost:5000/uploads/attachments/${attName}`,
      size: att.size,
    });
  }

  return {
    previewUrl,
    attachmentUrls,
    meta: {
      subject: parsed.subject,
      from: parsed.from?.text,
      to: parsed.to?.text,
      date: parsed.date,
    },
  };
}

export default buildEmlPreview;