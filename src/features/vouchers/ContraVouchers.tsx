import React, { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ArrowLeft, RefreshCw, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { voucherApi } from '../../services/api/voucher';
import { masterApi } from '../../services/api/master';
import { Table } from '../../components/ui/Table';

export const ContraVouchersPage: React.FC = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  
  const [isTableLoading, setIsTableLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMasterLoading, setIsMasterLoading] = useState(true);

  // Form State
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [drAccount, setDrAccount] = useState<number | ''>('');
  const [crAccount, setCrAccount] = useState<number | ''>('');
  const [amount, setAmount] = useState('');
  const [docNo, setDocNo] = useState('');
  const [remark, setRemark] = useState('');
  const [moreDetail, setMoreDetail] = useState('');

  useEffect(() => {
    const fetchVouchers = async () => {
      setIsTableLoading(true);
      try {
        const res = await voucherApi.contra.list();
        setVouchers(Array.isArray(res) ? res : (res as any).results || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load vouchers');
      } finally {
        setIsTableLoading(false);
      }
    };

    if (!isFormOpen) {
      fetchVouchers();
    }
  }, [isFormOpen]);

  useEffect(() => {
    const fetchMaster = async () => {
      setIsMasterLoading(true);
      try {
        const accRes = await masterApi.accounts.list();
        setAccounts(Array.isArray(accRes) ? accRes : (accRes as any)?.results || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsMasterLoading(false);
      }
    };
    fetchMaster();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drAccount || !crAccount || !amount) {
      toast.error('Please fill in required fields: DR Account, CR Account, and Amount.');
      return;
    }
    if (drAccount === crAccount) {
      toast.error('DR and CR accounts cannot be the same.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        date: date || null,
        dr_account: drAccount,
        cr_account: crAccount,
        amount: amount,
        doc_no: docNo,
        remark: remark,
        more_detail: moreDetail
      };
      
      if (editingId) {
        await voucherApi.contra.update(editingId, payload);
        toast.success('Voucher updated successfully!'); 
      } else {
        await voucherApi.contra.create(payload);
        toast.success('Voucher created successfully!'); 
      }
      
      setIsFormOpen(false);
      setEditingId(null);
    } catch (err) {
      toast.error('Error saving voucher. Please check details.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (id: number) => {
    try {
      const v = await voucherApi.contra.get(id);
      
      setEditingId(id);
      setDate(v.date || '');
      setDrAccount(v.dr_account || v.dr_account_id || '');
      setCrAccount(v.cr_account || v.cr_account_id || '');
      setAmount(v.amount?.toString() || '');
      setDocNo(v.doc_no || '');
      setRemark(v.remark || '');
      setMoreDetail(v.more_detail || '');
      
      setIsFormOpen(true);
    } catch {
      toast.error('Error fetching details');
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this voucher?')) {
      try {
        await voucherApi.contra.delete(id);
        setVouchers(vouchers.filter(v => v.id !== id));
        toast.success('Deleted successfully');
      } catch {
        toast.error('Error deleting record');
      }
    }
  };

  const handleNew = () => {
    setEditingId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setDrAccount('');
    setCrAccount('');
    setAmount('');
    setDocNo('');
    setRemark('');
    setMoreDetail('');
    setIsFormOpen(true);
  };

  if (!isFormOpen) {
    return (
      <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface rounded-2xl shadow-sm border border-border/60 p-5 mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-primary-light p-3 rounded-xl border border-primary/20 text-primary">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-[20px] font-black text-text-primary tracking-tight uppercase">Contra Voucher</h1>
              <p className="text-[11px] font-bold text-text-secondary uppercase mt-0.5 tracking-wider">Manage Transfers Between Bank and Cash</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-4 sm:mt-0">

            <button onClick={handleNew} className="bg-[#1E293B] hover:bg-[#0F172A] text-white px-5 py-2.5 rounded-xl text-[12px] font-bold flex items-center gap-2 transition-colors border border-slate-700">
              <Plus className="w-4 h-4" /> New Voucher
            </button>
          </div>
        </div>

        <div className="bg-surface rounded-2xl shadow-sm border border-border/60 overflow-hidden">
          <Table 
            data={vouchers} 
            isLoading={isTableLoading}
            columns={[
              {
                key: 'date',
                header: 'DATE',
                render: (p: any) => p.date ? new Date(p.date).toLocaleDateString('en-GB').replace(/\//g, '-') : '-'
              },
              {
                key: 'doc_no',
                header: 'DOC NO',
                render: (p: any) => <span className="font-bold">{p.doc_no || 'AUTO GENERATED'}</span>
              },
              {
                key: 'dr_account',
                header: 'DR ACCOUNT',
                render: (p: any) => <span className="uppercase font-bold text-emerald-600">{p.dr_account_name || p.dr_account || 'UNKNOWN'}</span>
              },
              {
                key: 'cr_account',
                header: 'CR ACCOUNT',
                render: (p: any) => <span className="uppercase font-bold text-red-600">{p.cr_account_name || p.cr_account || 'UNKNOWN'}</span>
              },
              {
                key: 'amount',
                header: 'AMOUNT',
                render: (p: any) => <span className="font-black text-text-primary">₹{Number(p.amount || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              },
              {
                key: 'actions',
                header: 'ACTIONS',
                exportable: false,
                render: (v: any) => (
                  <div className="flex justify-center items-center gap-2">
                    <button onClick={() => handleEdit(v.id)} className="text-primary hover:text-primary bg-primary-light p-1.5 rounded border border-primary/20 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(v.id)} className="text-red-500 hover:text-red-600 bg-red-50 p-1.5 rounded border border-red-100 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                )
              }
            ]}
            exportFilename="Contra_Vouchers" 
            searchKey="doc_no" 
            searchPlaceholder="Search vouchers..." 
          />
        </div>
      </div>
    );
  }

  const inputClass = "w-full bg-input border border-border focus:border-primary rounded-lg p-2.5 text-[12px] text-text-primary transition-all outline-none font-medium";
  const labelClass = "text-[10px] font-black text-text-secondary uppercase tracking-wider mb-1.5 block";

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8 font-sans pb-20">
      
      <div className="flex items-center justify-between mb-6 bg-surface rounded-2xl shadow-sm border border-border/60 p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsFormOpen(false)} className="text-text-muted hover:text-text-secondary transition-colors ml-2">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-black text-text-primary tracking-tight uppercase">{editingId ? 'EDIT CONTRA VOUCHER' : 'NEW CONTRA VOUCHER'}</h1>
        </div>
      </div>

      <div className="bg-surface rounded-2xl shadow-sm border border-border/60 p-6 sm:p-8 mb-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mb-8">
          <div>
            <label className={labelClass}>DATE</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className={labelClass}>DOC NO. (AUTO CV-x IF BLANK)</label>
            <input type="text" placeholder="CONTRA-01" value={docNo} onChange={e => setDocNo(e.target.value)} className={inputClass} />
          </div>
          
          <div>
            <label className={labelClass}>DR ACCOUNT (DEBIT)</label>
            <select disabled={isMasterLoading} value={drAccount} onChange={e => setDrAccount(Number(e.target.value))} className={inputClass} required>
              <option value="">{isMasterLoading ? 'Loading...' : 'SELECT DEBIT ACCOUNT'}</option>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.name || a.account_name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>CR ACCOUNT (CREDIT)</label>
            <select disabled={isMasterLoading} value={crAccount} onChange={e => setCrAccount(Number(e.target.value))} className={inputClass} required>
              <option value="">{isMasterLoading ? 'Loading...' : 'SELECT CREDIT ACCOUNT'}</option>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.name || a.account_name}</option>)}
            </select>
          </div>

          <div>
            <label className={labelClass}>AMOUNT (<span className="font-serif">₹</span>)</label>
            <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} className={`${inputClass} font-bold text-[14px]`} required />
          </div>
        </div>
        
        <div className="mb-6">
          <label className={labelClass}>REMARK</label>
          <input type="text" placeholder="Enter short remark (e.g. Cash deposited to bank)" value={remark} onChange={e => setRemark(e.target.value)} className={inputClass} />
        </div>
        
        <div className="mb-8">
          <label className={labelClass}>MORE DETAIL (OPTIONAL)</label>
          <textarea rows={2} placeholder="Enter additional details..." value={moreDetail} onChange={e => setMoreDetail(e.target.value)} className={inputClass}></textarea>
        </div>

        <div className="pt-6 flex gap-4 justify-end border-t border-border/50">
           <button type="button" onClick={() => setIsFormOpen(false)} disabled={isSubmitting} className="px-6 bg-transparent text-text-secondary hover:text-text-primary py-3 rounded-xl text-[12px] font-black uppercase tracking-wider transition-colors disabled:opacity-50">
              Cancel
           </button>
           <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="min-w-[180px] bg-[#1E293B] hover:bg-[#0F172A] text-white py-3 rounded-xl text-[12px] font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm border border-slate-700">
              {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> SAVING...</> : <><Plus className="w-4 h-4" /> {editingId ? 'Update Voucher' : 'Create Voucher'}</>}
           </button>
        </div>

      </div>
    </div>
  );
};
