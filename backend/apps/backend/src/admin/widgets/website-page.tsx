import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminProduct, DetailWidgetProps } from "@medusajs/framework/types"
import { WebsitePagePanel } from "../components/website-page"

const WebsitePageWidget = ({ data }: DetailWidgetProps<AdminProduct>) => <WebsitePagePanel data={data} />

export const config = defineWidgetConfig({ zone: "product.details.before" })

export default WebsitePageWidget
