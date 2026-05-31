import { Link } from "react-router-dom"
import { ChevronRight, AlertTriangle, Phone, Banknote, Truck } from "lucide-react"
import type { Order } from "../../types/index"
import { BANK_DETAILS } from "../../utils/constants"

// ─── Types ───────────────────────────────────────────────────────────────────

type PaymentMethod = "cod" | "bank"

interface OrderCardProps {
    order: Order & { paymentMethod?: PaymentMethod | string }
    statusColors: Record<string, string>
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolveImageSrc(coverImage: string | undefined, fallback: string): string {
    if (!coverImage) return fallback
    return coverImage.startsWith("http") ? coverImage : `http://localhost:5000/${coverImage}`
}

const FALLBACK_IMAGE = "https://via.placeholder.com/50x65?text=Book"
const MAX_PREVIEW_IMAGES = 3

// ─── Sub-components ──────────────────────────────────────────────────────────

interface ItemsPreviewProps {
    items: Order["items"]
}

const ItemsPreview = ({ items }: ItemsPreviewProps) => {
    const visible = items.slice(0, MAX_PREVIEW_IMAGES)
    const overflow = items.length - MAX_PREVIEW_IMAGES

    return (
        <div className="flex gap-2" role="list" aria-label="Order items preview">
            {visible.map((item, i) => (
                <div
                    key={i}
                    role="listitem"
                    className="w-12 h-16 bg-gray-100 rounded-lg overflow-hidden ring-1 ring-black/5 shrink-0"
                >
                    <img
                        src={resolveImageSrc(item.coverImage, FALLBACK_IMAGE)}
                        alt={item.title ?? "Book cover"}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                            ;(e.target as HTMLImageElement).src = FALLBACK_IMAGE
                        }}
                    />
                </div>
            ))}
            {overflow > 0 && (
                <div
                    role="listitem"
                    aria-label={`${overflow} more items`}
                    className="w-12 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-medium text-gray-500 shrink-0"
                >
                    +{overflow}
                </div>
            )}
        </div>
    )
}

interface BankPaymentInstructionsProps {
    orderNumber: string | number
    finalAmount: number
}

const BankPaymentInstructions = ({ orderNumber, finalAmount }: BankPaymentInstructionsProps) => {
    const whatsappMessage = encodeURIComponent(
        `Hi, here is the payment screenshot for Order #${orderNumber}`
    )
    const whatsappHref = `https://wa.me/${BANK_DETAILS.whatsappNumber}?text=${whatsappMessage}`

    return (
        <div className="mt-4 pt-4 border-t border-dashed border-gray-200 flex flex-col gap-3">
            {/* Warning */}
            <div
                role="alert"
                className="flex items-start gap-2 bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-gray-700"
            >
                <AlertTriangle
                    size={15}
                    className="text-amber-500 shrink-0 mt-0.5"
                    aria-hidden="true"
                />
                <p>
                    Transfer{" "}
                    <strong className="text-gray-900">
                        Rs.&nbsp;{finalAmount.toLocaleString()}
                    </strong>{" "}
                    to the account below and send screenshot on WhatsApp to confirm your order.
                </p>
            </div>

            {/* Account + WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Bank details */}
                <dl className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-0.5">
                    <dt className="sr-only">Bank name</dt>
                    <dd className="font-bold text-gray-900 text-sm">{BANK_DETAILS.name}</dd>

                    <div className="flex gap-1 mt-1">
                        <dt className="text-gray-400 font-medium">Title:</dt>
                        <dd className="text-gray-700">{BANK_DETAILS.title}</dd>
                    </div>
                    <div className="flex gap-1">
                        <dt className="text-gray-400 font-medium">Account:</dt>
                        <dd className="text-gray-700 font-mono">{BANK_DETAILS.accountNumber}</dd>
                    </div>
                    {BANK_DETAILS.iban && (
                        <dd className="mt-1 text-[11px] font-mono text-gray-500 bg-white border rounded px-2 py-0.5 inline-block">
                            {BANK_DETAILS.iban}
                        </dd>
                    )}
                </dl>

                {/* WhatsApp CTA */}
                <div className="flex flex-col items-center justify-center gap-2 bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 text-center">
                    <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={[
                            "inline-flex items-center gap-1.5 bg-emerald-600 text-white",
                            "px-4 py-2 rounded-lg text-xs font-semibold",
                            "hover:bg-emerald-700 active:scale-95 transition-all shadow-sm",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1",
                        ].join(" ")}
                        aria-label="Send payment screenshot on WhatsApp"
                    >
                        <Phone size={13} fill="white" aria-hidden="true" />
                        Share Screenshot
                    </a>
                    {BANK_DETAILS.whatsappDisplay && (
                        <p className="text-[10px] text-gray-400 font-mono">
                            {BANK_DETAILS.whatsappDisplay}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const OrderCard = ({ order, statusColors }: OrderCardProps) => {
    const isBank = String(order.paymentMethod) === "bank"
    const isPendingBank = order.orderStatus === "pending" && isBank

    return (
        <article
            className="flex flex-col gap-3 bg-white rounded-2xl border p-5 hover:shadow-md transition-shadow"
            style={{ borderColor: "var(--border)" }}
            aria-label={`Order #${order.orderNumber}`}
        >
            {/* Clickable order summary */}
            <Link to={`/orders/${order._id}`} className="group block" aria-label={`View details for order #${order.orderNumber}`}>
                {/* Header row */}
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <p className="font-bold text-gray-900 text-sm">#{order.orderNumber}</p>
                        <time
                            dateTime={order.createdAt}
                            className="text-xs text-gray-500 mt-0.5 block"
                        >
                            {new Date(order.createdAt).toLocaleDateString("en-PK", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </time>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Payment method badge */}
                        <span
                            className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600"
                            aria-label={`Payment method: ${isBank ? "Bank Deposit" : "Cash on Delivery"}`}
                        >
                            {isBank ? (
                                <Banknote size={11} aria-hidden="true" />
                            ) : (
                                <Truck size={11} aria-hidden="true" />
                            )}
                            {isBank ? "Bank" : "COD"}
                        </span>

                        {/* Status badge */}
                        <span
                            className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${statusColors[order.orderStatus] ?? "bg-gray-100 text-gray-600"}`}
                            aria-label={`Status: ${order.orderStatus}`}
                        >
                            {order.orderStatus}
                        </span>

                        <ChevronRight
                            size={17}
                            className="text-gray-300 group-hover:text-orange-500 transition-colors"
                            aria-hidden="true"
                        />
                    </div>
                </div>

                {/* Images */}
                <div className="mb-3">
                    <ItemsPreview items={order.items} />
                </div>

                {/* Footer row */}
                <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">
                        {order.items.length}&nbsp;item{order.items.length !== 1 ? "s" : ""}
                    </span>
                    <span className="font-bold text-orange-500">
                        Rs.&nbsp;{order.finalAmount.toLocaleString()}
                    </span>
                </div>
            </Link>

            {/* Bank instructions — rendered outside <Link> to avoid nested <a> */}
            {isPendingBank && (
                <BankPaymentInstructions
                    orderNumber={order.orderNumber}
                    finalAmount={order.finalAmount}
                />
            )}
        </article>
    )
}

export default OrderCard