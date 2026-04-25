import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { CalendarDays, Clock } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

const statusLabels: Record<string, { label: string; color: string }> = {
    pending: { label: 'Na čekanju', color: 'bg-orange-100 text-orange-700' },
    confirmed: { label: 'Potvrđen', color: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Otkazan', color: 'bg-red-100 text-red-700' },
}

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    const { data: patient } = await supabase
        .from('patients')
        .select('*')
        .eq('profile_id', user!.id)
        .single()

    const { data: termini } = await supabase
        .from('appointments')
        .select(`
      *,
      dentists (full_name),
      services (name, duration_minutes)
    `)
        .eq('patient_id', patient?.id)
        .order('starts_at', { ascending: true })

    const today = new Date()
    const nadolazeci = termini?.filter(t =>
        new Date(t.starts_at) >= today && t.status !== 'cancelled'
    ) ?? []

    const prosli = termini?.filter(t =>
        new Date(t.starts_at) < today || t.status === 'cancelled'
    ) ?? []

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Dobro došli, {patient?.full_name?.split(' ')[0]}! 👋
                </h1>
                <p className="text-slate-500 mt-1">Pregled vaših termina</p>
            </div>

            <Link href="/dashboard/rezervacija">
                <Button className="w-full sm:w-auto">
                    <CalendarDays size={18} className="mr-2" />
                    Rezerviši novi termin
                </Button>
            </Link>

            {/* Nadolazeci termini */}
            <div className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-700">Nadolazeći termini</h2>
                {nadolazeci.length > 0 ? (
                    nadolazeci.map((t) => {
                        const status = statusLabels[t.status] ?? statusLabels.pending
                        const date = new Date(t.starts_at)
                        const canCancel = new Date(t.starts_at) > new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)

                        return (
                            <Card key={t.id}>
                                <CardContent className="flex items-center gap-4 py-4">
                                    <div className="bg-blue-100 text-blue-700 rounded-lg p-3 text-center min-w-[60px]">
                                        <p className="text-lg font-bold leading-none">{date.getDate()}</p>
                                        <p className="text-xs mt-1">
                                            {date.toLocaleDateString('bs-BA', { month: 'short' })}
                                        </p>
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-slate-800">{t.services?.name}</p>
                                        <p className="text-sm text-slate-500">Dr. {t.dentists?.full_name}</p>
                                        <p className="text-sm text-slate-400 flex items-center gap-1 mt-0.5">
                                            <Clock size={12} />
                                            {date.toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}
                                            {' '}· {t.services?.duration_minutes} min
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
                                            {status.label}
                                        </span>
                                        {canCancel && (
                                            <Link href={`/dashboard/otkazivanje/${t.id}`}>
                                                <span className="text-xs text-red-500 hover:underline cursor-pointer">
                                                    Otkaži
                                                </span>
                                            </Link>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-slate-200">
                        <div className="bg-slate-100 rounded-full p-5 mb-3">
                            <CalendarDays size={32} className="text-slate-400" />
                        </div>
                        <p className="text-slate-600 font-medium">Nemate nadolazećih termina</p>
                        <p className="text-slate-400 text-sm mt-1">Rezervišite termin klikom na dugme iznad</p>
                    </div>
                )}
            </div>

            {/* Prosli termini */}
            {prosli.length > 0 && (
                <div className="space-y-3">
                    <h2 className="text-lg font-semibold text-slate-400">Prošli termini</h2>
                    <div className="opacity-60 space-y-3">
                        {prosli.map((t) => {
                            const status = statusLabels[t.status] ?? statusLabels.pending
                            const date = new Date(t.starts_at)
                            return (
                                <Card key={t.id}>
                                    <CardContent className="flex items-center gap-4 py-4">
                                        <div className="bg-slate-100 text-slate-500 rounded-lg p-3 text-center min-w-[60px]">
                                            <p className="text-lg font-bold leading-none">{date.getDate()}</p>
                                            <p className="text-xs mt-1">
                                                {date.toLocaleDateString('bs-BA', { month: 'short' })}
                                            </p>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-slate-700">{t.services?.name}</p>
                                            <p className="text-sm text-slate-500">Dr. {t.dentists?.full_name}</p>
                                        </div>
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
                                            {status.label}
                                        </span>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}