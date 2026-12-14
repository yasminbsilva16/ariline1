import { useState } from 'react';
import { Icon } from './Icon.jsx';

export function EntityModal({ title, description, fields, initialValues = {}, onClose, onSubmit, submitLabel = 'Salvar registro' }) {
  // O formulário controla cada campo em estado React e entrega valores ao componente pai.
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, initialValues[field.name] ?? field.defaultValue ?? ''])));
  const [error, setError] = useState('');

  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  // Valida no envio e evita a recarga padrão do navegador.
  const submit = (event) => {
    event.preventDefault();
    const missing = fields.find((field) => field.required && (field.type === 'checkbox' ? !values[field.name] : !String(values[field.name] ?? '').trim()));
    if (missing) {
      setError(`Preencha o campo “${missing.label}” para continuar.`);
      return;
    }
    const invalid = fields.find((field) => field.min !== undefined && Number(values[field.name]) < field.min);
    if (invalid) {
      setError(`${invalid.label} deve ser no mínimo ${invalid.min}.`);
      return;
    }
    const submitError = onSubmit(values);
    if (submitError) { setError(submitError); return; }
    onClose();
  };

  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><div><div className="eyebrow">REGISTRO NO ARILINE</div><h2 id="modal-title">{title}</h2></div><button className="icon-button" aria-label="Fechar janela" onClick={onClose}><Icon name="close" /></button></div>
      <p className="modal-description">{description}</p>
      <form className="entity-form" onSubmit={submit}>
        {fields.map((field) => <label key={field.name} className={`field-label ${field.type === 'checkbox' ? 'field-checkbox' : ''}`}>
          {field.type === 'checkbox' ? <><input type="checkbox" name={field.name} checked={Boolean(values[field.name])} onChange={update} required={field.required} /><span>{field.label}</span></> : <>{field.label}{field.type === 'textarea' ? <textarea name={field.name} value={values[field.name]} onChange={update} placeholder={field.placeholder || ''} required={field.required} rows={field.rows || 3} /> : field.type === 'select' ? <select name={field.name} value={values[field.name]} onChange={update} required={field.required}>{field.options.map((option) => <option key={typeof option === 'string' ? option : option.value} value={typeof option === 'string' ? option : option.value}>{typeof option === 'string' ? option : option.label}</option>)}</select> : <input name={field.name} type={field.type || 'text'} value={values[field.name]} onChange={update} placeholder={field.placeholder || ''} required={field.required} min={field.min} step={field.step} maxLength={field.maxLength} />}</>}
        </label>)}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions"><button type="button" className="button-muted" onClick={onClose}>Cancelar</button><button className="button-primary" type="submit"><Icon name="plus" size={16} />{submitLabel}</button></div>
      </form>
    </section>
  </div>;
}
