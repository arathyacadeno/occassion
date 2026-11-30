import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import {
  sendEmail,
  sendCustomerRegistrationEmail,
  sendCustomerOrderConfirmationEmail,
  sendCustomerPaymentConfirmationEmail,
  sendAdminNewOrderNotification,
  sendAdminPaymentNotification,
  sendContactNotification,
  getResendClient,
  getSenderEmail,
  STORE_SUPPORT_EMAIL,
} from "@/lib/email";

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    // Allow admin access or local development test access
    if (auth && auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const recipient = (body.to || body.email || STORE_SUPPORT_EMAIL).trim();
    const type = (body.type || "custom").toLowerCase();

    const resend = getResendClient();
    const sender = getSenderEmail();

    if (!recipient || !recipient.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid recipient email" },
        { status: 400 }
      );
    }

    let result: { success: boolean; messageId?: string; error?: string };

    switch (type) {
      case "welcome":
      case "registration":
        result = await sendCustomerRegistrationEmail({
          name: body.name || "Test Customer",
          email: recipient,
        });
        break;

      case "order_confirmation":
        result = await sendCustomerOrderConfirmationEmail({
          orderId: "OCC-TEST-" + Date.now().toString(36).toUpperCase(),
          customerName: body.name || "Test Customer",
          customerEmail: recipient,
          customerPhone: "+91 98765 43210",
          items: [
            {
              name: "Stately Pink Gladiolus Bouquet",
              quantity: 1,
              price: 1800,
              subtotal: 1800,
            },
            {
              name: "Pure White Rose Majesty Basket",
              quantity: 1,
              price: 1999,
              subtotal: 1999,
            },
          ],
          subtotal: 3799,
          deliveryCharge: 0,
          discount: 200,
          finalAmount: 3599,
          paymentMethod: "Razorpay Online",
          paymentStatus: "paid",
          deliveryAddress: {
            receiverName: body.name || "Test Recipient",
            receiverMobile: "+91 98765 43210",
            houseBuilding: "Villa 4B, Hill View Residency",
            street: "Kannur Road",
            city: "Kozhikode (Calicut)",
            pinCode: "673001",
            deliveryDate: "Tomorrow",
            deliveryTime: "Morning (09:00 AM - 12:00 PM)",
          },
          notes: "Please pack with extra pink ribbon.",
        });
        break;

      case "payment_confirmation":
        result = await sendCustomerPaymentConfirmationEmail({
          orderId: "OCC-TEST-" + Date.now().toString(36).toUpperCase(),
          customerName: body.name || "Test Customer",
          customerEmail: recipient,
          amount: 3599,
          paymentId: "pay_test_" + Math.random().toString(36).substring(2, 10),
          paymentMethod: "Razorpay Online (UPI)",
        });
        break;

      case "admin_order_alert":
        result = await sendAdminNewOrderNotification({
          orderId: "OCC-TEST-" + Date.now().toString(36).toUpperCase(),
          customerName: body.name || "Test Customer",
          customerEmail: recipient,
          customerPhone: "+91 98765 43210",
          items: [
            {
              name: "Tropical Heliconia Cascade Bouquet",
              quantity: 1,
              price: 1500,
              subtotal: 1500,
            },
          ],
          subtotal: 1500,
          deliveryCharge: 150,
          finalAmount: 1650,
          paymentMethod: "Cash on Delivery (COD)",
          paymentStatus: "pending",
          deliveryAddress: {
            receiverName: "Recipient Name",
            receiverMobile: "+91 86064 64700",
            houseBuilding: "Rose Garden Apt, Flat 2A",
            street: "Mavoor Road",
            city: "Kozhikode",
            pinCode: "673004",
            deliveryDate: "Today",
            deliveryTime: "Evening Slot",
          },
        });
        break;

      case "admin_payment_alert":
        result = await sendAdminPaymentNotification({
          orderId: "OCC-TEST-" + Date.now().toString(36).toUpperCase(),
          customerName: body.name || "Test Customer",
          amount: 1650,
          paymentId: "pay_test_" + Math.random().toString(36).substring(2, 10),
          paymentMethod: "Razorpay Online",
        });
        break;

      case "contact":
        result = await sendContactNotification({
          name: body.name || "Test Inquirer",
          email: recipient,
          phone: "+91 98765 43210",
          subject: "Wedding Floral Stage Decoration Inquiry",
          message: "Hello Occasions, I would like to inquire about wedding stage floral decoration pricing.",
        });
        break;

      case "custom":
      default:
        result = await sendEmail({
          to: recipient,
          subject: body.subject || "Occasions Email Integration Test",
          html: `
            <div style="font-family: sans-serif; padding: 20px; background: #fff; border: 1px solid #fce7f3; border-radius: 12px;">
              <h2 style="color: #be185d;">Occasions Resend Email Test</h2>
              <p>This is a test message confirming your Resend email service integration is active.</p>
              <ul>
                <li><strong>Provider:</strong> ${resend ? "Resend SDK" : "SMTP Transporter"}</li>
                <li><strong>Sender:</strong> ${sender}</li>
                <li><strong>Timestamp:</strong> ${new Date().toISOString()}</li>
              </ul>
            </div>
          `,
        });
        break;
    }

    return NextResponse.json({
      success: result.success,
      messageId: result.messageId,
      error: result.error,
      provider: resend ? "Resend Official SDK" : "SMTP Transporter",
      sender,
      recipient,
      type,
    });
  } catch (err: any) {
    console.error("Test email API error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to test email sending" },
      { status: 500 }
    );
  }
}
