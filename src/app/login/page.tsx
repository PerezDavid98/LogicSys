'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Truck, Loader2, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError('Credenciales incorrectas. Verifique su email y contraseña.')
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mb-4">
            <Truck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-text-primary">LogicSys</h1>
          <p className="text-sm text-text-secondary mt-1">Sistema de Logística y Transporte</p>
        </div>

        {/* Card */}
        <div className="card p-6">
          <h2 className="text-base font-medium text-text-primary mb-5">Iniciar sesión</h2>

          {error && (
            <div className="flex items-start gap-2 bg-error/10 border border-error/20 rounded p-3 mb-4 text-sm text-error">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Correo electrónico
              </label>
              <input
                type="email"
                className="input"
                placeholder="usuario@empresa.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar al sistema'
              )}
            </button>
          </form>
        </div>

        {/* Demo accounts */}
        <div className="mt-4 p-4 bg-surface-1 border border-border rounded-lg">
          <p className="text-xs font-medium text-text-secondary mb-2">Cuentas de prueba:</p>
          <div className="space-y-1 text-xs text-text-tertiary font-mono">
            <p>admin@transport.com / admin123</p>
            <p>gerente@transport.com / user123</p>
            <p>operador@transport.com / user123</p>
            <p>vista@transport.com / user123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
