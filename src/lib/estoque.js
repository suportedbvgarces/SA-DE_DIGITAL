import { hojeISO } from '@/components/shared/CrudParts';

// Situação real do estoque, calculada a partir da quantidade e da validade.
export function situacaoEstoque(m, hoje = hojeISO()) {
  if (m.expiry_date && m.expiry_date < hoje) return 'vencido';
  const qtd = Number(m.quantity_in_stock) || 0;
  if (qtd <= 0) return 'em_falta';
  if (qtd <= (Number(m.minimum_stock) || 0)) return 'baixo_estoque';
  return 'disponível';
}
