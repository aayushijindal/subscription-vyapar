import { useQuery } from '@tanstack/react-query';
import { GenericMasterPage } from '@/components/ui/GenericMasterPage';
import { masterApi } from '@/services/api/master';

const stateCodeMap: Record<string, string> = {
  'Jammu & Kashmir': '01',
  'Himachal Pradesh': '02',
  'Punjab': '03',
  'Chandigarh': '04',
  'Uttarakhand': '05',
  'Haryana': '06',
  'Delhi': '07',
  'Rajasthan': '08',
  'Uttar Pradesh': '09',
  'Bihar': '10',
  'Sikkim': '11',
  'Arunachal Pradesh': '12',
  'Nagaland': '13',
  'Manipur': '14',
  'Mizoram': '15',
  'Tripura': '16',
  'Meghalaya': '17',
  'Assam': '18',
  'West Bengal': '19',
  'Jharkhand': '20',
  'Odisha': '21',
  'Chhattisgarh': '22',
  'Madhya Pradesh': '23',
  'Gujarat': '24',
  'Daman & Diu': '25',
  'Dadra & Nagar Haveli and Daman & Diu': '26',
  'Maharashtra': '27',
  'Karnataka': '29',
  'Goa': '30',
  'Lakshadweep': '31',
  'Kerala': '32',
  'Tamil Nadu': '33',
  'Puducherry': '34',
  'Andaman & Nicobar Islands': '35',
  'Telangana': '36',
  'Andhra Pradesh': '37',
  'Ladakh': '38',
  'Other Territory': '97',
  'Foreign Country': '96'
};

const stateOptions = Object.keys(stateCodeMap).sort().map(state => ({ label: state, value: state }));

const stateCitiesMap: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
  'Delhi': ['New Delhi', 'North Delhi', 'South Delhi', 'East Delhi', 'West Delhi'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru', 'Belagavi'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Noida', 'Ghaziabad'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
  'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Bikaner'],
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 'Kurnool'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain'],
  'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Purnia'],
  'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
  'Haryana': ['Faridabad', 'Gurugram', 'Panipat', 'Ambala', 'Yamunanagar'],
  'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam'],
  'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Brahmapur', 'Sambalpur'],
  'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat', 'Nagaon'],
  'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Deoghar'],
  'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rudrapur'],
  'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg'],
  'Himachal Pradesh': ['Shimla', 'Dharamshala', 'Mandi', 'Solan', 'Kullu'],
  'Goa': ['Panaji', 'Margao', 'Vasco da Gama', 'Mapusa', 'Ponda'],
  'Arunachal Pradesh': ['Itanagar', 'Tawang', 'Ziro', 'Pasighat', 'Roing'],
  'Sikkim': ['Gangtok', 'Namchi', 'Mangan', 'Gyalshing', 'Ravangla'],
  'Tripura': ['Agartala', 'Dharmanagar', 'Kailashahar', 'Udaipur', 'Belonia'],
  'Meghalaya': ['Shillong', 'Tura', 'Nongstoin', 'Jowai', 'Baghmara'],
  'Manipur': ['Imphal', 'Thoubal', 'Bishnupur', 'Churachandpur', 'Senapati'],
  'Nagaland': ['Kohima', 'Dimapur', 'Mokokchung', 'Tuensang', 'Wokha'],
  'Mizoram': ['Aizawl', 'Lunglei', 'Champhai', 'Serchhip', 'Kolasib']
};


export const AccountsPage = () => {
  const { data: groupsData } = useQuery({
    queryKey: ['accountGroups'],
    queryFn: () => masterApi.accountGroups.list(),
  });

  const payload = (groupsData as any)?.data || groupsData;
  const groupsList = Array.isArray(payload) ? payload : payload?.results || payload?.data || [];
  const groupOptions = groupsList.map((group: any) => ({
    label: group.name,
    value: group.id,
  }));

  const transformPayload = (data: any) => {
    if (data.state && stateCodeMap[data.state]) {
      data.state_code = stateCodeMap[data.state];
    }
    // Ensure opening balance is a number
    if (data.opening_balance !== undefined && data.opening_balance !== '') {
      data.opening_balance = Number(data.opening_balance);
    } else {
      data.opening_balance = 0;
    }
    const isOptedIn = Boolean(data.whatsapp_opted_in);
    if (isOptedIn && data.whatsapp_consent_source === 'Other') {
      data.whatsapp_consent_source = (data.whatsapp_consent_source_other || '').trim();
    }
    if (!isOptedIn) delete data.whatsapp_consent_source;
    delete data.whatsapp_consent_source_other;
    return data;
  };

  const transformDefaultValues = (item: any) => {
    const standardSources = ['Signed registration form', 'Written customer confirmation', 'Verbal customer permission'];
    const existingSource = item.whatsapp_consent_source || '';
    return {
      ...item,
      account_group: typeof item.account_group === 'object' && item.account_group !== null ? item.account_group.id : item.account_group,
      whatsapp_consent_source: existingSource && !standardSources.includes(existingSource) ? 'Other' : existingSource,
      whatsapp_consent_source_other: existingSource && !standardSources.includes(existingSource) ? existingSource : '',
    };
  };

  return (
    <GenericMasterPage
      title="Accounts (Ledger)"
      description="Manage your ledger accounts and opening balances."
      queryKey="accounts"
      apiService={{ ...masterApi.accounts, update: masterApi.accounts.partialUpdate }}
      searchKey="name"
      transformPayload={transformPayload}
      transformDefaultValues={transformDefaultValues}
      columns={[
        { key: 'name', header: 'Account Name', sortable: true },
        { key: 'account_group', header: 'Group', sortable: true },
        { key: 'opening_balance', header: 'Opening Balance' },
        { key: 'balance_type', header: 'Balance Type' },
        { key: 'gstin', header: 'GSTIN' },
      ]}
      formFields={(watch) => {
        const selectedState = watch ? watch('state') : '';
        const optedIn = Boolean(watch?.('whatsapp_opted_in'));
        const selectedSource = watch?.('whatsapp_consent_source');
        const mobile = String(watch?.('mobile_no') || '').replace(/[\s()-]/g, '');
        const validMobile = /^(?:\+91|91|0)?[6-9]\d{9}$/.test(mobile);
        const currentSource = String(watch?.('whatsapp_consent_source_other') || watch?.('whatsapp_consent_source') || '');
        const consentStatus = optedIn && validMobile
          ? `WhatsApp invoice notifications are enabled for this mobile number.${currentSource ? ` Consent source: ${currentSource}.` : ''}`
          : 'WhatsApp invoice notifications are not enabled for this mobile number.';
        const cityOptions = selectedState && stateCitiesMap[selectedState] 
          ? stateCitiesMap[selectedState].map(city => ({ label: city, value: city })) 
          : [];
          
        return [
        { name: 'name', label: 'Account Name', type: 'text', required: true },
        { 
          name: 'account_group', 
          label: 'Account Group', 
          type: 'select', 
          required: true,
          options: groupOptions
        },
        { name: 'account_group_type', label: 'Account Group Type', type: 'text' },
        { name: 'address', label: 'Address', type: 'text' },
        { 
          name: 'city', 
          label: 'City', 
          type: cityOptions.length > 0 ? 'select' : 'text', 
          options: cityOptions 
        },
        { 
          name: 'state', 
          label: 'State', 
          type: 'select', 
          options: stateOptions,
          onChange: (e, setValue) => {
            const stateName = e.target.value;
            if (stateName && stateCodeMap[stateName]) {
              setValue('state_code', stateCodeMap[stateName]);
            } else {
              setValue('state_code', '');
            }
          }
        },
        { name: 'mobile_no', label: 'Mobile No.', type: 'text', onChange: (_event, setValue) => {
          // Any mobile edit requires fresh permission; never carry the old number's opt-in forward.
          setValue('whatsapp_opted_in', false);
          setValue('whatsapp_consent_source', '');
          setValue('whatsapp_consent_source_other', '');
        } },
        { name: 'whatsapp_consent_section', label: 'WhatsApp Invoice Notifications', type: 'section' },
        { name: 'whatsapp_consent_status', label: consentStatus, type: 'note' },
        { name: 'whatsapp_opted_in', label: 'I confirm that the customer has agreed to receive invoices and business notifications through WhatsApp on the mobile number provided.', type: 'checkbox', validate: (value, values) => !value || Boolean(String(values.mobile_no || '').replace(/[\s()-]/g, '').match(/^(?:\+91|91|0)?[6-9]\d{9}$/)) || 'Enter a valid Indian mobile number before recording WhatsApp permission.' },
        { name: 'whatsapp_consent_source', label: 'WhatsApp Consent Source', type: 'select', options: [
          { label: 'Signed registration form', value: 'Signed registration form' },
          { label: 'Written customer confirmation', value: 'Written customer confirmation' },
          { label: 'Verbal customer permission', value: 'Verbal customer permission' },
          { label: 'Other', value: 'Other' },
        ], validate: (value, values) => !values.whatsapp_opted_in || Boolean(value) || 'Select how the customer provided permission.' },
        ...(selectedSource === 'Other' ? [{ name: 'whatsapp_consent_source_other', label: 'Describe the consent source', type: 'text' as const, validate: (value: any, values: any) => !values.whatsapp_opted_in || values.whatsapp_consent_source !== 'Other' || Boolean(String(value || '').trim()) || 'Describe the consent source.' }] : []),
        { name: 'other_mobile_no', label: 'Other Mobile No.', type: 'text' },
        { name: 'email', label: 'Email', type: 'text' },
        { name: 'opening_balance', label: 'Opening Balance', type: 'number' },
        { name: 'balance_type', label: 'Balance Type', type: 'select', required: true, options: [
          { label: 'Debit', value: 'Debit' }, { label: 'Credit', value: 'Credit' }
        ]},
        { name: 'gstin', label: 'GSTIN', type: 'text' },
        { name: 'pan_no', label: 'PAN No.', type: 'text' },
        { name: 'tan_no', label: 'TAN No.', type: 'text' },
        { name: 'pin_code', label: 'Pincode', type: 'text' },
        { name: 'state_code', label: 'State Code', type: 'text', disabled: true },
      ];
      }}
    />
  );
};
