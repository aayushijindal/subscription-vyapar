import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/authHelpers';
import { masterApi } from '@/services/api/master';
import { whatsappApi, whatsappError, type WhatsAppMessage } from '@/services/api/whatsapp';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import axios from 'axios';

const card = 'rounded-2xl border border-border bg-surface p-6 space-y-4';
const input = 'w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-text-primary outline-none focus:border-primary';
const label = 'block text-sm font-medium text-text-secondary space-y-1';
const date = (value?: string | null) => value ? new Date(value).toLocaleString() : 'Not available';

function useAccount(companyId?: number) {
  const { user } = useAuth();
  return useQuery({ queryKey: ['whatsapp-account', user?.id, companyId || user?.company], queryFn: () => whatsappApi.account(companyId), retry: false, refetchOnWindowFocus: false });
}

function usePlatformAccess(enabled: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['whatsapp-platform-access', user?.id],
    queryFn: async () => {
      try { return { ...(await whatsappApi.platformAccess()), legacy: false }; }
      catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return { is_superuser: false, is_staff: false, legacy: true };
        }
        throw error;
      }
    },
    retry: false,
    enabled,
    refetchOnWindowFocus: false,
  });
}

function Notice({ error }: { error: unknown }) {
  return <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">{whatsappError(error)}</p>;
}

function CompanySettings({ companyId, companyName }: { companyId?: number; companyName?: string }) {
  const account = useAccount(companyId);
  const { user } = useAuth();
  const client = useQueryClient();
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('');
  const [customer, setCustomer] = useState('');
  const [source, setSource] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const accounts = useQuery({ queryKey: ['whatsapp-customers', user?.id, companyId || user?.company, user?.financial_year], queryFn: () => companyId ? whatsappApi.platformCustomers(companyId) : masterApi.accounts.list(), enabled: account.isSuccess, retry: false });
  const buyers = Array.isArray(accounts.data) ? accounts.data : (accounts.data as any)?.results || [];
  const selectedBuyer = buyers.find((buyer: any) => String(buyer.id) === customer);

  const run = async (operation: () => Promise<unknown>, success: string, refreshAccount = false) => {
    setBusy(true); setActionError(null); setNotice('');
    try { await operation(); setNotice(success); }
    catch (error) { setActionError(error); }
    finally {
      if (refreshAccount) {
        await client.invalidateQueries({ queryKey: ['whatsapp-account', user?.id, companyId || user?.company] });
        if (companyId) await client.invalidateQueries({ queryKey: ['whatsapp-platform-companies', user?.id] });
      }
      setBusy(false);
    }
  };

  return <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <div><h1 className="text-2xl font-bold text-text-primary">WhatsApp settings</h1><p className="mt-1 text-sm text-text-secondary">Manage the connection, invoice template and customer consent for your company.</p><Link to={companyId ? '/super-admin/whatsapp/messages' : '/dashboard/whatsapp/messages'} className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">View message history</Link></div>
    {account.isLoading ? <p className="text-text-secondary">Loading account…</p> : account.isError ? <div className={card}><Notice error={account.error} /><Button variant="outline" onClick={() => account.refetch()}>Try again</Button></div> : <>
      {notice && <p role="status" className="rounded-xl bg-success/10 p-3 text-sm text-success">{notice}</p>}
      {actionError != null && <Notice error={actionError} />}
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Connection</h2><Button variant="outline" onClick={() => account.refetch()} disabled={busy}>Refresh</Button></div>
        <div className="grid gap-3 text-sm sm:grid-cols-2"><p>Selected company: {companyName || user?.company_name || `ID ${companyId || user?.company}`}</p><p>Status: <strong>{account.data?.status}</strong></p><p>Sending: <strong>{account.data?.is_enabled ? 'Enabled' : 'Disabled'}</strong></p><p>Business: {account.data?.business_name || 'Not available'}</p><p>Business number: {account.data?.business_phone_number || 'Not available'}</p><p>Connected: {date(account.data?.connected_at)}</p><p>Token expiry: {date(account.data?.token_expires_at)}</p></div>
        <p className="text-sm text-text-secondary">Connection and enabled status do not confirm global sending, consent, template approval, worker availability or delivery. Testing contacts Meta and can update the connection status.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={busy || account.data?.status !== 'CONNECTED'} onClick={() => run(() => whatsappApi.test(companyId), 'Phone connection test passed. This does not verify message delivery.', true)}>Test connection</Button>
          <Button variant="outline" disabled={busy || account.data?.status !== 'CONNECTED'} onClick={() => { const enabled = !account.data?.is_enabled; if (window.confirm(`${enabled ? 'Enable' : 'Disable'} sending for ${companyName || user?.company_name || 'the selected company'}?`)) run(() => whatsappApi.setEnabled(enabled, companyId), enabled ? 'Account enabled. This does not confirm delivery readiness.' : 'Account disabled.', true); }}>{account.data?.is_enabled ? 'Disable sending' : 'Enable sending'}</Button>
          <Button variant="danger" disabled={busy || account.data?.status === 'DISCONNECTED'} onClick={() => { if (window.confirm(`Disconnect ${companyName || user?.company_name || 'the selected company'}? The stored credential will be cleared and sending disabled.`)) run(() => whatsappApi.disconnect(companyId), 'Account disconnected.', true); }}>Disconnect</Button>
        </div>
      </section>
      <section className={card}><h2 className="text-lg font-semibold">Invoice template</h2><p className="text-sm text-text-secondary">The existing configuration cannot be read here. Saving does not create or approve a Meta template. The approved utility template must have a document header and four body variables: buyer, invoice number, date and total.</p>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); run(() => whatsappApi.template(name, language, companyId), 'Template configuration saved. Approval and compatibility have not been verified.'); }}>
          <label className={label}><span>Template name</span><input className={input} value={name} onChange={e => setName(e.target.value)} pattern="[a-z0-9_]{1,255}" maxLength={255} required /></label>
          <label className={label}><span>Language</span><input className={input} value={language} onChange={e => setLanguage(e.target.value)} pattern="[A-Za-z_]{2,20}" maxLength={20} placeholder="e.g. en" required /></label>
          <div><Button type="submit" disabled={busy || account.data?.status !== 'CONNECTED'}>Save template configuration</Button></div>
        </form>
      </section>
      <section className={card}><h2 className="text-lg font-semibold">Customer consent</h2><p className="text-sm text-text-secondary">Current consent status is unavailable. Record opt-in only after the customer has actually agreed. A changed mobile number requires fresh consent.</p>
        {accounts.isError ? <Notice error={accounts.error} /> : <><label className={label}><span>Customer</span><select className={input} value={customer} onChange={e => { setCustomer(e.target.value); setSource(''); }}><option value="">Select a customer</option>{buyers.map((buyer: any) => <option key={buyer.id} value={buyer.id}>{buyer.name || buyer.account_name}</option>)}</select></label>
        {selectedBuyer && <p className="text-sm text-text-secondary">Primary mobile: {selectedBuyer.mobile_no || 'Not provided'} (Indian mobile numbers only)</p>}
        <label className={label}><span>Consent source (required for opt-in)</span><input className={input} value={source} onChange={e => setSource(e.target.value)} maxLength={255} placeholder="How and where consent was given" /></label>
        <div className="flex flex-wrap gap-2"><Button disabled={busy || !customer || !source.trim()} onClick={() => { if (window.confirm('Confirm the customer has agreed to receive WhatsApp invoices at this number.')) run(() => whatsappApi.consent(Number(customer), true, source.trim(), companyId), 'Consent recorded. Current consent status cannot be read from this screen.'); }}>Record opt-in</Button><Button variant="outline" disabled={busy || !customer} onClick={() => { if (window.confirm('Record withdrawal of WhatsApp consent for this customer?')) run(() => whatsappApi.consent(Number(customer), false, source.trim(), companyId), 'Consent withdrawal recorded.'); }}>Record withdrawal</Button></div></>}
      </section>
    </>}
  </div>;
}

const statusDescription: Record<string, string> = {
  PENDING: 'Queued or awaiting another attempt; not sent.', PROCESSING: 'Being processed; submission is not confirmed.',
  SUBMITTED: 'Accepted by Meta; delivery is not confirmed.', SENT: 'Reported sent by Meta; delivery is not confirmed.',
  DELIVERED: 'Reported delivered by Meta.', READ: 'Reported read by Meta.', FAILED: 'Processing failed.', UNKNOWN: 'Outcome is uncertain; investigate before any resend.',
};

export function WhatsAppSettingsPage() {
  const platformRoute = useLocation().pathname.startsWith('/super-admin/');
  const access = usePlatformAccess(platformRoute);
  const { user } = useAuth();
  const companies = useQuery({ queryKey: ['whatsapp-platform-companies', user?.id], queryFn: whatsappApi.platformCompanies, enabled: platformRoute && access.data?.is_superuser === true, retry: false });
  const [selected, setSelected] = useState('');
  if (!platformRoute) return <CompanySettings />;
  if (access.isLoading) return <p className="p-6 text-text-secondary">Checking access…</p>;
  if (access.isError) return <div className="p-6"><Notice error={access.error} /><Button variant="outline" className="mt-3" onClick={() => access.refetch()}>Try again</Button></div>;
  if (!access.data?.is_superuser) return <div className="p-6"><p role="alert" className="text-danger">{access.data?.legacy ? 'The connected backend must be updated to support Super Admin WhatsApp access.' : 'Sign in through Super Admin to manage all companies.'}</p></div>;
  const company = companies.data?.find(item => String(item.id) === selected);
  return <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6">
    <div><h1 className="text-2xl font-bold">WhatsApp companies</h1><p className="mt-1 text-sm text-text-secondary">Superuser view of all company connections. Select a company to manage its settings.</p>{access.data?.is_staff && <Link className="mt-2 inline-block text-sm font-semibold text-primary hover:underline" to="/super-admin/whatsapp-connect">Connect a company to WhatsApp</Link>}</div>
    {companies.isLoading ? <p>Loading companies…</p> : companies.isError ? <Notice error={companies.error} /> : <>
      <div className="overflow-x-auto rounded-xl border border-border bg-surface"><table className="w-full text-left text-sm"><thead className="bg-input"><tr><th className="p-3">Company</th><th className="p-3">Connection</th><th className="p-3">Sending</th><th className="p-3">Action</th></tr></thead><tbody>{companies.data?.map(item => <tr key={item.id} className="border-t border-border"><td className="p-3">{item.name} (ID {item.id})</td><td className="p-3">{item.status}</td><td className="p-3">{item.is_enabled ? 'Enabled' : 'Disabled'}</td><td className="p-3"><button type="button" className="font-semibold text-primary hover:underline" onClick={() => setSelected(String(item.id))}>Manage</button></td></tr>)}</tbody></table></div>
      {company && <CompanySettings key={company.id} companyId={company.id} companyName={company.name} />}
    </>}
  </div>;
}

function MessageDetails({ message, isAdmin, onClose, onRefresh, companyId }: { message: WhatsAppMessage; isAdmin: boolean; onClose: () => void; onRefresh: () => void; companyId?: number }) {
  const { user } = useAuth();
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState('');
  const detail = useQuery({ queryKey: ['whatsapp-message', user?.id, companyId || user?.company, message.id], queryFn: () => whatsappApi.message(message.id, companyId), retry: false, refetchOnWindowFocus: false });
  const retry = useMutation({ mutationFn: () => whatsappApi.retry(message.id, companyId), retry: false, onSuccess: () => { setNotice('Message requeued; delivery is not yet confirmed.'); setError(null); detail.refetch(); onRefresh(); }, onError: setError });
  const item = detail.data;
  return <Modal isOpen onClose={onClose} title={`Message #${message.id}`}>
    <div className="space-y-3 text-sm text-text-secondary">
      {detail.isLoading ? <p>Loading message…</p> : detail.isError ? <Notice error={detail.error} /> : item && <>
        <p className="font-semibold text-text-primary">{item.status}</p><p>{statusDescription[item.status] || 'Status is not recognized; check with your administrator.'}</p>
        {message.company_name && <p>Company: {message.company_name} (ID {companyId})</p>}<p>Invoice ID: {item.invoice}</p><p>Customer ID: {item.customer ?? 'Not available'}</p><p>Recipient: {item.mobile_number || 'Not available'}</p><p>Retries: {item.retry_count}</p>
        <p>Created: {date(item.created_at)}</p>{item.sent_at && <p>Sent: {date(item.sent_at)}</p>}{item.delivered_at && <p>Delivered: {date(item.delivered_at)}</p>}{item.read_at && <p>Read: {date(item.read_at)}</p>}{item.failed_at && <p>Failed: {date(item.failed_at)}</p>}
        {(item.error_code || item.error_message) && <p className="text-danger">{item.error_code && `${item.error_code}: `}{item.error_message}</p>}
        {isAdmin && item.status === 'FAILED' && item.can_retry && !item.whatsapp_message_id && <Button disabled={retry.isPending} onClick={() => { if (window.confirm('Requeue this failed message?')) retry.mutate(); }}>Requeue message</Button>}
      </>}
      {notice && <p role="status" className="text-success">{notice}</p>}{error != null && <Notice error={error} />}
      <div><Button variant="outline" onClick={() => detail.refetch()} disabled={detail.isFetching}>Refresh status</Button></div>
    </div>
  </Modal>;
}

function PlatformMessagesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const invoice = searchParams.get('invoice');
  const [selected, setSelected] = useState<WhatsAppMessage | null>(null);
  const messages = useQuery({ queryKey: ['whatsapp-platform-messages', user?.id], queryFn: whatsappApi.platformMessages, retry: false, refetchOnWindowFocus: false });
  const list = messages.data?.filter(item => !invoice || String(item.invoice) === invoice) || [];
  return <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold">WhatsApp message history</h1><p className="mt-1 text-sm text-text-secondary">Latest 100 messages across all companies and financial years{invoice ? `, filtered for invoice ID ${invoice}` : ''}.</p><Link className="text-sm text-primary hover:underline" to={invoice ? '/super-admin/whatsapp/messages' : '/super-admin/whatsapp'}>{invoice ? 'View all messages' : 'Manage company settings'}</Link></div><Button variant="outline" onClick={() => messages.refetch()} disabled={messages.isFetching}>Refresh</Button></div>
    {messages.isLoading ? <p>Loading messages…</p> : messages.isError ? <Notice error={messages.error} /> : list.length === 0 ? <div className={card}><p>No message record found in the latest 100 messages.</p><p className="text-sm text-text-secondary">Older records may not appear in this list.</p></div> : <div className="overflow-x-auto rounded-2xl border border-border bg-surface"><table className="w-full text-left text-sm"><thead className="bg-input"><tr><th className="p-4">Company</th><th className="p-4">Created</th><th className="p-4">Invoice ID</th><th className="p-4">Status</th><th className="p-4">Details</th></tr></thead><tbody>{list.map(item => <tr key={item.id} className="border-t border-border"><td className="p-4">{item.company_name} (ID {item.company_id})</td><td className="p-4">{date(item.created_at)}</td><td className="p-4">{item.invoice}</td><td className="p-4">{item.status}</td><td className="p-4"><button className="font-semibold text-primary hover:underline" onClick={() => setSelected(item)}>View message #{item.id}</button></td></tr>)}</tbody></table></div>}
    {selected && <MessageDetails key={selected.id} message={selected} companyId={selected.company_id} isAdmin onClose={() => setSelected(null)} onRefresh={() => messages.refetch()} />}
  </div>;
}

function CompanyMessagesPage() {
  const { user } = useAuth();
  const [selected, setSelected] = useState<WhatsAppMessage | null>(null);
  const messages = useQuery({ queryKey: ['whatsapp-company-messages', user?.id, user?.company], queryFn: whatsappApi.messages, retry: false, refetchOnWindowFocus: false });
  const list = messages.data || [];
  return <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold">WhatsApp message history</h1><p className="mt-1 text-sm text-text-secondary">Latest 100 messages for {user?.company_name || 'your company'}.</p><Link className="text-sm text-primary hover:underline" to="/dashboard/whatsapp">Manage company settings</Link></div><Button variant="outline" onClick={() => messages.refetch()} disabled={messages.isFetching}>Refresh</Button></div>
    {messages.isLoading ? <p>Loading messages...</p> : messages.isError ? <Notice error={messages.error} /> : list.length === 0 ? <div className={card}><p>No message record found in the latest 100 messages.</p></div> : <div className="overflow-x-auto rounded-2xl border border-border bg-surface"><table className="w-full text-left text-sm"><thead className="bg-input"><tr><th className="p-4">Created</th><th className="p-4">Invoice ID</th><th className="p-4">Status</th><th className="p-4">Details</th></tr></thead><tbody>{list.map(item => <tr key={item.id} className="border-t border-border"><td className="p-4">{date(item.created_at)}</td><td className="p-4">{item.invoice}</td><td className="p-4">{item.status}</td><td className="p-4"><button className="font-semibold text-primary hover:underline" onClick={() => setSelected(item)}>View message #{item.id}</button></td></tr>)}</tbody></table></div>}
    {selected && <MessageDetails key={selected.id} message={selected} isAdmin onClose={() => setSelected(null)} onRefresh={() => messages.refetch()} />}
  </div>;
}

export function WhatsAppMessagesPage() {
  const platformRoute = useLocation().pathname.startsWith('/super-admin/');
  const access = usePlatformAccess(platformRoute);
  if (!platformRoute) return <CompanyMessagesPage />;
  if (access.isLoading) return <p className="p-6 text-text-secondary">Checking access…</p>;
  if (access.isError) return <div className="p-6"><Notice error={access.error} /><Button variant="outline" className="mt-3" onClick={() => access.refetch()}>Try again</Button></div>;
  if (!access.data?.is_superuser) return <div className="p-6"><p role="alert" className="text-danger">{access.data?.legacy ? 'The connected backend must be updated to support Super Admin WhatsApp access.' : 'Sign in through Super Admin to view all companies.'}</p></div>;
  return <PlatformMessagesPage />;
}
