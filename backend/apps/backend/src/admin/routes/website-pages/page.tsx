import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { request, WebsitePagePanel } from "../../components/website-page"

type Products = { products: { id: string; title: string; updated_at: string }[] }

/** Products → Website pages: every product's page form in one place. */
const WebsitePages = () => {
  const { data, error } = useQuery({
    queryKey: ["website-pages"],
    queryFn: () => request<Products>("/admin/products?fields=id,title,updated_at&limit=100&order=created_at"),
  })

  return (
    <div className="flex flex-col gap-y-3">
      <div className="px-2 py-3">
        <Heading level="h1">Website pages</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          {error ? (error as Error).message : "Choose a product to change what its page on the website says. Changes show in about a minute."}
        </Text>
      </div>
      {data?.products.map((product) => <WebsitePagePanel key={product.id} data={product} heading={product.title} />)}
    </div>
  )
}

export const config = defineRouteConfig({ label: "Website pages", nested: "/products" })

export default WebsitePages
