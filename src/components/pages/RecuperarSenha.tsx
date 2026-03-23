import { useState } from "react";
import { ArrowLeft, CheckCircle, X, Loader2 } from "lucide-react";
import logoImage from '../../assets/logo.png';
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from '../../../lib/supabase';

type RecuperarSenhaProps = {
  onBack: () => void;
};

export function RecuperarSenha({ onBack }: RecuperarSenhaProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [dadosEnviados, setDadosEnviados] = useState<{
    nome: string;
    email: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome || !email) {
      alert("Preencha todos os campos");
      return;
    }

    try {
      setLoading(true);

      // CORREÇÃO APLICADA: Integração com o serviço de autenticação do Supabase
      // O campo 'nome' é mantido para consistência visual do seu layout,
      // mas a recuperação de senha é baseada no e-mail.
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });

      if (error) throw error;

      // Salva os dados para exibição no popup de sucesso
      setDadosEnviados({
        nome,
        email,
      });
      setShowSuccessPopup(true);
    } catch (err: any) {
      alert("Erro ao solicitar recuperação: " + (err.message || "Verifique os dados informados"));
    } finally {
      setLoading(false);
    }
  };

  const handleClosePopup = () => {
    setShowSuccessPopup(false);
    setNome("");
    setEmail("");
    onBack();
  };

  return (
    <div className="h-screen bg-white flex items-center justify-center p-5 font-raleway">
      <div className="w-full h-full flex gap-8">
        {/* Left Panel - Brand */}
        <div className="relative bg-[#428177] rounded-3xl flex-[0_0_45%] overflow-hidden shadow-2xl">
          {/* Logo */}
          <div className="relative z-10 p-12">
            <div className="w-48 h-auto">
              <img
                src={logoImage}
                alt="Hubcoop Logo"
                className="w-full h-auto object-contain brightness-0 invert"
              />
            </div>
          </div>
        </div>

        {/* Right Panel - Recovery Form */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-[380px]">
            {/* Back Button */}
            <button
              onClick={onBack}
              disabled={loading}
              className="flex items-center gap-2 text-[#428177] hover:text-[#356960] mb-8 transition-colors font-bold disabled:opacity-50"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm">Voltar para login</span>
            </button>

            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-gray-900 mb-3.5 font-parkinsans font-bold text-3xl">Recuperar Senha</h1>
              <p className="text-[#404c52] text-[17px] font-medium">
                Informe seus dados para recuperar sua senha
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Nome Field */}
              <div>
                <label
                  htmlFor="nome"
                  className="block text-[#404c52] text-[13px] mb-1 font-bold uppercase tracking-wider"
                >
                  Nome Completo
                </label>
                <input
                  id="nome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full h-11 px-4 border border-[#c6ced1] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent text-gray-900 font-medium"
                  placeholder="Digite seu nome completo"
                  required
                  disabled={loading}
                />
              </div>

              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-[#404c52] text-[13px] mb-1 font-bold uppercase tracking-wider"
                >
                  E-mail Cadastrado
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 border border-[#c6ced1] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent text-gray-900 font-medium"
                  placeholder="seu.email@exemplo.com"
                  required
                  disabled={loading}
                />
              </div>

              {/* Submit Button */}
              <div className="pt-7">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#428177] hover:bg-[#356960] text-white py-3 rounded-md transition-all text-[15px] font-bold shadow-md flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Enviando Solicitação...
                    </>
                  ) : (
                    "Enviar Link de Recuperação"
                  )}
                </button>
              </div>
            </form>

            {/* Helper Text */}
            <p className="text-center text-[#6a7282] mt-6 text-sm font-medium italic">
              Você receberá um e-mail com instruções para redefinir sua senha
            </p>
          </div>
        </div>
      </div>

      {/* Success Popup */}
      {showSuccessPopup && dadosEnviados && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4 shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h3 className="text-gray-900 font-bold">Solicitação Realizada!</h3>
              <button
                onClick={handleClosePopup}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-8">
              {/* Success Icon */}
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-[#428177] bg-opacity-10 rounded-full flex items-center justify-center border-4 border-white shadow-inner">
                  <CheckCircle className="w-12 h-12 text-[#428177]" />
                </div>
              </div>

              {/* User Info Card */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 mb-6 space-y-3 font-medium">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm font-bold uppercase text-[10px] tracking-widest">Contratante:</span>
                  <span className="text-gray-900 text-sm font-bold">
                    {dadosEnviados.nome}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm font-bold uppercase text-[10px] tracking-widest">E-mail:</span>
                  <span className="text-[#428177] text-sm font-bold">
                    {dadosEnviados.email}
                  </span>
                </div>
              </div>

              {/* Info Message */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-8">
                <div className="flex items-start gap-4">
                  <div className="bg-blue-600 rounded-full p-1 mt-0.5">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-blue-900 font-bold text-sm">
                      Processo de recuperação iniciado
                    </p>
                    <p className="text-blue-700 text-sm font-medium mt-1">
                      Verifique sua caixa de entrada. O e-mail contém um link seguro para a criação da sua nova senha.
                    </p>
                  </div>
                </div>
              </div>

              {/* OK Button */}
              <button
                onClick={handleClosePopup}
                className="w-full bg-gray-900 text-white py-4 rounded-xl hover:bg-black transition-all font-bold uppercase tracking-widest shadow-lg"
              >
                Voltar ao Início
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}