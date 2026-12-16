import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { getAuthStatus, loginAdmin, logoutAdmin } from './services/orchestrator'

const SignedInWorkspace = lazy(() => import('./components/SignedInWorkspace'))

type AuthState = 'checking' | 'signed-out' | 'signed-in'

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('checking')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [otp, setOtp] = useState('')
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up' | 'verify' | 'legacy'>('sign-in')
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')

  useEffect(() => {
    let active = true
    getAuthStatus()
      .then(status => {
        if (!active) return
        setAuthState(status.authenticated ? 'signed-in' : 'signed-out')
        if (status.identityVerified && !status.authenticated) {
          setAuthNotice(status.authorizationAvailable
            ? 'Email sudah terverifikasi. Akun belum memiliki membership owner/admin aktif; akses workspace menunggu bootstrap Super Admin.'
            : 'Identitas terverifikasi, tetapi koneksi database otorisasi belum dikonfigurasi. Akses tetap ditolak sampai konfigurasi server tersedia.')
        } else {
          void import('./services/neon-auth').then(auth => {
            if (!auth.isNeonAuthConfigured() && active) setAuthNotice('Neon Auth belum terhubung pada frontend trial. Atur VITE_NEON_AUTH_URL atau gunakan login pemulihan admin.')
          })
        }
      })
      .catch(() => {
        if (active) {
          setAuthState('signed-out')
          void import('./services/neon-auth').then(auth => {
            if (!auth.isNeonAuthConfigured() && active) setAuthNotice('Neon Auth belum terhubung pada frontend trial. Atur VITE_NEON_AUTH_URL atau gunakan login pemulihan admin.')
          })
        }
      })
    return () => { active = false }
  }, [])

  async function refreshAuthorizationAfterAuth() {
    const status = await getAuthStatus()
    if (status.authenticated) {
      setAuthState('signed-in'); setAuthNotice(''); setAuthError(''); setPassword(''); setOtp(''); return true
    }
    setAuthState('signed-out')
    if (status.identityVerified && status.authorizationAvailable) setAuthNotice('Email sudah terverifikasi. Membership owner/admin belum aktif. Super Admin harus di-bootstrap secara eksplisit untuk akun terverifikasi ini.')
    else if (status.identityVerified) setAuthNotice('Identitas terverifikasi, tetapi DATABASE_URL belum tersedia pada server. Akses workspace ditolak sampai koneksi otorisasi siap.')
    else setAuthNotice('Sesi belum dapat diverifikasi oleh API Edu3D.')
    return false
  }
  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setAuthError(''); setAuthNotice('')
    try {
      if (authMode === 'legacy') { await loginAdmin(password); setPassword(''); setAuthState('signed-in'); return }
      const auth = await import('./services/neon-auth')
      if (authMode === 'sign-up') {
        await auth.signUpNeon(email.trim(), password, fullName.trim() || email.trim().split('@')[0])
        setAuthMode('verify'); setOtp(''); setAuthNotice('Pendaftaran diterima oleh Neon Auth. Masukkan kode OTP dari email untuk memverifikasi alamat email.'); return
      }
      if (authMode === 'verify') { await auth.verifyNeonEmailOtp(email.trim(), otp.trim()); await refreshAuthorizationAfterAuth(); return }
      await auth.signInNeon(email.trim(), password); await refreshAuthorizationAfterAuth()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Autentikasi gagal.'
      if (authMode === 'sign-in' && /EMAIL_NOT_VERIFIED|email.{0,30}(not verified|belum terverifikasi)|belum terverifikasi.{0,30}email/i.test(message)) {
        setAuthMode('verify'); setAuthNotice('Email belum terverifikasi. Kirim ulang OTP, lalu masukkan kode dari email.'); setAuthError('')
      } else setAuthError(message)
    }
  }
  async function resendOtp() {
    setAuthError(''); setAuthNotice('')
    try { const auth = await import('./services/neon-auth'); await auth.resendNeonEmailOtp(email.trim()); setAuthNotice('Permintaan OTP diterima. Periksa inbox dan folder spam sebelum meminta kode baru.') }
    catch (error) { setAuthError(error instanceof Error ? error.message : 'Pengiriman OTP gagal.') }
  }
  function changeAuthMode(mode: 'sign-in' | 'sign-up' | 'legacy') { setAuthMode(mode); setAuthError(''); setAuthNotice('') }
  async function signOut() {
    try {
      const auth = await import('./services/neon-auth'); await auth.signOutNeon(); await logoutAdmin()
      setAuthState('signed-out'); setAuthMode('sign-in')
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Logout gagal.') }
  }

  if (authState !== 'signed-in') {
    return (
      <main className="shell">
        <header className="topbar">
          <div className="brand-mark">E3D</div>
          <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
          <span className="status">{authState === 'checking' ? 'CHECKING SESSION' : 'NEON AUTH TRIAL'}</span>
        </header>
        <section className="auth-shell">
          <form className="panel auth-card" onSubmit={submitAuth}>
            <p className="eyebrow">SECURE WORKSPACE</p>
            <h1>{authMode === 'sign-up' ? 'Buat akun trial' : authMode === 'verify' ? 'Verifikasi email' : authMode === 'legacy' ? 'Login pemulihan admin' : 'Masuk ke Edu3D Studio'}</h1>
            <p className="intro">Gunakan email dan kata sandi untuk Neon Auth. Verifikasi OTP wajib. Akun baru tidak otomatis memperoleh akses workspace atau hak Super Admin.</p>
            {authState === 'checking' ? <p className="muted">Memeriksa sesi autentikasi…</p> : authMode === 'legacy' ? <>
              <label htmlFor="admin-password">Kata sandi administrator lama</label>
              <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required minLength={16} />
              <button className="primary" type="submit" disabled={!password}>Masuk dengan pemulihan admin <span>↗</span></button>
              <button className="secondary auth-secondary" type="button" onClick={() => changeAuthMode('sign-in')}>Kembali ke Neon Auth</button>
            </> : authMode === 'verify' ? <>
              <label htmlFor="auth-email-verify">Email terdaftar</label>
              <input id="auth-email-verify" type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" />
              <label htmlFor="auth-otp">Kode OTP</label>
              <input id="auth-otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 8))} required minLength={6} maxLength={8} />
              <button className="primary" type="submit" disabled={!email || otp.trim().length < 6}>Verifikasi email <span>↗</span></button>
              <button className="secondary auth-secondary" type="button" onClick={resendOtp} disabled={!email}>Kirim ulang OTP</button>
              <button className="auth-link" type="button" onClick={() => changeAuthMode('sign-in')}>Kembali ke login</button>
            </> : <>
              {authMode === 'sign-up' && <><label htmlFor="auth-name">Nama</label><input id="auth-name" value={fullName} onChange={event => setFullName(event.target.value)} autoComplete="name" required /></>}
              <label htmlFor="auth-email">Email</label>
              <input id="auth-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" />
              <label htmlFor="auth-password">Kata sandi</label>
              <input id="auth-password" type="password" value={password} onChange={event => setPassword(event.target.value)} required minLength={8} autoComplete={authMode === 'sign-up' ? 'new-password' : 'current-password'} />
              <button className="primary" type="submit" disabled={!email || password.length < 8}>{authMode === 'sign-up' ? 'Daftar dan kirim OTP' : 'Masuk'} <span>↗</span></button>
              <button className="auth-link" type="button" onClick={() => changeAuthMode(authMode === 'sign-up' ? 'sign-in' : 'sign-up')}>{authMode === 'sign-up' ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar trial'}</button>
              <button className="secondary auth-secondary" type="button" onClick={() => changeAuthMode('legacy')}>Login pemulihan admin lama</button>
            </>}
            {authNotice && <p className="auth-notice" role="status">{authNotice}</p>}
            {authError && <p className="auth-error" role="alert">{authError}</p>}
          </form>
        </section>
        <footer><span>EDU3D STUDIO · TRIAL AUTH</span><span>Neon Auth JWT · workspace membership enforced server-side</span></footer>
      </main>
    )
  }

  return (
    <Suspense fallback={
      <main className="shell">
        <header className="topbar">
          <div className="brand-mark">E3D</div>
          <div><strong>Edu3D Studio</strong><small>Learning production workspace</small></div>
          <span className="status">MEMUAT WORKSPACE…</span>
        </header>
        <section className="auth-shell">
          <p className="muted">Memuat workspace studio…</p>
        </section>
      </main>
    }>
      <SignedInWorkspace onSignOut={signOut} />
    </Suspense>
  )
}
