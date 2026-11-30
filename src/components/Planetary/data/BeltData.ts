// BeltData.ts — AI/agentic tools and proficiency metrics for the AI belt.
// The belt planet itself lives in PlanetaryData.ts; belt projects are ordinary
// missions tagged with the "ai-belt" planet id.

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BeltTool {
  id: string;
  name: string;
  category:
    | "llm"
    | "agent-framework"
    | "orchestration"
    | "evaluation"
    | "rag"
    | "mcp"
    | "prompt-engineering"
    | "vision";
  proficiency: number; // 0-100 percentage
  description: string;
  relatedTechnologies: string[]; // alternative/similar tools
}

// ---------------------------------------------------------------------------
// Static Data
// ---------------------------------------------------------------------------

export const BELT_TOOLS: BeltTool[] = [
    {
      id: "llm-integration",
      name: "LLM Integration",
      category: "llm",
      proficiency: 80,
      description:
        "Integração com modelos de linguagem de grande porte (LLMs) via APIs como OpenAI, Anthropic Claude e Hugging Face. Capacidade de construir interfaces de chat, geração de texto e análise semântica.",
      relatedTechnologies: [
        "OpenAI",
        "Claude API",
        "NVIDIA NIM",
        "Hugging Face",
        "LangChain",
      ],
    },
    {
      id: "ml-models",
      name: "Machine Learning Models",
      category: "llm",
      proficiency: 70,
      description:
        "Implementação e treinamento de modelos de Machine Learning e Deep Learning para classificação, predição e reconhecimento de padrões.",
      relatedTechnologies: [
        "Deep Learning",
        "Neural Networks",
        "TensorFlow",
        "PyTorch",
        "Scikit-learn",
        "Keras",
      ],
    },
    {
      id: "agentic-orchestration",
      name: "Agentic Orchestration",
      category: "orchestration",
      proficiency: 85,
      description:
        "Orquestração de agentes autônomos multi-step para automação de fluxos de trabalho, decomposição de tarefas e coordenação entre ferramentas externas.",
      relatedTechnologies: [
        "LangGraph",
        "CrewAI",
        "AutoGen",
        "Semantic Kernel",
        "NVIDIA NIM",
        "Event-Driven Architecture",
      ],
    },
    {
      id: "rag-systems",
      name: "RAG Systems",
      category: "rag",
      proficiency: 75,
      description:
        "Retrieval-Augmented Generation para conectar LLMs a bases de conhecimento privadas, combinando busca vetorial com geração contextualizada.",
      relatedTechnologies: [
        "Pinecone",
        "ChromaDB",
        "Weaviate",
        "FAISS",
        "LangChain",
        "LlamaIndex",
      ],
    },
    {
      id: "prompt-engineering",
      name: "Prompt Engineering",
      category: "prompt-engineering",
      proficiency: 90,
      description:
        "Design sistemático de prompts com técnicas como chain-of-thought, few-shot learning, role prompting e structured output para maximizar a qualidade das respostas de LLMs.",
      relatedTechnologies: [
        "Chain-of-Thought",
        "Few-Shot Prompting",
        "ReAct",
        "DSPy",
        "LangChain Prompt Templates",
      ],
    },
    {
      id: "mcp-protocol",
      name: "MCP Protocol",
      category: "mcp",
      proficiency: 70,
      description:
        "Model Context Protocol — padrão aberto para conectar modelos de IA a fontes de dados e ferramentas externas de forma segura e padronizada.",
      relatedTechnologies: [
        "Anthropic MCP SDK",
        "Tool Calling",
        "Function Calling",
        "OpenAPI Integration",
      ],
    },
    {
      id: "ai-evaluation",
      name: "AI Evaluation & Testing",
      category: "evaluation",
      proficiency: 65,
      description:
        "Avaliação sistemática de modelos de IA com métricas de qualidade, testes de alucinação, benchmarking de respostas e monitoramento de drift.",
      relatedTechnologies: [
        "Ragas",
        "DeepEval",
        "LangSmith",
        "Promptfoo",
        "Arize Phoenix",
      ],
    },
    {
      id: "predictive-analytics",
      name: "Predictive Analytics & Anomaly Detection",
      category: "orchestration",
      proficiency: 90,
      description:
        "Análise preditiva e detecção de anomalias em tempo real para antecipar falhas, identificar padrões e sugerir cursos de ação proativos.",
      relatedTechnologies: [
        "Anomaly Detection",
        "Pattern Recognition",
        "Time Series Analysis",
        "Statistical Modeling",
      ],
    },
    {
      id: "design-to-code",
      name: "Design-to-Code",
      category: "orchestration",
      proficiency: 88,
      description:
        "Pipeline de leitura de Figma via MCP/REST, extração de tokens e implementação assistida, com auditoria de fidelidade entre design e código.",
      relatedTechnologies: [
        "Figma MCP",
        "Figma REST API",
        "Design Tokens",
        "Code Connect",
        "Vision Models",
      ],
    },
    {
      id: "vision-ocr",
      name: "OCR & Vision Pipelines",
      category: "vision",
      proficiency: 80,
      description:
        "Extração estruturada de dados a partir de imagens: pré-processamento, OCR, whitelist de caracteres e validação humana antes de persistir.",
      relatedTechnologies: [
        "Tesseract.js",
        "Image Preprocessing",
        "Digit Whitelisting",
        "Human-in-the-loop",
        "Regression Harness",
      ],
    },
    {
      id: "nlp-processing",
      name: "Natural Language Processing",
      category: "llm",
      proficiency: 70,
      description:
        "Processamento de linguagem natural para análise de sentimento, extração de entidades, sumarização de texto e classificação de documentos.",
      relatedTechnologies: [
        "NLP",
        "spaCy",
        "NLTK",
        "Transformers",
        "Sentiment Analysis",
      ],
    },
    {
      id: "code-ai-optimization",
      name: "AI Code Optimization & Bug Detection",
      category: "evaluation",
      proficiency: 95,
      description:
        "Uso de IA para otimização de código, detecção automatizada de bugs, análise de complexidade ciclomática e sugestão de refatorações.",
      relatedTechnologies: [
        "Code Analysis",
        "SonarQube",
        "GitHub Copilot",
        "OpenCode",
        "Cursor",
        "Automated Testing",
      ],
    },
];
