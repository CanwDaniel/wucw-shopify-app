export async function loader() {
  return {
    ok: true,
    message: "Hello from the API",
  };
}

export async function action({ request }: any) {
  const method = request.method;

  switch (method) {
    case "POST":
      return {
        ok: true,
        message: "Hello POST",
        method: "POST",
      };
    case "PATCH":
      return {
        ok: true,
        message: "Hello PATCH",
        method: "PATCH",
      };
    default:
      return new Response('Method Not Allowed', { status: 405 });
  }
}
