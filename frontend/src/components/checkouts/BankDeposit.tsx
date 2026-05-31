// src/components/checkout/BankDepositInfo.tsx
import { AlertTriangle, Building2 } from "lucide-react"

import { BANK_DETAILS } from "@/utils/constants"

const BankDepositInfo = () => {
    return (
        <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 p-4 flex flex-col gap-3">

            {/* Tax Note */}
            <p className="text-sm text-gray-700 font-medium">
                0% Tax on Bank Transfer 🏦
            </p>

            {/* Warning Note */}
            <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-xl p-3">
                <AlertTriangle
                    size={16}
                    className="text-yellow-500 shrink-0 mt-0.5"
                />
                <p className="text-xs text-gray-700 leading-relaxed">
                    <span className="font-medium">Note:</span> Kindly transfer
                    the amount to the bank account listed below and share the
                    screenshot of the transaction via WhatsApp (
                    <span className="font-semibold text-orange-600">
                        {BANK_DETAILS.whatsappNumber}
                    </span>
                    ). ⚠️
                </p>
            </div>

            {/* Bank Details */}
            <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 mb-1">
                    <Building2 size={16} className="text-blue-500" />
                    <span className="text-sm font-semibold text-gray-800">
                        Bank Transfer Details
                    </span>
                </div>

                {[
                    { label: "Bank",    value: BANK_DETAILS.name     },
                    { label: "Name",    value: BANK_DETAILS.title   },
                    { label: "Account", value: BANK_DETAILS.accountNumber },
                    { label: "IBAN",    value: BANK_DETAILS.iban          },
                ].map(({ label, value }) => (
                    <div key={label} className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500 w-16 shrink-0">
                            {label}:
                        </span>
                        <span className="font-medium text-gray-800 select-all">
                            {value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default BankDepositInfo