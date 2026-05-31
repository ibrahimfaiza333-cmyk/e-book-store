// src/components/checkout/PaymentMethodSelector.tsx
import { Banknote, Building2 } from "lucide-react"
import type { PaymentMethod } from "../../types"
import BankDepositInfo from "./BankDeposit"

interface PaymentOption {
    id:          PaymentMethod
    label:       string
    description: string
    icon:        React.ReactNode
}

const PAYMENT_OPTIONS: PaymentOption[] = [
    {
        id:          "cod",
        label:       "Cash on Delivery (COD)",
        description: "Pay when you receive your order",
        icon:        <Banknote size={20} className="text-green-500" />
    },
    {
        id:          "bank_deposit",
        label:       "Bank Deposit",
        description: "Transfer to our bank account",
        icon:        <Building2 size={20} className="text-blue-500" />
    }
]

interface Props {
    selected: PaymentMethod
    onChange: (method: PaymentMethod) => void
}

const PaymentMethodSelector = ({ selected, onChange }: Props) => {
    return (
        <div className="bg-white rounded-2xl border p-6"
            style={{ borderColor: "var(--border)" }}
        >
            {/* Header */}
            <div className="mb-4">
                <h2 className="font-bold text-gray-800 text-base">
                    Payment
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                    All transactions are secure and encrypted.
                </p>
            </div>

            {/* Options */}
            <div className="flex flex-col gap-3">
                {PAYMENT_OPTIONS.map(option => {
                    const isSelected = selected === option.id

                    return (
                        <div key={option.id}>
                            {/* Radio Card */}
                            <label
                                className={`
                                    flex items-center gap-3 p-4 rounded-xl
                                    border-2 cursor-pointer transition-all
                                    ${isSelected
                                        ? "border-orange-500 bg-orange-50"
                                        : "border-gray-200 hover:border-orange-300 bg-white"
                                    }
                                `}
                            >
                                {/* Radio Input */}
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value={option.id}
                                    checked={isSelected}
                                    onChange={() => onChange(option.id)}
                                    className="accent-orange-500 w-4 h-4"
                                />

                                {/* Icon */}
                                <div className={`
                                    w-9 h-9 rounded-full flex items-center justify-center
                                    ${isSelected ? "bg-white" : "bg-gray-50"}
                                `}>
                                    {option.icon}
                                </div>

                                {/* Text */}
                                <div>
                                    <p className="text-sm font-medium text-gray-800">
                                        {option.label}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {option.description}
                                    </p>
                                </div>
                            </label>

                            {/* Bank Info - Only when bank_deposit selected */}
                            {isSelected && option.id === "bank_deposit" && (
                                <BankDepositInfo />
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default PaymentMethodSelector