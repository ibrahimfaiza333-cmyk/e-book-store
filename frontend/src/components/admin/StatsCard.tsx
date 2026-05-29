// src/components/admin/StatsCard.tsx
interface Props {
    title:   string
    value:   string | number
    icon:    React.ReactNode
    color:   string
    sub?:    string
}

const StatsCard = ({ title, value, icon, color, sub }: Props) => {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-0.5">{value}</p>
                {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
            </div>
        </div>
    )
}

export default StatsCard