import { NextResponse } from "next/server";
export function GET() { return NextResponse.json({ service: "janaseva-ai", status: "ok" }); }
