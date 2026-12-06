import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isAdminSession } from "@/lib/admin-passkeys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ownerRepo = () => process.env.GITHUB_REPOSITORY || "khizarusestate/Athelete-dept";
const mimeExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  if (!isAdminSession(request.headers.get("cookie") || "")) {
    return NextResponse.json({ error: "Admin session required" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
    }

    const extension = mimeExtensions[file.type];
    if (!extension) {
      return NextResponse.json({ error: "Only JPG, PNG, WEBP and GIF images are supported." }, { status: 415 });
    }
    if (file.size <= 0 || file.size > 3 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be larger than 0 bytes and no bigger than 3 MB." }, { status: 413 });
    }

    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      return NextResponse.json({ error: "Missing GITHUB_TOKEN environment variable." }, { status: 503 });
    }

    const filename = `${Date.now()}-${randomUUID()}.${extension}`;
    const path = `public/uploads/${filename}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const response = await fetch(`https://api.github.com/repos/${ownerRepo()}/contents/${path}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `Upload product image ${filename}`,
        content: bytes.toString("base64"),
      }),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: result.message || "GitHub could not save the image. Check token Contents read/write permission." },
        { status: response.status === 401 || response.status === 403 ? 403 : 502 },
      );
    }

    const url = `https://raw.githubusercontent.com/${ownerRepo()}/main/${path}`;
    return NextResponse.json({ ok: true, url, path });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to upload image." },
      { status: 500 },
    );
  }
}
