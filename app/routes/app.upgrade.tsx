import { LoaderFunctionArgs } from "@remix-run/node";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";
import { redirect } from "@remix-run/node"; // 确认是从 node 导入

export const loader = async ({ request }: LoaderFunctionArgs) => {
  console.log("1. 进入 Loader");
  
  const { billing, session } = await authenticate.admin(request);
  console.log("2. 身份验证成功:", session.shop);

  const { shop } = session;
  let myShop = shop.replace('.myshopify.com', '');
  const APP_NAME = process.env.APP_NAME || 'app-node-remix'; // 确保这个和后台一致

  await billing.require({
    plans: [MONTHLY_PLAN],
    isTest: true,
    onFailure: async () => {
      console.log("3. 未付费，抛出收款请求...");
      // 这里会直接抛出一个 Response，触发前端 App Bridge 跳转
      return billing.request({
        plan: MONTHLY_PLAN,
        isTest: true,
        returnUrl: `https://admin.shopify.com/store/${myShop}/apps/${APP_NAME}/app/price`,
      });
    },
  });

  console.log("4. 已付费，跳转至 price 页面");
  return redirect('/app/price');
};