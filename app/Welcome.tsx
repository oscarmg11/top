import AnimatedBrand from './AnimatedBrand';

export default function Welcome() {
  return (
    <main className="welcome-page">
      <section>
        <p className="kicker">TUS FAVORITOS, EN CINCO</p>
        <h1><AnimatedBrand /></h1>
        <p>Tus cinco favoritos de lo que sea. Un perfil para compartirlos.</p>
      </section>
      <a className="welcome-login" href="/local-session" target="_top">
        INICIAR SESIÓN <span aria-hidden="true">→</span>
      </a>
    </main>
  );
}
