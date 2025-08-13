import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest, NextResponse } from "next/server";
import { createOrUpdateUser } from "@/actions/user";

export async function POST(req: NextRequest) {
  try {
    // Verify the webhook using Clerk's built-in function
    console.log("Webhook called");

    const evt = await verifyWebhook(req);

    const eventType = evt.type;

    // Handle user creation and updates
    if (eventType === "user.created" || eventType === "user.updated") {
      const { id, email_addresses, first_name, last_name } = evt.data;

      // Ensure we have the required data
      if (!id || !email_addresses || !email_addresses[0]) {
        console.error("Missing required user data in webhook payload");
        return new Response("Missing required user data", { status: 400 });
      }

      try {
        await createOrUpdateUser({
          clerkId: id,
          email: email_addresses[0].email_address,
          firstName: first_name || undefined,
          lastName: last_name || undefined,
        });

        console.log(`Successfully processed ${eventType} for user ${id}`);
      } catch (userError) {
        console.error(`Error processing user ${eventType}:`, userError);
        return new Response("Error processing user data", { status: 500 });
      }
    }

    return NextResponse.json({
      message: "Webhook processed successfully",
      eventType,
      userId: evt.data.id,
    });
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error verifying webhook", { status: 400 });
  }
}
