import { useState, useEffect } from "react";
import { Edit2, Plus, CheckCircle, X, Trash2 } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import {
  EditCoopModal,
  EditPAModal,
  EditUsuarioModal,
  EditSuccessModal,
} from "../modals/EditModals";

type TipoAcesso = "Central" | "Cooperativa" | "PA";

type Cooperativa = {
  id: string;
  nome: string;
  cnpj: string;
  email: string;
  nomeCompleto: string;
  cooperativa_id: number | null;
};

type PA = {
  id: string;
  nome: string;
  codigo: string;
  cooperativa: string;
  email: string;
  nomeCompleto: string;
};

type UsuarioUnificado = {
  id: string;
  nome: string;
  email: string;
  perfil: string;
  tipoAcesso: TipoAcesso;
  cooperativa?: string;
  pa?: string;
  ativo?: boolean;
};

type ConfiguracoesProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaIdLogada?: number | null; // cooperativa_id integer do usuário logado
  isPAUser?: boolean;
  paNome?: string;
  activeTab: 'cooperativas' | 'pas' | 'usuarios' | 'sistema';
  onTabChange: (tab: 'cooperativas' | 'pas' | 'usuarios' | 'sistema') => void;
};

export function Configuracoes({ 
  isCooperativaUser = false, 
  cooperativaNome = "",
  cooperativaIdLogada = null,
  isPAUser = false,
  paNome = "",
  activeTab,
  onTabChange
}: ConfiguracoesProps) {

  const [cooperativas, setCooperativas] = useState<Cooperativa[]>([]);
  const [pas, setPas] = useState<PA[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioUnificado[]>([]);
const [responsavelCoop, setResponsavelCoop] = useState("");
const [telefoneCoop, setTelefoneCoop] = useState("");
const [cidadeCoop, setCidadeCoop] = useState("");
const [estadoCoop, setEstadoCoop] = useState("");
const [limiteTotalCoop, setLimiteTotalCoop] = useState("");
const [cooperativaIdCoop, setCooperativaIdCoop] = useState("");
const [loadingCoop, setLoadingCoop] = useState(false);

  // Form states
  const [emailCoop, setEmailCoop] = useState("");
  const [nomeCompletoCoop, setNomeCompletoCoop] = useState("");
  const [nomeCooperativa, setNomeCooperativa] = useState("");
  const [cnpjCoop, setCnpjCoop] = useState("");
  const [clientId, setClientId] = useState("");
  const [senhaCoop, setSenhaCoop] = useState("");

  const [selectedCooperativa, setSelectedCooperativa] = useState(isCooperativaUser ? cooperativaNome : "");
  const [selectedCooperativaId, setSelectedCooperativaId] = useState<string>(""); // UUID da cooperativa selecionada
  const [nomePA, setNomePA] = useState("");
  const [responsavelPA, setResponsavelPA] = useState("");
  const [paId, setPaId] = useState(""); // pa_id: número inteiro único do PA
  const [enderecoPA, setEnderecoPA] = useState("");
  const [cidadePA, setCidadePA] = useState("");
  const [estadoPA, setEstadoPA] = useState("");
  const [emailPA, setEmailPA] = useState("");
  const [telefonePA, setTelefonePA] = useState("");
  const [senhaPA, setSenhaPA] = useState("");
  // legados mantidos para compatibilidade
  const [nomeCompletoPA, setNomeCompletoPA] = useState("");
  const [codigoPA, setCodigoPA] = useState("");
  const [subClientId, setSubClientId] = useState("");

  const [nomeUsuario, setNomeUsuario] = useState("");
  const [emailUsuario, setEmailUsuario] = useState("");
  const [perfilUsuario, setPerfilUsuario] = useState("Administrador");
  const [tipoAcessoUsuario, setTipoAcessoUsuario] = useState<TipoAcesso>(isPAUser ? "PA" : isCooperativaUser ? "Cooperativa" : "Central");
  const [cooperativaUsuario, setCooperativaUsuario] = useState(isPAUser || isCooperativaUser ? cooperativaNome : "");
  const [paUsuario, setPAUsuario] = useState(isPAUser ? paNome : "");
  const [senhaUsuario, setSenhaUsuario] = useState("");

  const [showSuccessCoopPopup, setShowSuccessCoopPopup] = useState(false);
  const [coopCriada, setCoopCriada] = useState<any>(null);
  const [showSuccessPAPopup, setShowSuccessPAPopup] = useState(false);
  const [paCriado, setPACriado] = useState<any>(null);
  const [showSuccessUsuarioPopup, setShowSuccessUsuarioPopup] = useState(false);
  const [usuarioCriado, setUsuarioCriado] = useState<any>(null);
  const [showSuccessSistemaPopup, setShowSuccessSistemaPopup] = useState(false);

  // Modals
  const [showEditCoopModal, setShowEditCoopModal] = useState(false);
  const [coopEditando, setCoopEditando] = useState<Cooperativa | null>(null);
  const [showEditCoopSuccessPopup, setShowEditCoopSuccessPopup] = useState(false);
  const [coopEditada, setCoopEditada] = useState<any>(null);
  const [showEditPAModal, setShowEditPAModal] = useState(false);
  const [paEditando, setPAEditando] = useState<PA | null>(null);
  const [showEditPASuccessPopup, setShowEditPASuccessPopup] = useState(false);
  const [paEditado, setPAEditado] = useState<any>(null);
  const [showEditUsuarioModal, setShowEditUsuarioModal] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<UsuarioUnificado | null>(null);
  const [showEditUsuarioSuccessPopup, setShowEditUsuarioSuccessPopup] = useState(false);
  const [usuarioEditado, setUsuarioEditado] = useState<any>(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
  // Alterado de 'centrais' para 'cooperativas'
  const { data: coops, error: coopError } = await supabase
    .from('cooperativas')
    .select('*')
    .order('nome', { ascending: true });

  if (coops) {setCooperativas(coops.map(c => ({ id: c.id, nome: c.nome, cnpj: c.cnpj, email: c.email, nomeCompleto: c.responsavel, cooperativa_id: c.cooperativa_id })));}
    
    const { data: listaPas } = await supabase.from('pas').select('*');
    if (listaPas) setPas(listaPas.map(p => ({ id: p.id, nome: p.nome, codigo: p.codigo, cooperativa: p.cooperativa_nome, email: p.email_responsavel, nomeCompleto: p.nome_responsavel })));
    
    const { data: perfis } = await supabase.from('perfis').select('*');
    if (perfis) setUsuarios(perfis.map(u => ({ id: u.id, nome: u.nome_completo, email: u.email, perfil: u.perfil, tipoAcesso: u.tipo_acesso, cooperativa: u.cooperativa, pa: u.pa, ativo: u.ativo })));
  };

  const handleCadastrarCooperativa = async () => {
  if (!nomeCooperativa || !cnpjCoop || !emailCoop || !senhaCoop) {
    return alert("Preencha os campos obrigatórios e a Senha Inicial");
  }

  setLoadingCoop(true);

  try {
    // A. Salvar sessão do Master para não ser deslogado
    const { data: sessionData } = await supabase.auth.getSession();
    const masterSession = sessionData?.session;

    // B. Validar e converter o ID da Cooperativa
    const numericCoopId = parseInt(cooperativaIdCoop);
    if (isNaN(numericCoopId)) {
      alert("O ID da Cooperativa deve ser um número");
      setLoadingCoop(false);
      return;
    }

    // B2. Inserir a Cooperativa Primeiro (para pegar o ID)
    const { data: newCoop, error: coopError } = await supabase
      .from('cooperativas')
      .insert([{
        nome: nomeCooperativa.toUpperCase(),
        cnpj: cnpjCoop,
        responsavel: responsavelCoop,
        email: emailCoop,
        telefone: telefoneCoop,
        cidade: cidadeCoop,
        estado: estadoCoop,
        status: 'Ativa',
        data_cadastro: new Date().toISOString().split('T')[0],
        central_id: numericCoopId,
        limite_total_concedido: parseFloat(limiteTotalCoop) || 0
      }])
      .select()
      .single();

    if (coopError) throw coopError;

    // C. Criar Usuário Administrador da Cooperativa no Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: emailCoop,
      password: senhaCoop,
      options: {
        data: { 
          nome_completo: responsavelCoop, 
          tipo: "cooperativa" 
        },
      },
    });

    if (authError) throw authError;

    // D. Restaurar sessão do Master (fundamental)
    if (masterSession) {
      await supabase.auth.setSession({
        access_token: masterSession.access_token,
        refresh_token: masterSession.refresh_token,
      });
    }

    // E. Criar o Perfil do Usuário vinculado à Cooperativa
    if (authData.user) {
      const iniciais = (responsavelCoop || emailCoop)
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2);

      const { error: perfilError } = await supabase
        .from('perfis')
        .insert([{
          id: authData.user.id,
          username: emailCoop,
          nome_completo: responsavelCoop || emailCoop,
          email: emailCoop,
          tipo: 'cooperativa',            // coluna correta: 'tipo', não 'tipo_acesso'
          iniciais,                        // coluna obrigatória
          cooperativa_id: numericCoopId, // integer definido pelo admin no formulário
          central_id: numericCoopId,
        }]);

      if (perfilError) {
        console.error("Erro Perfil — código:", perfilError.code);
        console.error("Erro Perfil — mensagem:", perfilError.message);
        console.error("Erro Perfil — hint:", perfilError.hint);
        throw perfilError;
      }
    }

    // F. Sucesso
    setShowSuccessCoopPopup(true);
    setCoopCriada({ nome: nomeCooperativa, adminNome: responsavelCoop });
    
    // Resetar campos
    setNomeCooperativa(""); setCnpjCoop(""); setResponsavelCoop("");
    setEmailCoop(""); setTelefoneCoop(""); setCidadeCoop("");
    setEstadoCoop(""); setLimiteTotalCoop(""); setCooperativaIdCoop(""); setSenhaCoop("");
    
    carregarDados(); // Atualiza a lista lateral imediatamente

  } catch (error: any) {
    console.error("Erro no fluxo:", error);
    alert("Erro ao realizar cadastro completo: " + error.message);
  } finally {
    setLoadingCoop(false);
  }
};
  const handleCadastrarPA = async () => {
    // Se logado como cooperativa, usa os dados dela diretamente
    const coopId = isCooperativaUser
      ? cooperativaIdLogada
      : cooperativas.find(c => c.id === selectedCooperativaId)?.cooperativa_id ?? null;

    if (!nomePA || (!isCooperativaUser && !selectedCooperativaId) || !paId || !senhaPA) {
      return alert("Preencha: Nome do PA, Número do PA e Senha Inicial");
    }

    const numericPaId = parseInt(paId);
    if (isNaN(numericPaId)) return alert("O Número do PA deve ser um inteiro");

    try {
      // 1. Salvar sessão atual
      const { data: sessionData } = await supabase.auth.getSession();
      const currentSession = sessionData?.session;

      // 2. Criar usuário no Auth
      if (emailPA && senhaPA) {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: emailPA,
          password: senhaPA,
          options: { data: { nome_completo: responsavelPA, tipo: 'pa' } },
        });
        if (authError) throw authError;

        // 3. Restaurar sessão
        if (currentSession) {
          await supabase.auth.setSession({
            access_token: currentSession.access_token,
            refresh_token: currentSession.refresh_token,
          });
        }

        // 4. Inserir na tabela pas
        const { error: paError } = await supabase.from('pas').insert([{
          nome: nomePA.toUpperCase(),
          responsavel: responsavelPA,
          pa_id: numericPaId,
          cooperativa_id: coopId,
          endereco: enderecoPA,
          cidade: cidadePA,
          estado: estadoPA,
          email: emailPA,
          telefone: telefonePA,
          status: 'Ativo',
        }]);
        if (paError) throw paError;

        // 5. Inserir perfil do responsável do PA
        if (authData?.user) {
          const iniciais = (responsavelPA || emailPA).split(" ").map((n: string) => n[0]).join("").toUpperCase().substring(0, 2);
          const { error: perfilError } = await supabase.from('perfis').insert([{
            id: authData.user.id,
            username: emailPA,
            nome_completo: responsavelPA || emailPA,
            email: emailPA,
            tipo: 'pa',
            iniciais,
            cooperativa_id: coopId,
            pa_id: numericPaId,
          }]);
          if (perfilError) throw perfilError;
        }
      }

      setShowSuccessPAPopup(true);
      setPACriado({ nome: nomePA, responsavel: responsavelPA, email: emailPA });
      setNomePA(""); setResponsavelPA(""); setPaId(""); setEnderecoPA("");
      setCidadePA(""); setEstadoPA(""); setEmailPA(""); setTelefonePA(""); setSenhaPA("");
      setSelectedCooperativa(""); setSelectedCooperativaId("");
      carregarDados();
    } catch (error: any) {
      console.error("Erro ao cadastrar PA:", error);
      alert("Erro: " + error.message);
    }
  };

  const handleCadastrarUsuario = async () => {
    if (!nomeUsuario || !emailUsuario || !senhaUsuario) return alert("Preencha nome, e-mail e senha");
    const { error } = await supabase.from('perfis').insert([{ nome_completo: nomeUsuario, email: emailUsuario, perfil: perfilUsuario, tipo_acesso: tipoAcessoUsuario, cooperativa: cooperativaUsuario, pa: paUsuario, client_id: clientId, subclient_id: subClientId, ativo: true }]);
    if (error) return alert(error.message);
    setShowSuccessUsuarioPopup(true);
    setUsuarioCriado({ nome: nomeUsuario, email: emailUsuario });
    carregarDados();
    // Adicione estas variáveis de estado no componente Configuracoes
const [selectedCoopId, setSelectedCoopId] = useState<string | null>(null);
const [selectedPaId, setSelectedPaId] = useState<string | null>(null);
const [loadingUser, setLoadingUser] = useState(false);

// ... (Mantenha o restante dos estados existentes)

const handleCadastrarUsuario = async () => {
  if (!nomeUsuario || !emailUsuario || !senhaUsuario) {
    return alert("Preencha nome, e-mail e senha");
  }

  setLoadingUser(true);

  try {
    // 1. SALVAR SESSÃO ATUAL (Lógica do MasterConfig para não deslogar o Master)
    const { data: sessionData } = await supabase.auth.getSession();
    const currentSession = sessionData?.session;

    // 2. CRIAR USUÁRIO NO AUTH (SUPABASE)
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: emailUsuario,
      password: senhaUsuario,
      options: {
        data: { 
          nome_completo: nomeUsuario, 
          tipo: tipoAcessoUsuario.toLowerCase() 
        },
      },
    });

    if (authError) throw authError;
    if (!authData?.user) throw new Error("Erro ao gerar UUID do usuário.");

    const novoUserId = authData.user.id;

    // 3. RESTAURAR SESSÃO DO USUÁRIO LOGADO (MASTER/ADM)
    if (currentSession) {
      await supabase.auth.setSession({
        access_token: currentSession.access_token,
        refresh_token: currentSession.refresh_token,
      });
    }

    // 4. PREPARAR MATCH DE IDS BASEADO NO TIPO DE ACESSO
    // Se for Central: Coop e PA são NULL
    // Se for Cooperativa: PA é NULL
    const payloadPerfil = {
      id: novoUserId,
      nome_completo: nomeUsuario,
      email: emailUsuario,
      perfil: perfilUsuario,
      tipo_acesso: tipoAcessoUsuario,
      ativo: true,
      // Aqui fazemos o match conforme solicitado:
      central_id: 1, // Assumindo Central 1 como padrão ou vindo do contexto do logado
      cooperativa_id: tipoAcessoUsuario === "Central" ? null : selectedCoopId,
      pa_id: tipoAcessoUsuario === "PA" ? selectedPaId : null
    };

    const { error: dbError } = await supabase
      .from('perfis') // Verifique se o nome da tabela no seu banco é 'perfis' ou 'perfis_usuarios'
      .insert([payloadPerfil]);

    if (dbError) throw dbError;

    // 5. SUCESSO
    setShowSuccessUsuarioPopup(true);
    setUsuarioCriado({ nome: nomeUsuario, email: emailUsuario });
    
    // Limpar campos
    setNomeUsuario("");
    setEmailUsuario("");
    setSenhaUsuario("");
    carregarDados();

  } catch (error: any) {
    console.error("Erro ao cadastrar:", error);
    alert("Erro: " + error.message);
  } finally {
    setLoadingUser(false);
  }
};

// ... No JSX da aba de Usuários, adicione os selects para capturar os IDs:

{activeTab === "usuarios" && (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div className="bg-white rounded-lg p-6 space-y-4 shadow-sm border border-[#E8EDF2]">
      <h2 className="text-[#364153] font-bold">Cadastrar Novo Usuário</h2>
      
      <div className="space-y-3">
        <input 
          placeholder="Nome Completo" 
          value={nomeUsuario} 
          onChange={e => setNomeUsuario(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        <input 
          placeholder="E-mail" 
          value={emailUsuario} 
          onChange={e => setEmailUsuario(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        
        <div className="grid grid-cols-2 gap-4">
          <select 
            value={perfilUsuario} 
            onChange={e => setPerfilUsuario(e.target.value)} 
            className="w-full px-4 py-2 border rounded-lg bg-white"
          >
            <option value="Administrador">Administrador</option>
            <option value="Gerente">Gerente</option>
            <option value="Atendente">Atendente</option>
          </select>

          <select 
            value={tipoAcessoUsuario} 
            onChange={e => setTipoAcessoUsuario(e.target.value as TipoAcesso)} 
            className="w-full px-4 py-2 border rounded-lg bg-white"
          >
            <option value="Central">Acesso Central</option>
            <option value="Cooperativa">Acesso Cooperativa</option>
            <option value="PA">Acesso PA</option>
          </select>
        </div>

        {/* Campos Condicionais baseados no match de IDs */}
        {tipoAcessoUsuario !== "Central" && (
          <select 
            onChange={e => setSelectedCoopId(e.target.value)} 
            className="w-full px-4 py-2 border rounded-lg bg-white border-blue-200"
          >
            <option value="">Selecionar Cooperativa Vinculada</option>
            {cooperativas.map(c => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        )}

        {tipoAcessoUsuario === "PA" && (
          <select 
            onChange={e => setSelectedPaId(e.target.value)} 
            className="w-full px-4 py-2 border rounded-lg bg-white border-blue-200"
          >
            <option value="">Selecionar PA Vinculado</option>
            {pas.filter(p => p.cooperativa === selectedCooperativa).map(p => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        )}

        <input 
          type="password" 
          placeholder="Senha" 
          value={senhaUsuario} 
          onChange={e => setSenhaUsuario(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
      </div>

      <button 
        onClick={handleCadastrarUsuario} 
        disabled={loadingUser}
        className="w-full bg-[#364153] text-white py-3 rounded-lg hover:bg-[#2a3342] transition-colors disabled:opacity-50"
      >
        {loadingUser ? "Processando..." : "+ Cadastrar Usuário"}
      </button>
    </div>

    {/* Lista de Usuários (Mantida) */}
    <div className="bg-white rounded-lg p-6 space-y-3 shadow-sm border border-[#E8EDF2]">
      <h2 className="font-bold text-gray-700">Usuários Cadastrados</h2>
      <div className="space-y-2">
        {usuarios.map(u => (
          <div key={u.id} className="border p-4 rounded-lg flex justify-between items-center hover:bg-gray-50 transition-colors">
            <div>
              <p className="font-bold text-[#364153]">{u.nome}</p>
              <p className="text-xs text-gray-500">{u.email} | <span className="text-[#428177]">{u.tipoAcesso}</span></p>
            </div>
            <button onClick={() => handleEditUsuario(u)} className="text-[#428177] hover:bg-[#428177]/10 p-2 rounded-full transition-colors">
              <Edit2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
)}
  };

  const handleEditCoop = (coop: Cooperativa) => { setCoopEditando(coop); setShowEditCoopModal(true); };
  const handleSaveEditCoop = (c: Cooperativa) => { setShowEditCoopModal(false); carregarDados(); };
  const handleDeleteCoop = (id: string) => { carregarDados(); };
  const handleEditPA = (pa: PA) => { setPAEditando(pa); setShowEditPAModal(true); };
  const handleSaveEditPA = (p: PA) => { setShowEditPAModal(false); carregarDados(); };
  const handleDeletePA = (id: string) => { carregarDados(); };
  const handleEditUsuario = (u: UsuarioUnificado) => { setUsuarioEditando(u); setShowEditUsuarioModal(true); };
  const handleSaveEditUsuario = (u: UsuarioUnificado) => { setShowEditUsuarioModal(false); carregarDados(); };
  const handleInativarUsuario = (id: string) => { carregarDados(); };

  return (
    <div className="mt-[40px] space-y-6">
      {activeTab === "cooperativas" && (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Lado Esquerdo: Formulário */}
    <div className="rounded-lg p-6 bg-white space-y-4 shadow-sm border border-[#E8EDF2]">
      <h2 className="text-[#364153] font-bold">Cadastrar Nova Cooperativa</h2>
      
      <div className="space-y-3">
        <input 
          placeholder="Nome da Cooperativa" 
          value={nomeCooperativa} 
          onChange={e => setNomeCooperativa(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        <input 
          placeholder="CNPJ" 
          value={cnpjCoop} 
          onChange={e => setCnpjCoop(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        <input 
          placeholder="Responsável" 
          value={responsavelCoop} 
          onChange={e => setResponsavelCoop(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        <input 
          placeholder="Email" 
          value={emailCoop} 
          onChange={e => setEmailCoop(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
        
        <div className="grid grid-cols-3 gap-3">
          <input placeholder="Telefone" value={telefoneCoop} onChange={e => setTelefoneCoop(e.target.value)} className="border p-2 rounded-lg" />
          <input placeholder="Cidade" value={cidadeCoop} onChange={e => setCidadeCoop(e.target.value)} className="border p-2 rounded-lg" />
          <input placeholder="UF" maxLength={2} value={estadoCoop} onChange={e => setEstadoCoop(e.target.value.toUpperCase())} className="border p-2 rounded-lg" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input 
            type="number"
            placeholder="Limite Concedido (R$)" 
            value={limiteTotalCoop} 
            onChange={e => setLimiteTotalCoop(e.target.value)} 
            className="w-full px-4 py-2 border rounded-lg" 
          />
          <input 
            type="number"
            placeholder="ID da Cooperativa (ex: 1, 2, 3...)" 
            value={cooperativaIdCoop} 
            onChange={e => setCooperativaIdCoop(e.target.value)} 
            className="w-full px-4 py-2 border rounded-lg border-blue-200 focus:ring-2 focus:ring-blue-400 outline-none" 
          />
        </div>

        <input 
          type="password" 
          placeholder="Senha Inicial" 
          value={senhaCoop} 
          onChange={e => setSenhaCoop(e.target.value)} 
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none" 
        />
      </div>

      <button 
        onClick={handleCadastrarCooperativa} 
        disabled={loadingCoop}
        className="w-full bg-[#364153] text-white py-3 rounded-lg hover:bg-[#2a3342] transition-colors disabled:opacity-50"
      >
        {loadingCoop ? "Cadastrando..." : "+ Cadastrar Cooperativa"}
      </button>
    </div>

    {/* Lado Direito: Listagem (Mantido) */}
    <div className="bg-white rounded-lg p-6 space-y-3 shadow-sm border border-[#E8EDF2]">
      <h2 className="font-bold text-gray-700">Cooperativas Cadastradas</h2>
      {cooperativas.map(coop => (
        <div key={coop.id} className="border p-4 rounded-lg flex justify-between items-center">
          <div>
            <p className="font-bold text-[#364153]">{coop.nome.toUpperCase()}</p>
            <p className="text-xs text-gray-500">CNPJ: {coop.cnpj}</p>
          </div>
          <button onClick={() => handleEditCoop(coop)} className="bg-[#428177] text-white px-4 py-2 rounded-lg text-sm">Editar</button>
        </div>
      ))}
    </div>
  </div>
)}
      {activeTab === "pas" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-6 space-y-4 shadow-sm border border-[#E8EDF2]">
            <h2 className="font-bold text-[#364153]">Cadastrar Novo PA</h2>

            {/* Cooperativa vinculada — oculto quando logado como cooperativa */}
            {!isCooperativaUser && (
              <select
                value={selectedCooperativaId}
                onChange={e => {
                  setSelectedCooperativaId(e.target.value);
                  const c = cooperativas.find(c => c.id === e.target.value);
                  setSelectedCooperativa(c?.nome || "");
                }}
                className="w-full px-4 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#428177] outline-none"
              >
                <option value="">Selecione a Cooperativa</option>
                {cooperativas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            )}
            {isCooperativaUser && (
              <div className="w-full px-4 py-2 border rounded-lg bg-gray-50 text-gray-500 text-sm">
                Cooperativa: <span className="font-semibold text-[#364153]">{cooperativaNome}</span>
              </div>
            )}

            <input
              placeholder="Nome do Ponto de Atendimento"
              value={nomePA}
              onChange={e => setNomePA(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
            />
            <input
              placeholder="Responsável"
              value={responsavelPA}
              onChange={e => setResponsavelPA(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
            />

            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Número do PA (ex: 001)"
                value={paId}
                onChange={e => setPaId(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
              />
              <input
                placeholder="Telefone"
                value={telefonePA}
                onChange={e => setTelefonePA(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
              />
            </div>

            <input
              placeholder="Endereço"
              value={enderecoPA}
              onChange={e => setEnderecoPA(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
            />

            <div className="grid grid-cols-2 gap-4">
              <input
                placeholder="Cidade"
                value={cidadePA}
                onChange={e => setCidadePA(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
              />
              <input
                placeholder="UF"
                maxLength={2}
                value={estadoPA}
                onChange={e => setEstadoPA(e.target.value.toUpperCase())}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
              />
            </div>

            <input
              placeholder="Email do Responsável"
              value={emailPA}
              onChange={e => setEmailPA(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
            />
            <input
              type="password"
              placeholder="Senha Inicial"
              value={senhaPA}
              onChange={e => setSenhaPA(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177] outline-none"
            />

            <button
              onClick={handleCadastrarPA}
              className="w-full bg-[#364153] text-white py-3 rounded-lg hover:bg-[#2a3342] transition-colors"
            >
              + Cadastrar PA
            </button>
          </div>

          <div className="bg-white rounded-lg p-6 space-y-3 shadow-sm border border-[#E8EDF2]">
            <h2 className="font-bold text-gray-700">PAs Cadastrados</h2>
            {pas.map(pa => (
              <div key={pa.id} className="border p-4 rounded-lg flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="font-bold text-[#364153]">{pa.nome}</p>
                  <p className="text-xs text-gray-500">{pa.cooperativa}</p>
                </div>
                <button onClick={() => handleEditPA(pa)} className="bg-[#428177] text-white px-4 py-2 rounded-lg text-sm">Editar</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "usuarios" && (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-lg p-6 space-y-4">
            <h2>Cadastrar Novo Usuário</h2>
            <input placeholder="Nome" value={nomeUsuario} onChange={e => setNomeUsuario(e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
            <input placeholder="Email" value={emailUsuario} onChange={e => setEmailUsuario(e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
            <input type="password" placeholder="Senha" value={senhaUsuario} onChange={e => setSenhaUsuario(e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
            <button onClick={handleCadastrarUsuario} className="w-full bg-[#364153] text-white py-3 rounded-lg">+ Cadastrar Usuário</button>
          </div>
          <div className="bg-white rounded-lg p-6 space-y-3">
            <h2>Usuários Cadastrados</h2>
            {usuarios.map(u => (
              <div key={u.id} className="border p-4 rounded-lg flex justify-between items-center">
                <div><p className="font-bold">{u.nome}</p><p className="text-sm">{u.perfil}</p></div>
                <button onClick={() => handleEditUsuario(u)} className="bg-[#428177] text-white px-4 py-2 rounded-lg">Editar</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popups de Sucesso (Mantidos como estavam) */}
      {showSuccessCoopPopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-[#428177] mx-auto" />
            <h3>Cooperativa Cadastrada!</h3>
            <button onClick={() => setShowSuccessCoopPopup(false)} className="bg-[#364153] text-white px-8 py-2 rounded-lg">OK</button>
          </div>
        </div>
      )}
      {/* ... Demais Modais de Edição (EditCoopModal etc) podem ser reinseridos conforme necessário ... */}
    </div>
  );
}