import type { LoaderFunctionArgs } from 'react-router';

export function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  if (!import.meta.env.DEV || !['127.0.0.1:4300', 'localhost:4300'].includes(url.host))
    return new Response('Solo desarrollo local.', { status: 403 });
  if (request.headers.get('sec-fetch-site') === 'cross-site')
    return new Response('Solicitud no permitida.', { status: 403 });
  const logout = url.searchParams.has('logout');
  return new Response(null, {
    status: 303,
    headers: {
      Location: logout ? '/bienvenida' : '/',
      'Cache-Control': 'no-store',
      'Set-Cookie': `top-local=${logout ? '' : '1'}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${logout ? 0 : 28800}`,
    },
  });
}
