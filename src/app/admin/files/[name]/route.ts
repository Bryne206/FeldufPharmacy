import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { CONTENT_TYPES, STORAGE_DIR } from "@/lib/storage";

// Prescriptions are private: only a signed-in admin can open them.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const { name } = await params;
  // Only plain "<uuid>.<ext>" names; blocks path traversal.
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/.test(name)) {
    return new NextResponse("Not found", { status: 404 });
  }
  try {
    const file = await readFile(path.join(STORAGE_DIR, "prescriptions", name));
    const ext = name.split(".").pop() as string;
    return new NextResponse(file, {
      headers: {
        "Content-Type": CONTENT_TYPES[ext],
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
