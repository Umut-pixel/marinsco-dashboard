import { NextRequest, NextResponse } from "next/server";
import { savedService } from "@/services";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cargoId = searchParams.get("cargoId");
    const shipId = searchParams.get("shipId");

    if (!cargoId && !shipId) {
      return NextResponse.json(
        { error: "cargoId or shipId is required" },
        { status: 400 }
      );
    }

    let isSaved = false;
    if (cargoId) {
      isSaved = await savedService.isCargoSaved(cargoId);
    } else if (shipId) {
      isSaved = await savedService.isShipSaved(shipId);
    }

    return NextResponse.json({ isSaved });
  } catch (error) {
    console.error("Error checking saved status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

