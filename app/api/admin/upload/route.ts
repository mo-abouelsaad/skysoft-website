import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { queryOne } from "@/lib/db";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images are allowed" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be 4 MB or smaller" }, { status: 400 });

  const buf = Buffer.from(await file.arrayBuffer());
  const row = await queryOne<{ id: string }>(
    "INSERT INTO media (filename, mime_type, size_bytes, data) VALUES ($1, $2, $3, $4) RETURNING id",
    [file.name.slice(0, 200), file.type, file.size, buf]
  );
  return NextResponse.json({ url: `/api/media/${row!.id}` });
}
