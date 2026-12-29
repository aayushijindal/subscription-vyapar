import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/authHelpers';
import { superAdminApi } from '@/services/api/superAdmin';
import { whatsappApi, whatsappError } from '@/services/api/whatsapp';
import { apiClient } from '@/services/api/axios';
import { Button } from '@/components/ui/Button';

export function PlatformConnectPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState('');
  const [waba, setWaba] = useState('');
  const [phone, setPhone] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const identity = useQuery({ queryKey: ['whatsapp-platform-identity', user?.id], queryFn: () => superAdminApi.getUserById(user!.id), enabled: !!user?.id, retry: false });
  const allowed = identity.data?.is_staff === true && identity.data?.is_superuser === true;
  const input = 'w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-primary';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (window.location.protocol !== 'https:' || new URL(apiClient.defaults.baseURL || '', window.location.origin).protocol !== 'https:') { setError('HTTPS is required for both this page and the API before submitting a token.'); setToken(''); return; }
    if (!window.confirm('Connect or reconnect this company to Meta? This contacts Meta and changes its WhatsApp account.')) return;
    setBusy(true); setMessage(''); setError('');
    try {
      await whatsappApi.connect(Number(company), { waba_id: waba, phone_number_id: phone, access_token: token });
      setMessage('Connection completed. The account is connected but disabled; verify the configuration before enabling.');
    } catch (err) { setError(whatsappError(err).split(token).join('[redacted]')); }
    finally { setToken(''); setBusy(false); }
  };
  return <div className="max-w-2xl space-y-5"><h1 className="text-2xl font-bold">Connect company WhatsApp</h1>
    {identity.isLoading ? <p>Checking platform permissions…</p> : identity.isError ? <p role="alert" className="text-danger">Unable to verify platform permissions. {whatsappError(identity.error)}</p> : !allowed ? <p role="alert" className="text-text-secondary">This screen requires a platform account with both staff and superuser permissions.</p> : <>
      <p className="text-sm text-text-secondary">Only platform staff superusers can connect a company. The token is sent securely to the backend and is not saved in this browser. The connection starts disabled.</p>
      {message && <p role="status" className="rounded-xl bg-success/10 p-3 text-success">{message}</p>}{error && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-danger">{error}</p>}
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <label className="block space-y-1 text-sm"><span>Company ID</span><input className={input} value={company} onChange={e => setCompany(e.target.value)} pattern="[1-9][0-9]*" required /></label>
        <label className="block space-y-1 text-sm"><span>WABA ID</span><input className={input} value={waba} onChange={e => setWaba(e.target.value)} pattern="[0-9]{1,80}" maxLength={80} required /></label>
        <label className="block space-y-1 text-sm"><span>Phone number ID</span><input className={input} value={phone} onChange={e => setPhone(e.target.value)} pattern="[0-9]{1,80}" maxLength={80} required /></label>
        <label className="block space-y-1 text-sm"><span>Meta system-user access token</span><input className={input} type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)} required /></label>
        <Button type="submit" disabled={busy}>{busy ? 'Connecting…' : 'Connect company'}</Button>
      </form>
    </>}
  </div>;
}
