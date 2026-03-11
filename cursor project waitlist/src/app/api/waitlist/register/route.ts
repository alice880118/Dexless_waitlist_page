import { NextRequest, NextResponse } from "next/server";
import { findByCode, registerEmail } from "@/lib/waitlist-db";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { inputCode, userEmail } = body;

  if (!inputCode) {
    return NextResponse.json(
      { message: "Code is required" },
      { status: 400 }
    );
  }

  if (userEmail) {
    const result = registerEmail(inputCode, userEmail);
    if (result.success) {
      return NextResponse.json({
        message: result.message,
        role: result.role,
        savedEmail: userEmail,
      });
    }
    return NextResponse.json({ message: result.message }, { status: 400 });
  }

  const record = findByCode(inputCode);
  if (record) {
    return NextResponse.json({
      message: "Code valid",
      role: record.role,
      code: record.code,
    });
  }

  return NextResponse.json({ message: "Invalid Code" }, { status: 400 });
}
