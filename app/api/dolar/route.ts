import { NextResponse } from "next/server";

export const revalidate = 300; // revalida cada 5 minutos

export async function GET() {
  try {
    const res = await fetch("https://dolarapi.com/v1/dolares/blue", {
      next: { revalidate: 300 },
    });

    if (!res.ok) throw new Error("Error fetching DolarApi");

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "No se pudo obtener la cotización del dólar" },
      { status: 503 }
    );
  }
}
