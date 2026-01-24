import db from "../db.server";
import { cors } from 'remix-utils/cors';

export async function loader({ request }: any) {
  const url = new URL(request.url);
  const customerId = url.searchParams.get("customerId");
  const productId = url.searchParams.get("productId");
  const shop = url.searchParams.get("shop");

  if(!customerId || !shop || !productId) {
    return new Response(JSON.stringify({
      message: 'Missing data. Required data: customerId, productId, shop',
      method: 'GET'
    }));
  }

  const wishlistData = await db.wishlist.findMany({
    where: {
      customerId,
      shop,
      productId
    }
  });

  const successData = {
    ok: true,
    message: "Success",
    data: wishlistData
  }
  
  const data = new Response(JSON.stringify(successData), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
  
  return cors(request, data);
}

export async function action({ request }: any) {
  const method = request.method;
  let data = await request.formData();
  data = Object.fromEntries(data);
  const customerId = data.customerId;
  const productId = data.productId;
  const shop = data.shop;
  const email = data.email;
  const _action = data._action;

  if (!customerId || !productId || !shop || !_action  || !email) {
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
          email,
          shop,
        }
      });
      const successData = { message: "Wishlist created", method: 'POST', wishlist, status: 200 };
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
          productId: productId,
          email: email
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
