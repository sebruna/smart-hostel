import { TrendingUp,} from "lucide-react";


export  default function StatCard({title, value, icon: Icon, trend, color}){
        return(
            <div className="bg-white rounded-2xl p-5 border shadow-sm">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm text-gray-500">{title}</p>
                        <h3 className="text-2xl font-bold mt-1">{value}</h3>
                        { trend && (
                            <p className={`text-xs mt-2 flex items-center gap-1 ${trend.includes('+')? 'text-green-600' : 'text-red-500' }`}>
                                <TrendingUp className="w-3 h-3"/>{trend}
                            </p>
                        )}
                    </div>
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                        <Icon className='w-5 h-5'/>
                    </div>
                </div>
            </div>
        )
    }