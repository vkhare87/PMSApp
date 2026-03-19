import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

const BUCKET_NAME = "annexures";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const annexures = await prisma.annexure.findMany({
    where: { reportId },
    orderBy: { uploadedAt: "desc" },
  });

  // Generate signed URLs for each annexure
  const annexuresWithUrls = await Promise.all(
    annexures.map(async (a) => {
      const { data } = await getSupabaseAdmin().storage
        .from(BUCKET_NAME)
        .createSignedUrl(a.filePath, 3600);
      return { ...a, url: data?.signedUrl || null };
    })
  );

  return NextResponse.json(annexuresWithUrls);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const report = await prisma.report.findUnique({ where: { id: reportId } });
    if (!report || report.scientistId !== (session.user as any).id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (report.status !== "DRAFT") {
      return NextResponse.json({ error: "Report is not in draft status" }, { status: 400 });
    }

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const results = [];
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const filePath = `${reportId}/${Date.now()}-${file.name}`;

      const { error: uploadError } = await getSupabaseAdmin().storage
        .from(BUCKET_NAME)
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        continue;
      }

      const annexure = await prisma.annexure.create({
        data: {
          reportId,
          fileName: file.name,
          filePath,
          fileSize: file.size,
          mimeType: file.type,
        },
      });
      results.push(annexure);
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Annexure upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  const { reportId } = await params;
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { annexureId } = await request.json();

    const annexure = await prisma.annexure.findUnique({ where: { id: annexureId } });
    if (!annexure || annexure.reportId !== reportId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Delete from Supabase Storage
    await getSupabaseAdmin().storage.from(BUCKET_NAME).remove([annexure.filePath]);

    // Delete from database
    await prisma.annexure.delete({ where: { id: annexureId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Annexure delete error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
