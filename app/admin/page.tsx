import { KeyRound, ShieldCheck } from 'lucide-react';
import { requireChatGPTUser } from '../chatgpt-auth';

export const dynamic = 'force-dynamic';
export default async function AdminPage() {
  const user = await requireChatGPTUser('/admin');
  return (
    <main className="settings-page">
      <section className="settings-card">
        <p className="kicker">MYFIVE · ADMINISTRACIÓN</p>
        <h1>Integración de Steam</h1>
        <p className="settings-lead">
          La clave es una configuración general del sitio. Los usuarios nunca
          necesitan verla: solamente buscan juegos y editan su propio Five.
        </p>
        <div className="key-status">
          <ShieldCheck />
          <div>
            <b>CLAVE PROTEGIDA EN EL SERVIDOR</b>
            <span>Solo el propietario puede configurarla.</span>
          </div>
        </div>
        <ol>
          <li>
            <span>01</span>Obtén una clave estándar con tu cuenta de Steam.
          </li>
          <li>
            <KeyRound />
            Guárdala como <code>STEAM_API_KEY</code> en los secretos del sitio.
          </li>
          <li>
            <ShieldCheck />
            MyFive hará las consultas desde el servidor.
          </li>
        </ol>
        <a
          className="admin-primary"
          href="https://steamcommunity.com/dev/apikey"
          target="_blank"
          rel="noreferrer"
        >
          OBTENER CLAVE EN STEAM ↗
        </a>
        <footer>
          <span>Sesión: {user.displayName}</span>
          <a href="/editor">IR A MI EDITOR →</a>
        </footer>
      </section>
    </main>
  );
}
