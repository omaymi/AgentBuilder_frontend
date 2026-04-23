import type { NodeTemplate } from '../types';
import lien from '../assets/lien.png';
import search from '../assets/search-engine-optimization.png';
import monde from '../assets/monde.png';
import tool from '../assets/en-construction.png';
import conditional from '../assets/structure.png';
import humanInput from '../assets/robinet.png';

export const nodeTemplates: NodeTemplate[] = [
  {
    type: 'llm',
    label: 'LLM Call',
    description: 'Appeler un modèle de langage (Qwen ,GPT, etc.)',
    icon: lien,
    color: '#db8d06ff',
    defaultConfig: {
      model: 'Qwen2.5-7B-Instruct',
      temperature: 0.7,
      maxTokens: 1000,
      systemPrompt: '',
    },
    configSchema: [
      {
        name: 'model',
        label: 'Modèle',
        type: 'select',
        defaultValue: 'Qwen2.5-7B-Instruct',
        options: [
          { value: 'Qwen2.5-7B-Instruct', label: 'Qwen2.5-7B-Instruct' },
          { value: 'gpt-3.5-turbo', label: 'gpt-3.5-turbo' },
        ],
      },
      {
        name: 'temperature',
        label: 'Température',
        type: 'slider',
        defaultValue: 0.7,
        min: 0,
        max: 2,
        step: 0.1,
        description: 'Contrôle la créativité (0 = déterministe, 2 = très créatif)',
      },
      {
        name: 'maxTokens',
        label: 'Tokens maximum',
        type: 'number',
        defaultValue: 1000,
        min: 1,
        max: 4000,
      },
      {
        name: 'systemPrompt',
        label: 'Prompt système',
        type: 'textarea',
        defaultValue: '',
        placeholder: 'Instructions pour le modèle...',
      },
    ],
  },
  {
    type: 'vectorSearch',
    label: 'Vector Search',
    description: 'Recherche sémantique dans une base vectorielle',
    icon: search,
    color: '#db8d06ff',
    defaultConfig: {
      collection: '',
      topK: 5,
      scoreThreshold: 0.7,
    },
    configSchema: [
      {
        name: 'collection',
        label: 'Collection',
        type: 'text',
        defaultValue: '',
        placeholder: 'Nom de la collection...',
      },
      {
        name: 'topK',
        label: 'Nombre de résultats',
        type: 'number',
        defaultValue: 5,
        min: 1,
        max: 20,
      },
      {
        name: 'scoreThreshold',
        label: 'Seuil de score',
        type: 'slider',
        defaultValue: 0.7,
        min: 0,
        max: 1,
        step: 0.05,
        description: 'Score minimum de similarité',
      },
    ],
  },
  {
    type: 'webSearch',
    label: 'Web Search',
    description: 'Recherche sur le web',
    icon: monde,
    color: '#db8d06ff',
    defaultConfig: {
      engine: 'google',
      maxResults: 5,
    },
    configSchema: [
      {
        name: 'engine',
        label: 'Moteur de recherche',
        type: 'select',
        defaultValue: 'google',
        options: [
          { value: 'google', label: 'Google' },
          { value: 'bing', label: 'Bing' },
          { value: 'duckduckgo', label: 'DuckDuckGo' },
        ],
      },
      {
        name: 'maxResults',
        label: 'Résultats maximum',
        type: 'number',
        defaultValue: 5,
        min: 1,
        max: 10,
      },
    ],
  },
  {
    type: 'tool',
    label: 'Tool Call',
    description: 'Appeler un outil ou une fonction externe',
    icon: tool,
    color: '#db8d06ff',
    defaultConfig: {
      toolName: '',
      parameters: '{}',
    },
    configSchema: [
      {
        name: 'toolName',
        label: 'Nom de l\'outil',
        type: 'text',
        defaultValue: '',
        placeholder: 'calculator, api_call, etc.',
      },
      {
        name: 'parameters',
        label: 'Paramètres (JSON)',
        type: 'textarea',
        defaultValue: '{}',
        placeholder: '{"param1": "value1"}',
      },
    ],
  },
  {
    type: 'conditional',
    label: 'Conditional',
    description: 'Branchement conditionnel basé sur une condition',
    icon: conditional,
    color: '#db8d06ff',
    defaultConfig: {
      condition: '',
      operator: 'contains',
    },
    configSchema: [
      {
        name: 'condition',
        label: 'Condition',
        type: 'text',
        defaultValue: '',
        placeholder: 'Expression à évaluer...',
      },
      {
        name: 'operator',
        label: 'Opérateur',
        type: 'select',
        defaultValue: 'contains',
        options: [
          { value: 'equals', label: 'Égal à' },
          { value: 'contains', label: 'Contient' },
          { value: 'greater', label: 'Supérieur à' },
          { value: 'less', label: 'Inférieur à' },
        ],
      },
    ],
  },
  {
    type: 'humanInput',
    label: 'Human Input',
    description: 'Demander une intervention humaine',
    icon: humanInput,
    color: '#db8d06ff',
    defaultConfig: {
      prompt: 'Veuillez fournir votre réponse',
      timeout: 300,
    },
    configSchema: [
      {
        name: 'prompt',
        label: 'Message à l\'utilisateur',
        type: 'textarea',
        defaultValue: 'Veuillez fournir votre réponse',
        placeholder: 'Message affiché à l\'utilisateur...',
      },
      {
        name: 'timeout',
        label: 'Timeout (secondes)',
        type: 'number',
        defaultValue: 300,
        min: 10,
        max: 3600,
      },
    ],
  },
];
