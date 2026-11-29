import { login } from '@/app/actions';
import { getTeachers } from '@/lib/data';
import SubmitButton from '@/components/SubmitButton';
export const dynamic='force-dynamic';
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const teachers=await getTeachers(true);
  const {error}=await searchParams;
  return (
    <main className="login-wrap">
      <div className="login-card">
        <div className="brand-icon large">♫</div>
        <p className="eyebrow">JUNIOR MUSIC DEPARTMENT</p>
        <h1>Welcome to the<br/>music rooms</h1>
        <p>Sign in to view and manage the weekly teaching room rota.</p>
        {error && <p className="error" role="alert">The code or teacher name was not recognised. Please try again.</p>}
        <div className="login-forms">
          <details open name="login-role">
            <summary>Staff sign in</summary>
            <form action={login}>
              <input type="hidden" name="role" value="staff"/>
              <label>Your name
                <select name="name" required defaultValue="">
                  <option value="" disabled>Choose your name</option>
                  {teachers.map(t=><option key={t.id}>{t.name}</option>)}
                </select>
              </label>
              <label>Staff code<input name="code" type="password" required autoComplete="current-password"/></label>
              <SubmitButton className="primary" pendingLabel="Signing in…">Sign in as staff</SubmitButton>
            </form>
          </details>
          <details name="login-role">
            <summary>Music admin sign in</summary>
            <form action={login}>
              <input type="hidden" name="role" value="admin"/>
              <label>Admin code<input name="code" type="password" required autoComplete="current-password"/></label>
              <SubmitButton className="primary" pendingLabel="Signing in…">Sign in as music admin</SubmitButton>
            </form>
          </details>
        </div>
      </div>
    </main>
  );
}
