'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default function RegisterPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState({
        full_name: '',
        email: '',
        password: '',
        phone: '',
        date_of_birth: '',
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const supabase = createClient()

        // 1. Kreiraj auth usera
        const { data, error: authError } = await supabase.auth.signUp({
            email: form.email,
            password: form.password,
        })

        if (authError || !data.user) {
            setError(authError?.message ?? 'Greška pri registraciji.')
            setLoading(false)
            return
        }

        // 2. Kreiraj profil
        const { error: profileError } = await supabase
            .from('profiles')
            .insert({
                id: data.user.id,
                role: 'patient',
                full_name: form.full_name,
                phone: form.phone,
            })

        if (profileError) {
            setError('Greška pri kreiranju profila.')
            setLoading(false)
            return
        }

        // 3. Kreiraj pacijenta
        const { error: patientError } = await supabase
            .from('patients')
            .insert({
                profile_id: data.user.id,
                full_name: form.full_name,
                phone: form.phone,
                date_of_birth: form.date_of_birth || null,
            })

        if (patientError) {
            setError('Greška pri kreiranju pacijenta.')
            setLoading(false)
            return
        }

        router.push('/dashboard')
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 py-10">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">Registracija</CardTitle>
                    <CardDescription>Kreirajte vaš nalog za rezervacije</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="full_name">Ime i prezime</Label>
                            <Input
                                id="full_name"
                                name="full_name"
                                placeholder="Amer Begić"
                                value={form.full_name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="vas@email.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Lozinka</Label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Minimum 6 karaktera"
                                value={form.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Broj telefona</Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                placeholder="061 000 000"
                                value={form.phone}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="date_of_birth">Datum rođenja</Label>
                            <Input
                                id="date_of_birth"
                                name="date_of_birth"
                                type="date"
                                value={form.date_of_birth}
                                onChange={handleChange}
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-red-500 text-center">{error}</p>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? 'Registracija...' : 'Registruj se'}
                        </Button>

                        <p className="text-center text-sm text-slate-500">
                            Već imate nalog?{' '}
                            <a href="/login" className="text-blue-600 hover:underline">
                                Prijavite se
                            </a>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}