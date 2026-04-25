import { createClient } from '@/lib/supabase/server'
import { CalendarDays, Users, Clock, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function AdminDashboardPage() {
    const supabase = await createClient()

    // Dohvati statistike
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const { count: totalPatients } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })

    const { count: todayAppointments } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .gte('starts_at', today.toISOString())
        .lt('starts_at', tomorrow.toISOString())

    const { count: pendingAppointments } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending')

    const { count: confirmedAppointments } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'confirmed')

    const stats = [
        {
            title: 'Ukupno pacijenata',
            value: totalPatients ?? 0,
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            title: 'Termini danas',
            value: todayAppointments ?? 0,
            icon: CalendarDays,
            color: 'text-purple-600',
            bg: 'bg-purple-50'
        },
        {
            title: 'Na čekanju',
            value: pendingAppointments ?? 0,
            icon: Clock,
            color: 'text-orange-600',
            bg: 'bg-orange-50'
        },
        {
            title: 'Potvrđeni',
            value: confirmedAppointments ?? 0,
            icon: CheckCircle,
            color: 'text-green-600',
            bg: 'bg-green-50'
        },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Dobro jutro! 👋</h1>
                <p className="text-slate-500 mt-1">Pregled stanja ordinacije</p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon
                    return (
                        <Card key={stat.title}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500">
                                    {stat.title}
                                </CardTitle>
                                <div className={`p-2 rounded-lg ${stat.bg}`}>
                                    <Icon size={18} className={stat.color} />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}