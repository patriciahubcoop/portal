import { CheckCircle, X, Trash2 } from "lucide-react";

type Cooperativa = {
  id: string;
  nome: string;
  cnpj: string;
  email: string;
  nomeCompleto: string;
};

type PA = {
  id: string;
  nome: string;
  codigo: string;
  cooperativa: string;
  email: string;
  nomeCompleto: string;
};

type TipoAcesso = "Central" | "Cooperativa" | "PA";

type UsuarioUnificado = {
  id: string;
  nome: string;
  email: string;
  perfil: string;
  tipoAcesso: TipoAcesso;
  cooperativa?: string;
  pa?: string;
};

// Modal de Edição de Cooperativa
export function EditCoopModal({
  coop,
  onClose,
  onSave,
  onDelete,
}: {
  coop: Cooperativa;
  onClose: () => void;
  onSave: (coop: Cooperativa) => void;
  onDelete: (id: string) => void;
}) {
  const [editNomeCompleto, setEditNomeCompleto] = React.useState(coop.nomeCompleto);
  const [editEmail, setEditEmail] = React.useState(coop.email);
  const [editNomeCooperativa, setEditNomeCooperativa] = React.useState(coop.nome);
  const [editCnpj, setEditCnpj] = React.useState(coop.cnpj);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const handleSave = () => {
    if (!editNomeCompleto || !editEmail || !editNomeCooperativa || !editCnpj) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }

    onSave({
      ...coop,
      nome: editNomeCooperativa,
      cnpj: editCnpj,
      email: editEmail,
      nomeCompleto: editNomeCompleto,
    });
  };

  const handleDelete = () => {
    onDelete(coop.id);
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white z-10">
            <h3 className="text-gray-900">Editar Cooperativa</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Nome Completo do Administrador
                </label>
                <input
                  type="text"
                  value={editNomeCompleto}
                  onChange={(e) => setEditNomeCompleto(e.target.value)}
                  placeholder="Digite o nome completo"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Email do Administrador
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="admin@cooperativa.com.br"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Nome da Cooperativa
                </label>
                <input
                  type="text"
                  value={editNomeCooperativa}
                  onChange={(e) => setEditNomeCooperativa(e.target.value)}
                  placeholder="Digite o nome da cooperativa"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  CNPJ
                </label>
                <input
                  type="text"
                  value={editCnpj}
                  onChange={(e) => setEditCnpj(e.target.value)}
                  placeholder="00.000.000/0000-00"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 bg-[#428177] text-white py-3 rounded-lg hover:bg-[#357063] transition-colors"
              >
                Salvar Alterações
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-6 bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-gray-900 mb-4">Confirmar Exclusão</h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir a cooperativa <strong>{coop.nome}</strong>?
                Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Modal de Edição de PA
export function EditPAModal({
  pa,
  cooperativas,
  onClose,
  onSave,
  onDelete,
  isCooperativaUser = false,
  cooperativaNome = "",
}: {
  pa: PA;
  cooperativas: string[];
  onClose: () => void;
  onSave: (pa: PA) => void;
  onDelete: (id: string) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
}) {
  const [editNomeCompleto, setEditNomeCompleto] = React.useState(pa.nomeCompleto);
  const [editEmail, setEditEmail] = React.useState(pa.email);
  const [editNomePA, setEditNomePA] = React.useState(pa.nome);
  const [editCodigo, setEditCodigo] = React.useState(pa.codigo);
  const [editCooperativa, setEditCooperativa] = React.useState(pa.cooperativa);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);

  const handleSave = () => {
    if (!editNomeCompleto || !editEmail || !editNomePA || !editCodigo || !editCooperativa) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }

    onSave({
      ...pa,
      nome: editNomePA,
      codigo: editCodigo,
      cooperativa: editCooperativa,
      email: editEmail,
      nomeCompleto: editNomeCompleto,
    });
  };

  const handleDelete = () => {
    onDelete(pa.id);
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white z-10">
            <h3 className="text-gray-900">Editar PA</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Cooperativa
                </label>
                <select
                  value={editCooperativa}
                  onChange={(e) => setEditCooperativa(e.target.value)}
                  disabled={isCooperativaUser}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153] disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  <option value="">Selecione uma cooperativa</option>
                  {cooperativas.map((coop) => (
                    <option key={coop} value={coop}>
                      {coop}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Nome do PA
                </label>
                <input
                  type="text"
                  value={editNomePA}
                  onChange={(e) => setEditNomePA(e.target.value)}
                  placeholder="Digite o nome do PA"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Código do PA
                </label>
                <input
                  type="text"
                  value={editCodigo}
                  onChange={(e) => setEditCodigo(e.target.value)}
                  placeholder="001-01"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Email do Responsável
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="pa@cooperativa.com.br"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Nome Completo do Responsável
                </label>
                <input
                  type="text"
                  value={editNomeCompleto}
                  onChange={(e) => setEditNomeCompleto(e.target.value)}
                  placeholder="Digite o nome completo"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 bg-[#428177] text-white py-3 rounded-lg hover:bg-[#357063] transition-colors"
              >
                Salvar Alterações
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-6 bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-gray-900 mb-4">Confirmar Exclusão</h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir o PA <strong>{pa.nome}</strong>?
                Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-500 text-white py-3 rounded-lg hover:bg-red-600 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Modal de Edição de Usuário
export function EditUsuarioModal({
  usuario,
  cooperativas,
  pas,
  onClose,
  onSave,
  onDelete,
  isCooperativaUser = false,
  cooperativaNome = "",
  isPAUser = false,
  paNome = "",
}: {
  usuario: UsuarioUnificado;
  cooperativas: string[];
  pas: PA[];
  onClose: () => void;
  onSave: (usuario: UsuarioUnificado) => void;
  onDelete: (id: string) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
}) {
  const [editNome, setEditNome] = React.useState(usuario.nome);
  const [editEmail, setEditEmail] = React.useState(usuario.email);
  const [editPerfil, setEditPerfil] = React.useState(usuario.perfil);
  const [editTipoAcesso, setEditTipoAcesso] = React.useState<TipoAcesso>(usuario.tipoAcesso);
  const [editCooperativa, setEditCooperativa] = React.useState(usuario.cooperativa || "");
  const [editPA, setEditPA] = React.useState(usuario.pa || "");
  const [showInativarConfirm, setShowInativarConfirm] = React.useState(false);

  const handleSave = () => {
    if (!editNome || !editEmail) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }

    if (editTipoAcesso === "Cooperativa" && !editCooperativa) {
      alert("Selecione uma cooperativa");
      return;
    }

    if (editTipoAcesso === "PA" && (!editCooperativa || !editPA)) {
      alert("Selecione uma cooperativa e um PA");
      return;
    }

    onSave({
      ...usuario,
      nome: editNome,
      email: editEmail,
      perfil: editPerfil,
      tipoAcesso: editTipoAcesso,
      cooperativa: editTipoAcesso !== "Central" ? editCooperativa : undefined,
      pa: editTipoAcesso === "PA" ? editPA : undefined,
    });
  };

  const handleInativar = () => {
    onDelete(usuario.id);
    setShowInativarConfirm(false);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
          {/* Modal Header */}
          <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white z-10">
            <h3 className="text-gray-900">Editar Usuário</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Nome do Usuário
                </label>
                <input
                  type="text"
                  value={editNome}
                  onChange={(e) => setEditNome(e.target.value)}
                  placeholder="Digite o nome completo"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Email
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="usuario@email.com"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                />
              </div>

              <div>
                <label className="block text-[#364153] mb-2 text-sm">
                  Perfil
                </label>
                <select
                  value={editPerfil}
                  onChange={(e) => setEditPerfil(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                >
                  <option value="Administrador">Administrador</option>
                  <option value="Gerente">Gerente</option>
                  <option value="Atendente">Atendente</option>
                  <option value="Visualizador">Visualizador</option>
                </select>
              </div>

              {!isPAUser && (
                <div>
                  <label className="block text-[#364153] mb-2 text-sm">
                    Tipo de Acesso
                  </label>
                  <select
                    value={editTipoAcesso}
                    onChange={(e) => {
                      setEditTipoAcesso(e.target.value as TipoAcesso);
                      setEditCooperativa("");
                      setEditPA("");
                    }}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153]"
                  >
                    {!isCooperativaUser && <option value="Central">Central</option>}
                    <option value="Cooperativa">Cooperativa</option>
                    <option value="PA">Ponto de Atendimento (PA)</option>
                  </select>
                  <p className="text-xs text-[#6a7282] mt-1">
                    {editTipoAcesso === "Central" && "Acesso total ao sistema"}
                    {editTipoAcesso === "Cooperativa" && "Acesso restrito a uma cooperativa"}
                    {editTipoAcesso === "PA" && "Acesso restrito a um PA específico"}
                  </p>
                </div>
              )}

              {/* Cooperativa - Condicional */}
              {(editTipoAcesso === "Cooperativa" || editTipoAcesso === "PA") && (
                <div>
                  <label className="block text-[#364153] mb-2 text-sm">
                    Cooperativa
                  </label>
                  <select
                    value={editCooperativa}
                    onChange={(e) => {
                      setEditCooperativa(e.target.value);
                      if (editTipoAcesso === "PA") {
                        setEditPA("");
                      }
                    }}
                    disabled={isCooperativaUser || isPAUser}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Selecione uma cooperativa</option>
                    {cooperativas.map((coop) => (
                      <option key={coop} value={coop}>
                        {coop}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* PA - Condicional */}
              {editTipoAcesso === "PA" && editCooperativa && (
                <div>
                  <label className="block text-[#364153] mb-2 text-sm">
                    Ponto de Atendimento (PA)
                  </label>
                  <select
                    value={editPA}
                    onChange={(e) => setEditPA(e.target.value)}
                    disabled={isPAUser}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177] text-[#364153] disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">Selecione um PA</option>
                    {pas
                      .filter((p) => p.cooperativa === editCooperativa)
                      .map((pa) => (
                        <option key={pa.id} value={pa.nome}>
                          {pa.nome}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 bg-[#428177] text-white py-3 rounded-lg hover:bg-[#357063] transition-colors"
              >
                Salvar Alterações
              </button>
              <button
                onClick={() => setShowInativarConfirm(true)}
                className="px-6 bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Inativar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inativar Confirmation Modal */}
      {showInativarConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-gray-900 mb-4">Confirmar Inativação</h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja inativar o usuário <strong>{usuario.nome}</strong>?
                O usuário não poderá mais acessar o sistema.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowInativarConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleInativar}
                  className="flex-1 bg-orange-500 text-white py-3 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Inativar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Success Modal após edição
export function EditSuccessModal({
  itemName,
  itemEmail,
  onClose,
}: {
  itemName: string;
  itemEmail: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between">
          <h3 className="text-gray-900">Alterações Salvas com Sucesso!</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#428177] bg-opacity-10 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-[#428177]" />
            </div>
          </div>

          {/* User Info Card */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">Nome:</span>
              <span className="text-gray-900 text-sm font-medium">
                {itemName}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600 text-sm">E-mail:</span>
              <span className="text-[#428177] text-sm font-medium">
                {itemEmail}
              </span>
            </div>
          </div>

          {/* Info Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-blue-900 font-medium text-sm">
                  Notificação enviada
                </p>
                <p className="text-blue-700 text-sm">
                  Um e-mail de confirmação foi enviado para o usuário
                </p>
              </div>
            </div>
          </div>

          {/* OK Button */}
          <button
            onClick={onClose}
            className="w-full bg-[#364153] text-white py-3 rounded-lg hover:bg-[#2a3440] transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

import React from "react";