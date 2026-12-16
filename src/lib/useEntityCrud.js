import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

// Chaves de cache usadas também pelos formulários (ex.: AppointmentForm usa 'patients').
export const QUERY_KEYS = {
  Patient: 'patients',
  Appointment: 'appointments',
  Professional: 'professionals',
  HealthUnit: 'units',
  MedicalRecord: 'medical-records',
  Medication: 'medications',
};

export function useEntityList(entity, sort = '-created_date') {
  return useQuery({
    queryKey: [QUERY_KEYS[entity], sort],
    queryFn: () => base44.entities[entity].list(sort),
  });
}

// Verifica campos obrigatórios. `campos` = { campo: 'Rótulo' }. Retorna a mensagem de erro ou null.
export function faltando(dados, campos) {
  const vazios = Object.entries(campos)
    .filter(([campo]) => dados[campo] === undefined || dados[campo] === null || String(dados[campo]).trim() === '')
    .map(([, rotulo]) => rotulo);
  return vazios.length ? `Preencha: ${vazios.join(', ')}.` : null;
}

// Cadastro, edição e exclusão com mensagens de confirmação.
// `obrigatorios` segue o "required" do esquema da entidade (pasta entities/).
export function useEntityCrud(entity, { nome, obrigatorios = {}, preparar = (d) => d } = {}) {
  const queryClient = useQueryClient();
  const query = useEntityList(entity);
  const atualizar = () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS[entity]] });

  const salvar = useMutation({
    mutationFn: ({ id, dados }) => (id ? base44.entities[entity].update(id, dados) : base44.entities[entity].create(dados)),
    onSuccess: (_, { id }) => { atualizar(); toast.success(id ? `${nome} atualizado(a) com sucesso.` : `${nome} cadastrado(a) com sucesso.`); },
    onError: (e) => toast.error(e?.message || 'Não foi possível salvar.'),
  });

  const excluir = useMutation({
    mutationFn: (id) => base44.entities[entity].delete(id),
    onSuccess: () => { atualizar(); toast.success(`${nome} excluído(a).`); },
    onError: (e) => toast.error(e?.message || 'Não foi possível excluir.'),
  });

  // Retorna true se salvou (para a tela fechar o formulário).
  const save = async (dados, id) => {
    const erro = faltando(dados, obrigatorios);
    if (erro) { toast.error(erro); return false; }
    try {
      await salvar.mutateAsync({ id, dados: preparar(dados) });
      return true;
    } catch {
      return false;
    }
  };

  const remove = async (id) => {
    try { await excluir.mutateAsync(id); return true; } catch { return false; }
  };

  return {
    items: query.data || [],
    isLoading: query.isLoading,
    save,
    remove,
    saving: salvar.isPending,
    removing: excluir.isPending,
  };
}
