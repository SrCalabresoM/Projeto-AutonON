import { useAuth } from "../../shared/useAuth.jsx";
import { supabase } from "../../lib/supabase.js"
import { useNavigate } from "react-router-dom";
import { useEffect, useState} from "react";
import { Toaster, toast } from 'sonner';
import { Eye, EyeOff } from "lucide-react";

function Perfil() {
  const { user, perfil, setPerfil } = useAuth();
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSenha, setLoadingSenha] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [modalSenha, setModalSenha] = useState(false);
  const [showPass, setShowPass] = useState(false);


  async function atualizarPerfil() {
    if (!perfil) return;

    if (!nome.trim() || !username.trim()) {
      toast.error("Preencha todos os campos.");
      return;
  }
    setLoading(true);

    const { error } = await supabase
        .from("profissionais")
        .update({
            nome: nome,
            username: username
        })
        .eq("id", perfil.id);

    setLoading(false);

    if (error) {
        toast.error(error.message);
        return;
    }
    setPerfil({
        ...perfil,
        nome: nome,
        username: username
    });
    toast.success("Informações salvas.")
  }
  async function confirmarSenhaAtual() {
    setLoadingSenha(true);

    const { error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: senhaAtual
    });

    setLoadingSenha(false);

    if (error) {
        toast.error("Senha incorreta. Tente novamente");
        return;
    }

    setSenhaAtual("");
    setModalSenha(true);
}

async function alterarSenha() {
    if (novaSenha !== confirmarSenha) {
        toast.error("As senhas não coincidem.");
        return;
    }

    setLoadingSenha(true);

    const { error } = await supabase.auth.updateUser({
        password: novaSenha
    });

    setLoadingSenha(false);

    if (error) {
        toast.error(error.message);
        return;
    }

    toast.success("Senha alterada com sucesso!");
    setModalSenha(false);
    setNovaSenha("");
    setConfirmarSenha("");
}

useEffect(() => {
    if (perfil) {
        setNome(perfil.nome || "");
        setUsername(perfil.username || "");
    }
}, [perfil]);

    //função do logout
    async function logOut() {
        let { error } = await supabase.auth.signOut()
        if (error) {
            console.log(error);
        }
        navigate("/cadastro") //redireciona para cadastro após logout
    }
    useEffect(() => {
        if (!user) {
            navigate("/cadastro"); //também redireciona para cadastro se não tiver logado
        }
    }, [user]);

  return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] px-4 py-8">
          <Toaster position="bottom-center" richColors />

          <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-8 text-center">
              Você está logado como <span className="text-blue-600">{perfil?.nome}</span>.
          </h2>

          <div className="w-full max-w-md flex flex-col gap-5">
              <h3 className="text-lg font-semibold text-gray-800">Editar informações de perfil</h3>

              <div className="flex flex-col gap-1">
                  <label htmlFor="nome" className="text-xs font-semibold text-slate-700">Nome:</label>
                  <input id="nome" type="text" placeholder={perfil?.nome} value={nome} onChange={(e) => setNome(e.target.value)} className="w-full border border-[#CBD5E1] bg-[#F9FAFB] rounded-lg px-3 py-2.5 text-sm text-[#212529] placeholder-slate-400 outline-none focus:bg-white focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all" />
              </div>

              <div className="flex flex-col gap-1">
                  <label htmlFor="username" className="text-xs font-semibold text-slate-700">Username:</label>
                  <input id="username" type="text" placeholder={perfil?.username} value={username} onChange={(e) => setUsername(e.target.value)} className="w-full border border-[#CBD5E1] bg-[#F9FAFB] rounded-lg px-3 py-2.5 text-sm text-[#212529] placeholder-slate-400 outline-none focus:bg-white focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all" />
              </div>

              <button onClick={atualizarPerfil} disabled={loading} className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {loading ? "Salvando..." : "Salvar alterações"}
              </button>

              <div className="border-t border-gray-200 my-3"></div>

              <h3 className="text-lg font-semibold text-gray-800">Alterar senha</h3>

              <div className="flex flex-col gap-1">
                  <label htmlFor="senhaAtual" className="text-xs font-semibold text-slate-700">Senha atual:</label>
                  <div className="relative">
                      <input id="senhaAtual" type={showPass ? "text" : "password"} value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} className="w-full border border-[#CBD5E1] bg-[#F9FAFB] rounded-lg px-3 py-2 pr-10 text-sm text-[#212529] outline-none focus:bg-white focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all" />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#2563eb]">
                          {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                  </div>
              </div>

              <button onClick={confirmarSenhaAtual} disabled={loadingSenha} className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {loadingSenha ? "Verificando..." : "Confirmar senha atual"}
              </button>
          </div>

          <div className="w-full max-w-md border-t border-gray-200 mt-8 pt-6 flex justify-center">
              <button onClick={logOut} className="px-8 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg shadow-md transition-all active:scale-95">
                  Sair da conta
              </button>
          </div>

          {modalSenha && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
                  <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                      <h2 className="text-xl font-semibold text-gray-800 mb-6">
                          Definir nova senha
                      </h2>

                      <div className="flex flex-col gap-1 mb-4">
                          <label htmlFor="novaSenha" className="text-xs font-semibold text-slate-700">Nova senha:</label>
                          <div className="relative">
                              <input id="novaSenha" type={showPass ? "text" : "password"} value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} className="w-full border border-[#CBD5E1] bg-[#F9FAFB] rounded-lg px-3 py-2 pr-10 text-sm text-[#212529] outline-none focus:bg-white focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all" />
                              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#2563eb]">
                                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                              </button>
                          </div>
                      </div>

                      <div className="flex flex-col gap-1 mb-6">
                          <label htmlFor="confirmarSenha" className="text-xs font-semibold text-slate-700">Repita a nova senha:</label>
                          <div className="relative">
                              <input id="confirmarSenha" type={showPass ? "text" : "password"} value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} className="w-full border border-[#CBD5E1] bg-[#F9FAFB] rounded-lg px-3 py-2 pr-10 text-sm text-[#212529] outline-none focus:bg-white focus:border-[#2563eb] focus:ring-1 focus:ring-[#2563eb] transition-all" />
                              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#2563eb]">
                                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                              </button>
                          </div>
                      </div>

                      <div className="flex justify-between gap-3">
                          <button onClick={() => {
                              setModalSenha(false);
                              setNovaSenha("");
                              setConfirmarSenha("");
                          }} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                              Cancelar
                          </button>

                          <button onClick={alterarSenha} disabled={loadingSenha} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50">
                              {loadingSenha ? "Salvando..." : "Salvar senha"}
                          </button>
                      </div>
                  </div>
              </div>
          )}
      </div>
  );

}

export default Perfil;