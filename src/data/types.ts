/* Formato dos arquivos em public/data/*.json (editados pela Liga). */

export type Config = {
  liga: {
    nome: string; sigla: string; instituicao: string; resumo: string;
    fundacao: string; historia: string; orientador: string; coordenacao?: string;
    missao: string; visao: string; valores: string[];
    linhaDoTempo?: { ano: string; titulo: string; texto: string }[];
  };
  contato: { email: string; instagram: string; linkedin: string; github: string; endereco: string };
  formulario: { endpoint: string };
  processoSeletivo: {
    aberto: boolean; periodo: string; linkInscricao: string;
    requisitos: string[];
    etapas: { titulo: string; texto: string }[];
    faq: { pergunta: string; resposta: string }[];
  };
};

export type Evento = {
  id: string; exemplo?: boolean; titulo: string; tipo: string;
  /** "AAAA-MM-DD". Sem data: use "realizado": true (já aconteceu) ou "quando" (ex.: "Ao longo do semestre"). */
  data?: string; realizado?: boolean; quando?: string;
  horario?: string; local?: string; descricao?: string; inscricao?: boolean; vagas?: number;
};

export type Projeto = {
  id: string; exemplo?: boolean; nome: string; descricao?: string;
  status: string; tags?: string[]; link?: string;
};

export type Pessoa = { nome: string; cargo: string; foto?: string; linkedin?: string };
export type Diretoria = { diretoria: Pessoa[]; membros: Pessoa[] };

export type Noticia = {
  id: string; exemplo?: boolean; titulo: string; data: string;
  categoria: string; resumo: string; link?: string;
};

export type Parceiro = { nome: string; site?: string; logo?: string };
