import { LoaderFunctionArgs, redirect } from "@remix-run/node";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing, session } = await authenticate.admin(request);
  const { shop } = session;
  const myShop = shop.replace('.myshopify.com', '');
  await billing.require({
    plans: [MONTHLY_PLAN],
    onFailure: async () => billing.request({
      plan: MONTHLY_PLAN,
      isTest: true,
      // returnUrl: 'https://admin.shopify.com/store/my-store/apps/my-app/billing-page',
      returnUrl: `https://admin.shopify.com/store/${myShop}/apps/app-node-remix/price`,
    }),
  });

  redirect('/app/price');

  // App logic
};