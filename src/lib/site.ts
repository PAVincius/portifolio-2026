import dados from '../site.json';
export const site = dados;

/** Endereço de cada página, por idioma. O nome do arquivo em src/pages precisa bater com o daqui. */
export const rotas = { inicio: { pt: '/pt/', en: '/' }, trilha: { pt: '/pt/trilha/', en: '/path/' }, historia: { pt: '/pt/historia/', en: '/story/' } };

/** Título e descrição para busca e para o cartão de compartilhamento */
export const textos = {
  inicio: {
    titulo: { pt: 'Engenheiro de IA sênior, agentes LLM e RAG | Vinícius Araújo', en: 'Senior AI Engineer, LLM Agents and RAG | Vinícius Araújo' },
    descricao: { pt: 'Vinícius Araújo, engenheiro de IA sênior em Goiânia. Agentes LLM, RAG, avaliação e MCP: o que o agente pode saber, fazer e como descobrir quando erra.', en: 'Vinícius Araújo, senior AI engineer in Brazil. LLM agents, RAG, evaluation and MCP: what agents can know, what they can do, and how to tell when they fail.' },
  },
  trilha: {
    titulo: { pt: 'Trilha profissional e habilidades | Vinícius Araújo', en: 'Career path and skills | Vinícius Araújo' },
    descricao: { pt: 'As habilidades de Vinícius Araújo, trabalho a trabalho: do sistema elétrico ao full stack e, desde 2024, agentes de IA, RAG, avaliação e MLOps.', en: 'Vinícius Araújo’s skills, job by job: from the power grid to full stack and, since 2024, AI agents, RAG, evaluation and MLOps.' },
  },
  historia: {
    titulo: { pt: 'Por que pilotos de IA param no caminho | Vinícius Araújo', en: 'Why AI pilots stall before production | Vinícius Araújo' },
    descricao: { pt: 'O que falta entre plugar o ChatGPT e ter um agente em produção: busca, custo, avaliação, permissões, dados de cliente, aprendizado e nuvem, passo a passo.', en: 'What is missing between plugging in ChatGPT and running an agent in production: retrieval, cost, evals, permissions, customer data and cloud, step by step.' },
  },
};
export type Pagina = keyof typeof rotas;
