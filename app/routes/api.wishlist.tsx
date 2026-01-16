import db from "../db.server";
import { cors } from 'remix-utils/cors';

export async function loader({ request }: any) {
  const data = { ok: true, message: "Hello from the API" };
  const response = new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });
  return cors(request, response);
}

export async function action({ request }: any) {
  const method = request.method;
  let data = await request.formData();
  data = Object.fromEntries(data);
  const customerId = data.customerId;
  const productId = data.productId;
  const shop = data.shop;
  const _action = data._action;

  if (!customerId || !productId || !shop || !_action) {
    const errorData = { message: "Missing required fields", method: _action };
    const response = new Response(JSON.stringify(errorData), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
    return cors(request, response);
  }

  switch (_action) {
    case "CREATE":
      const wishlist = await db.wishlist.create({
        data: {
          customerId,
          productId,
          shop,
        }
      });
      const successData = { message: "Wishlist created", method: 'POST', wishlist };
      const sucResponse = new Response(JSON.stringify(successData), {
        headers: { "Content-Type": "application/json" },
      });
      return cors(request, sucResponse);

    case "PATCH":
      const patchData = { ok: true, message: "Hello PATCH", method: "PATCH" };
      const patchResponse = new Response(JSON.stringify(patchData), {
        headers: { "Content-Type": "application/json" },
      });
      return cors(request, patchResponse);

    case "DELETE":
      await db.wishlist.deleteMany({
        where: {
          customerId: customerId,
          shop: shop,
          productId: productId
        }
      });

      const delResponse = new Response(JSON.stringify({ ok: true, message: "Product removed from your wishlist", method: "DELETE" }), {
        headers: { "Content-Type": "application/json" },
      });

      return cors(request, delResponse);
    default:
      const errorResponse = new Response('Method Not Allowed', { status: 405 });
      return cors(request, errorResponse);
  }
}
