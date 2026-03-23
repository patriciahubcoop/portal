import { useState, useEffect } from "react";
import { CheckCircle } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type Central = {
  id: string;
  nome: string;
  adminNome: string;
  tenant_id: string;
  central_id: number;
};

export function MasterConfig() {
  const [nomeAdmin, setNomeAdmin] = useState("");
  const [emailAdmin, setEmailAdmin] = useState("");
  const [nomeCentral, setNomeCentral] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [senhaInicial, setSenhaInicial] = useState("");
  const [centraisExistentes, setCentralisExistentes] = useState<Central[]>([]);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCentrais();
  }, []);

  const fetchCentrais = async () => {
    const { data } = await supabase.from("centrais").select("*");
    if (data) {
      setCentralisExistentes(
        data.map((item: any) => ({
          id: item.id,
          nome: item.nome,
          adminNome: item.nome_admin,
          tenant_id: item.tenant_id,
          central_id: item.central_id,
        }))
      );
    }
  };

  const handleCadastrar = async () => {
    // 1. Validação básica
    if (!nomeAdmin || !emailAdmin || !nomeCentral || !tenantId || !senhaInicial) {
      alert("Preencha todos os campos");
      return;
    }

    // 2. Converter o Tenant ID para Inteiro
    const numericCentralId = parseInt(tenantId);
    if (isNaN(numericCentralId)) {
      alert("O Tenant ID deve ser um número (ex: 01)");
      return;
    }

    setLoading(true);

    try {
      // 3. Salvar sessão atual do master antes do signUp
      // O signUp do Supabase loga o novo usuário automaticamente,
      // o que pode quebrar a sessão do master e bloquear inserts via RLS.
      const { data: sessionData } = await supabase.auth.getSession();
      const masterSession = sessionData?.session;

      // 4. Criar usuário no Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: emailAdmin,
        password: senhaInicial,
        options: {
          data: { nome_completo: nomeAdmin, tipo: "admin" },
        },
      });

      if (authError) {
        alert("Erro no Auth: " + authError.message);
        return;
      }

      if (!authData?.user) {
        alert("Usuário não foi criado no Auth. Tente novamente.");
        return;
      }

      const novoUserId = authData.user.id;

      // 5. Restaurar sessão do master para que os inserts passem pelo RLS
      if (masterSession) {
        await supabase.auth.setSession({
          access_token: masterSession.access_token,
          refresh_token: masterSession.refresh_token,
        });
      }

      // 6. Inserir na tabela 'centrais'
      const { error: centralError } = await supabase.from("centrais").insert([
        {
          nome: nomeCentral.toUpperCase(),
          email_admin: emailAdmin,
          nome_admin: nomeAdmin,
          tenant_id: tenantId,
          central_id: numericCentralId,
        },
      ]);

      if (centralError) {
        console.error("Erro Tabela Centrais:", centralError);
        alert("Erro ao criar Central: " + centralError.message);
        return;
      }

      // 7. Inserir na tabela 'perfis'
      const iniciais = nomeAdmin
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .substring(0, 2);

      const perfilPayload = {
        id: novoUserId,           // UUID do Auth do novo usuário
        username: emailAdmin,
        nome_completo: nomeAdmin,
        email: emailAdmin,
        tipo: "admin",
        central_id: numericCentralId,
        iniciais,
      };

      console.log("Inserindo perfil:", perfilPayload);

      const { error: perfilError } = await supabase
        .from("perfis")
        .insert([perfilPayload]);

      if (perfilError) {
        // Log detalhado para diagnóstico
        console.error("Erro Tabela Perfis — código:", perfilError.code);
        console.error("Erro Tabela Perfis — mensagem:", perfilError.message);
        console.error("Erro Tabela Perfis — detalhes:", perfilError.details);
        console.error("Erro Tabela Perfis — hint:", perfilError.hint);

        alert(
          `Central criada, mas erro ao criar perfil.\n\nCódigo: ${perfilError.code}\nMensagem: ${perfilError.message}\nHint: ${perfilError.hint ?? "—"}\n\nVeja o console para detalhes completos.`
        );
        return;
      }

      // 8. Sucesso total
      setShowSuccessPopup(true);
      setNomeAdmin("");
      setEmailAdmin("");
      setNomeCentral("");
      setTenantId("");
      setSenhaInicial("");
      fetchCentrais();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
          <h3 className="font-bold text-gray-700">Cadastrar Nova Central</h3>
          <input
            placeholder="Nome do Administrador"
            value={nomeAdmin}
            onChange={(e) => setNomeAdmin(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <input
            placeholder="Email"
            value={emailAdmin}
            onChange={(e) => setEmailAdmin(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <input
            placeholder="Nome da Central"
            value={nomeCentral}
            onChange={(e) => setNomeCentral(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <input
            placeholder="ID da Central (Número, ex: 01)"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <input
            type="password"
            placeholder="Senha Inicial"
            value={senhaInicial}
            onChange={(e) => setSenhaInicial(e.target.value)}
            className="w-full border p-2 rounded"
          />
          <button
            onClick={handleCadastrar}
            disabled={loading}
            className="w-full bg-[#364153] text-white py-3 rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Cadastrando..." : "Cadastrar Central"}
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm space-y-3">
          <h3 className="font-bold text-gray-700">Centrais no Banco</h3>
          {centraisExistentes.map((c) => (
            <div key={c.id} className="border-b py-3">
              <p className="font-bold text-[#428177]">{c.nome}</p>
              <p className="text-xs text-gray-500">
                ID Inteiro: {c.central_id} | Adm: {c.adminNome}
              </p>
            </div>
          ))}
        </div>
      </div>

      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-4">Sucesso!</h2>
            <p className="text-gray-600 mb-6">
              Central e Perfil cadastrados corretamente.
            </p>
            <button
              onClick={() => setShowSuccessPopup(false)}
              className="bg-[#364153] text-white px-6 py-2 rounded-lg"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
