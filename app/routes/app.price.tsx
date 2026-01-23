import {
  Page,
  Box,
  Button,
  Card,
  CalloutCard,
  Text,
  Grid,
  Divider,
  BlockStack,
  ExceptionList,
} from "@shopify/polaris";
// Polaris 的 Link 组件在底层渲染的是标准的 HTML <a> 标签。
// 在 Shopify 嵌入式应用中，点击 <a> 标签会触发浏览器的 整页刷新 （Document Reload）

import { MobileIcon } from "@shopify/polaris-icons";
import { LoaderFunctionArgs } from "@remix-run/node";
import { authenticate, MONTHLY_PLAN } from "../shopify.server";
// 使用 React Router 提供的 Link 组件（ import { Link } from "react-router" ）来实现 客户端路由跳转（Client-side Navigation） 。
// 这样跳转时，Remix/React Router 会发起 fetch 请求来加载新页面的数据，
// 而 App Bridge 能够拦截这些 fetch 请求并自动附带上 Session Token，后端就能成功验证身份并返回支付跳转链接了。
import { useLoaderData, Link, useNavigate } from "react-router";
import { TitleBar } from "@shopify/app-bridge-react";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  
  try {
    const billingCheck = await billing.require({
      plans: [MONTHLY_PLAN],
      isTest: true,
      onFailure: () => {
        throw new Error("No active plan");
      },
    });
    const subscription = billingCheck.appSubscriptions[0];
    // 在 React Router v7（以及 Remix）中，推荐直接返回普通对象，框架会自动将其序列化为 JSON 响应。
    return { billingCheck, plan: subscription };
  } catch (error: any) {
    if (error.message == "No active plan") {
      // 在 React Router v7（以及 Remix）中，推荐直接返回普通对象，框架会自动将其序列化为 JSON 响应。
      return { billing, plan: { name: "Free" } };
    }

    throw error;
  }
};

let planData = [
  {
    title: "Free",
    description: "Free plan",
    price: "0",
    action: "Upgrade to pro",
    name: 'Free',
    url: "/app/upgrade",
    features: [
      "100 wishlist per day",
      "500 Products",
      "Basic customization",
      "Free support",
    ],
  },
  {
    title: "Pro",
    description: "Pro plan",
    price: "10",
    action: "Upgrade to pro",
    name: 'Monthly subscription',
    url: "/app/upgrade",
    features: [
      "10000 wishlist per day",
      "10000 Products",
      "Advanced customization",
      "Priority support",
    ],
  },
];

export default function PricingPage() {
  const { plan } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  return (
    <Page>
      <TitleBar title="Price" />
      <CalloutCard
        title="Change your plan"
        illustration=""
        primaryAction={{
          content: "Cancel Plan",
          onAction: () => navigate("/app/cancel"),
        }}
      >
        <p>Upgrade to pro plan to unlock all features.</p>
      </CalloutCard>

      <div style={{ margin: "0.5rem 0" }}>
        <Divider />
      </div>

      <Grid>
        {planData.map((plan_item, index) => (
          <Grid.Cell
            key={index}
            columnSpan={{ xs: 6, sm: 3, md: 3, lg: 6, xl: 6 }}
          >
            <Card background={ plan_item.name === plan.name ? 'bg-surface-success' : 'bg-surface' }>
              <Box padding="400">
                <Text as="h3" variant="headingMd">
                  {plan_item.title}
                </Text>
                <Text as="p" variant="bodyMd">
                  {plan_item.description}
                  <br />
                  <Text as="span" variant="headingLg" fontWeight="bold">
                    {plan_item.price === "0" ? "Free" : "$" + plan_item.price}
                  </Text>
                </Text>

                <div style={{ margin: "0.5rem 0" }}>
                  <Divider />
                </div>

                <BlockStack gap={"100"}>
                  {plan_item.features.map((feature, index) => (
                    <ExceptionList
                      key={index}
                      items={[
                        {
                          icon: MobileIcon,
                          description: feature,
                        },
                      ]}
                    />
                  ))}
                </BlockStack>

                <div style={{ margin: "0.5rem 0" }}>
                  <Divider />
                </div>

                <Link to={plan_item.url}>
                  <Button>
                    {plan_item.action}
                  </Button>
                </Link>
              </Box>
            </Card>
          </Grid.Cell>
        ))}
      </Grid>
    </Page>
  );
}
