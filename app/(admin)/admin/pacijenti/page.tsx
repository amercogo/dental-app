import { createClient } from '@/lib/supabase/server'
import { Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default async function PacijentiPage() {
    const supabase = await createClient()

    const { data: pacijenti } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Pacijenti</h1>
                    <p className="text-slate-500 mt-1">Lista svih pacijenata</p>
                </div>
            </div>

            {pacijenti && pacijenti.length > 0 ? (
                <div className="grid gap-3">
                    {pacijenti.map((p) => (
                        <Card key={p.id} className="hover:shadow-md transition-shadow cursor-pointer">
                            <CardContent className="flex items-center gap-4 py-4">
                                <div className="bg-blue-100 text-blue-700 rounded-full w-10 h-10 flex items-center justify-center font-bold text-sm">
                                    {p.full_name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold text-slate-800">{p.full_name}</p>
                                    <p className="text-sm text-slate-500">{p.phone ?? 'Bez broja'}</p>
                                </div>
                                <div className="text-sm text-slate-400">
                                    {p.date_of_birth
                                        ? new Date(p.date_of_birth).toLocaleDateString('bs-BA')
                                        : 'Bez datuma'}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="bg-slate-100 rounded-full p-6 mb-4">
                        <Users size={40} className="text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-700">Nema pacijenata</h3>
                    <p className="text-slate-500 mt-1">Pacijenti će se pojaviti kada se registruju</p>
                </div>
            )}
        </div>
    )
}