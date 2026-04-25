import { createClient } from '@/lib/supabase/server'
import { CalendarDays } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const statusLabels: Record<string, { label: string; color: string }> = {
    pending: { label: 'Na čekanju', color: 'bg-orange-100 text-orange-700' },
    confirmed: { label: 'Potvrđen', color: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Otkazan', color: 'bg-red-100 text-red-700' },
}

export default async function TerminiPage() {
    const supabase = await createClient()

    const { data: termini } = await supabase
        .from('appointments')
        .select(`
      *,
      patients (full_name, phone),
      dentists (full_name),
      services (name, duration_minutes)
    `)
        .order('starts_at', { ascending: true })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const nadolazeci = termini?.filter(t => new Date(t.starts_at) >= today) ?? []
    const prosli = termini?.filter(t => new Date(t.starts_at) < today) ?? []

    const TerminCard = ({ t }: { t: typeof nadolazeci[0] }) => {
        const status = statusLabels[t.status] ?? statusLabels.pending
        const date = new Date(t.starts_at)

        return (
            <Card className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center gap-4 py-4">
                    <div className="bg-purple-100 text-purple-700 rounded-lg p-3 text-center min-w-[60px]">
                        <p className="text-lg font-bold leading-none">
                            {date.getDate()}
                        </p>
                        <p className="text-xs mt-1">
                            {date.toLocaleDateString('bs-BA', { month: 'short' })}
                        </p>
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold text-slate-800">
                            {t.patients?.full_name ?? 'Nepoznat pacijent'}
                        </p>
                        <p className="text-sm text-slate-500">
                            {t.services?.name ?? 'Usluga'} · Dr. {t.dentists?.full_name}
                        </p>
                        <p className="text-sm text-slate-400">
                            {date.toLocaleTimeString('bs-BA', { hour: '2-digit', minute: '2-digit' })}
                            {' '}· {t.services?.duration_minutes} min
                        </p>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.color}`}>
                        {status.label}
                    </span>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Termini</h1>
                <p className="text-slate-500 mt-1">Pregled svih termina</p>
            </div>

            {/* Nadolazeci */}
            <div className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-700">Nadolazeći termini</h2>
                {nadolazeci.length > 0 ? (
                    nadolazeci.map(t => <TerminCard key={t.id} t={t} />)
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="bg-slate-100 rounded-full p-5 mb-3">
                            <CalendarDays size={32} className="text-slate-400" />
                        </div>
                        <p className="text-slate-500">Nema nadolazećih termina</p>
                    </div>
                )}
            </div>

            {/* Prosli */}
            {prosli.length > 0 && (
                <div className="space-y-3">
                    <h2 className="text-lg font-semibold text-slate-700 text-slate-400">Prošli termini</h2>
                    <div className="opacity-60">
                        {prosli.map(t => <TerminCard key={t.id} t={t} />)}
                    </div>
                </div>
            )}
        </div>
    )
}