'use client';

import { useEffect, useState } from 'react';
import '../llogaria/account.css';

export default function Reset() {

    const [token, setToken] = useState('');
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [success, setSuccess] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {

        const hash = window.location.hash.slice(1);

        const params = new URLSearchParams(
            window.location.search
        );

        const resetToken = params.get('token') || hash;

        if (/^[a-f0-9]{64}$/.test(resetToken)) {
            setToken(resetToken);
        } else if (resetToken) {
            setMessage('Lidhja është e pavlefshme.');
        }

        setReady(true);

    }, []);

    async function handleSubmit(
        e: React.FormEvent<HTMLFormElement>
    ) {

        e.preventDefault();
        setMessage('');

        const f = new FormData(e.currentTarget);

        if (token) {
            if (f.get('password') !== f.get('confirmPassword')) {
                setMessage('Fjalëkalimet nuk përputhen.');
                return;
            }
        }

        setBusy(true);

        try {

            const r = await fetch('/api/reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...Object.fromEntries(f),
                    token,
                    action: token ? 'reset' : 'request'
                })
            });

            const data = await r.json();

            setMessage(data.message);

            if (r.ok && token) {
                setSuccess(true);

                window.history.replaceState(
                    null,
                    '',
                    window.location.pathname
                );
            }

        } catch {
            setMessage('Lidhja dështoi. Provo përsëri.');
        } finally {
            setBusy(false);
        }
    }

    return (

        <main className="account" data-guest="true">

            <a href="/">EPIDIUS</a>

            <h1>
                {success
                    ? 'Fjalëkalimi u ndryshua'
                    : token
                        ? 'Vendos fjalëkalimin e ri'
                        : 'Rikthe fjalëkalimin'}
            </h1>

            {!ready ? (

                <p>Duke u ngarkuar...</p>

            ) : success ? (

                <form>

                    <p role="status">
                        Fjalëkalimi yt u ndryshua me sukses.
                        Tani mund të kyçesh përsëri.
                    </p>

                    <a className="reset-link" href="/llogaria">
                        Kyçu në llogari
                    </a>

                </form>

            ) : (

                <form onSubmit={handleSubmit}>

                    {token ? (

                        <>
                            <label>
                                Fjalëkalimi i ri

                                <input
                                    name="password"
                                    type="password"
                                    placeholder="Minimumi 8 karaktere"
                                    autoComplete="new-password"
                                    minLength={8}
                                    maxLength={128}
                                    required
                                />
                            </label>

                            <label>
                                Konfirmo fjalëkalimin

                                <input
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Përsërit fjalëkalimin"
                                    autoComplete="new-password"
                                    minLength={8}
                                    maxLength={128}
                                    required
                                />
                            </label>
                        </>

                    ) : (

                        <label>
                            Email

                            <input
                                name="email"
                                type="email"
                                placeholder="Shkruaj emailin tënd"
                                autoComplete="email"
                                required
                            />
                        </label>

                    )}

                    <button disabled={busy}>

                        {busy
                            ? 'Duke u procesuar...'
                            : token
                                ? 'Ndrysho fjalëkalimin'
                                : 'Dërgo lidhjen'}

                    </button>

                    <p role="status">{message}</p>

                    <a
                        className="reset-link"
                        href="/llogaria"
                    >
                        Kthehu te kyçja
                    </a>

                </form>

            )}

        </main>
    );
}