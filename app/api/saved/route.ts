import { NextRequest, NextResponse } from "next/server";
import { savedService } from "@/services";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cargoId, shipId } = body;

    if (!cargoId && !shipId) {
      return NextResponse.json(
        { error: "cargoId or shipId is required" },
        { status: 400 }
      );
    }

    // Save using service
    let data;
    if (cargoId) {
      // Check if already saved
      const isSaved = await savedService.isCargoSaved(cargoId);
      if (isSaved) {
        return NextResponse.json({ alreadySaved: true });
      }
      data = await savedService.saveCargo(cargoId);
    } else if (shipId) {
      // Check if already saved
      const isSaved = await savedService.isShipSaved(shipId);
      if (isSaved) {
        return NextResponse.json({ alreadySaved: true });
      }
      data = await savedService.saveShip(shipId);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error saving:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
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

    // Unsave using service
    if (cargoId) {
      await savedService.unsaveCargo(cargoId);
    } else if (shipId) {
      await savedService.unsaveShip(shipId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting saved:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const items = await savedService.getSavedItems();
    return NextResponse.json(items);
  } catch (error) {
    console.error("Error fetching saved:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

