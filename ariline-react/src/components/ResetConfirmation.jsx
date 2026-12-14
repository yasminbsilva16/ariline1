import { Icon } from './Icon.jsx';

/** Confirma antes de substituir registros locais por dados da apresentação. */
export function ResetConfirmation({ onCancel, onConfirm }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
    <section className="modal-card reset-confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="reset-dialog-title" aria-describedby="reset-dialog-description">
      <div className="modal-heading"><div><div className="eyebrow">MODO DE APRESENTAÇÃO</div><h2 id="reset-dialog-title">Restaurar dados fictícios?</h2></div><button className="icon-button" aria-label="Cancelar restauração" onClick={onCancel}><Icon name="close" /></button></div>
      <p className="modal-description" id="reset-dialog-description">As alterações salvas neste navegador serão substituídas pelos registros iniciais do AriLine. Essa ação não afeta outros navegadores.</p>
      <div className="modal-actions"><button type="button" className="button-muted" onClick={onCancel}>Manter alterações</button><button type="button" className="button-primary" onClick={onConfirm}><Icon name="refresh" size={15} />Restaurar demonstração</button></div>
    </section>
  </div>;
}
