import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: Request) {
	let body: any = {};
	try { body = await request.json(); } catch {}
	const uid = String(body?.uid || "demo_user");
	cookies().set("uid", uid, { httpOnly: true, sameSite: "lax", path: "/" });
	return NextResponse.json({ ok: true, uid });
}


