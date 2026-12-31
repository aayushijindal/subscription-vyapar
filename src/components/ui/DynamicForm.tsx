import { useForm } from 'react-hook-form';
import { Button } from './Button';

export type FormFieldType = 'text' | 'email' | 'password' | 'number' | 'date' | 'select' | 'checkbox' | 'textarea' | 'section' | 'note';

export interface FormField {
  name: string;
  label: string;
  type: FormFieldType;
  options?: { label: string; value: string | number }[]; // For select
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: any;
  onChange?: (e: React.ChangeEvent<any>, setValue: any) => void;
  validate?: (value: any, values: any) => true | string;
}

interface DynamicFormProps {
  fields: FormField[] | ((watch: (name: string) => any) => FormField[]);
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  submitLabel?: string;
  defaultValues?: any;
  isLoading?: boolean;
  serverErrors?: Record<string, string>;
}

export function DynamicForm({ fields, onSubmit, onCancel, submitLabel = 'Save', defaultValues, isLoading, serverErrors = {} }: DynamicFormProps) {
  const { register, handleSubmit, formState: { errors }, setValue, watch, getValues } = useForm({ defaultValues });
  const resolvedFields = typeof fields === 'function' ? fields(watch) : fields;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {resolvedFields.map((field) => field.type === 'section' ? (
          <h3 key={field.name} className="sm:col-span-2 border-t border-border pt-4 text-base font-semibold text-text-primary">{field.label}</h3>
        ) : field.type === 'note' ? (
          <p key={field.name} className="sm:col-span-2 text-sm text-text-secondary">{field.label}</p>
        ) : (
          <div key={field.name} className={`flex flex-col gap-1.5 ${field.type === 'checkbox' ? 'sm:col-span-2 flex-row items-center gap-3' : ''}`}>
            {field.type !== 'checkbox' && (
              <label className="text-sm font-medium text-text-secondary">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </label>
            )}

            {field.type === 'select' ? (
              <select
                disabled={field.disabled}
                {...register(field.name, { 
                  required: field.required,
                  validate: field.validate ? value => field.validate!(value, getValues()) : undefined,
                  onChange: field.onChange ? (e) => field.onChange!(e, setValue) : undefined
                })}
                className={`w-full p-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${field.disabled ? 'bg-background text-text-secondary cursor-not-allowed' : 'bg-surface'}`}
              >
                <option value="">Select {field.label}</option>
                {field.options?.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            ) : field.type === 'checkbox' ? (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={field.disabled}
                  {...register(field.name, { 
                    required: field.required,
                    validate: field.validate ? value => field.validate!(value, getValues()) : undefined,
                    onChange: field.onChange ? (e) => field.onChange!(e, setValue) : undefined
                  })}
                  className={`w-4 h-4 rounded border-border text-primary focus:ring-primary/20 ${field.disabled ? 'cursor-not-allowed' : ''}`}
                />
                <span className={`text-sm font-medium ${field.disabled ? 'text-text-muted' : 'text-text-secondary'}`}>{field.label}</span>
              </label>
            ) : field.type === 'textarea' ? (
              <textarea rows={2} placeholder={field.placeholder} {...register(field.name, { required: field.required, validate: field.validate ? value => field.validate!(value, getValues()) : undefined })} className="w-full p-2.5 border border-border rounded-lg text-sm bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
            ) : (
              <input
                type={field.type}
                placeholder={field.placeholder}
                disabled={field.disabled}
                {...register(field.name, { 
                  required: field.required,
                  validate: field.validate ? value => field.validate!(value, getValues()) : undefined,
                  onChange: field.onChange ? (e) => field.onChange!(e, setValue) : undefined
                })}
                className={`w-full p-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${field.disabled ? 'bg-background text-text-secondary cursor-not-allowed' : 'bg-surface'}`}
              />
            )}

            {(errors[field.name] || serverErrors[field.name]) && (
              <span className="text-xs text-red-500">{serverErrors[field.name] || (errors[field.name]?.message as string) || 'This field is required'}</span>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/50">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
