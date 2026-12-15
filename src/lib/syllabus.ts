export interface SyllabusTopic {
  id: string;
  label: string;
}
export interface SyllabusSection {
  id: string;
  title: string;
  topics: SyllabusTopic[];
}

// Mirrors the GK syllabus used by the AI quiz flows ("General Awareness and Contemporary Issues").
export const gkSyllabusSection: SyllabusSection = {
  id: 'gk',
  title: 'General Awareness and Contemporary Issues',
  topics: [
    { id: '1.1', label: 'Physical, socio-cultural and economic geography and demography of Nepal' },
    { id: '1.2', label: 'Major natural resources of Nepal' },
    { id: '1.3', label: 'Geographical diversity, climatic conditions, and livelihood & lifestyle of people' },
    { id: '1.4', label: 'Notable events and personalities, social, cultural and economic conditions in modern history of Nepal' },
    { id: '1.5', label: 'Current periodical plan of Nepal' },
    { id: '1.6', label: 'Information on sustainable development, environment, pollution, climate change, biodiversity, science and technology' },
    { id: '1.7', label: "Nepal's international affairs and general information on the UNO, SAARC & BIMSTEC" },
    { id: '1.8', label: 'The Constitution of Nepal (From Part 1 to 5 and Schedules)' },
    { id: '1.9', label: 'Governance system and Government (Federal, Provincial and Local)' },
    { id: '1.10', label: 'Provisions of civil service act and regulation relating to constitution of civil service, organisational structure, posts of service, fulfillment of vacancy and code of conduct' },
    { id: '1.11', label: 'Functional scope of public services' },
    { id: '1.12', label: 'Public Service Charter' },
    { id: '1.13', label: 'Concept, objective and importance of public policy' },
    { id: '1.14', label: 'Fundamentals of management: planning, organizing, directing, controlling, coordinating, decision making, motivation and leadership' },
    { id: '1.15', label: 'Government planning, budgeting and accounting system' },
    { id: '1.16', label: 'Major events and current affairs of national and international importance' },
  ],
};
