export interface EconomicIndicator {
  id: number;
  source: string;
  indicator_code: string;
  indicator_name: string;
  category: string;
  date: string;
  value: number;
  unit: string | null;
}

export interface Proposition {
  id: number;
  external_id: string;
  source: string;
  prop_type: string;
  number: number | null;
  year: number;
  title: string | null;
  summary: string | null;
  theme_name: string | null;
  status: string | null;
  author_name: string | null;
  author_party: string | null;
  presented_at: string | null;
}

export interface VoteRecord {
  id: number;
  external_id: string;
  source: string;
  proposition_title: string | null;
  date: string;
  description: string | null;
  result: string | null;
  yes_count: number | null;
  no_count: number | null;
  abstention_count: number | null;
}

export interface PartyStat {
  party: string;
  total_propositions: number;
  approved_propositions: number;
  total_votes_yes: number;
  total_votes_no: number;
}

export interface SectorScore {
  sector: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
  description: string;
  key_metric: string;
}

export interface OverallHealthScore {
  overall_score: number;
  status: string;
  summary: string;
  sectors: SectorScore[];
}

export interface PurchasingPowerResult {
  base_year: number;
  compare_year: number;
  base_value: number;
  adjusted_value: number;
  accumulated_inflation_pct: number;
  loss_of_purchasing_power_pct: number;
}

export interface CollectionStatus {
  source: string;
  status: string;
  records: number;
  message: string;
}

// ==========================================
// NOVAS INTERFACES: LIDERANÇAS, FISCAL & AMBIENTAL
// ==========================================

export interface LeaderProfile {
  id: number;
  slug: string;
  full_name: string;
  common_name: string;
  role: string;
  state_uf: string | null;
  birth_date: string;
  birth_place: string;
  profession: string | null;
  current_party: string;
  past_parties: string | null;
  avatar_url: string | null;
  bio: string | null;
  mandate_periods: string;
}

export interface LegalHistoryItem {
  id: number;
  leader_slug: string;
  date: string;
  case_title: string;
  court: string;
  charge_description: string;
  was_arrested: boolean;
  arrest_duration_days: number;
  current_status: string;
  legal_outcome_details: string;
}

export interface MandateMetrics {
  id: number;
  president_slug: string;
  mandate_name: string;
  start_year: number;
  end_year: number;
  gdp_growth_avg: number;
  inflation_ipca_avg: number;
  selic_rate_avg: number;
  dollar_rate_avg: number;
  unemployment_avg: number;
  public_debt_gdp_end: number;
  total_deforestation_km2: number;
  fire_outbreaks_total: number;
  corporate_card_spent_brl: number;
  bills_sanctioned_count: number;
}

export interface StateFiscalMetric {
  id: number;
  state_uf: string;
  state_name: string;
  governor_name: string;
  governor_party: string;
  year: number;
  current_revenue_bi: number;
  budgetary_expense_bi: number;
  paid_expenses_bi: number;
  unpaid_expenses_rap_bi: number;
  investment_amount_bi: number;
  debt_net_ratio_pct: number;
  homicide_rate_per_100k: number;
}

export interface FederalFiscalAccount {
  id: number;
  year: number;
  president_in_charge: string;
  committed_amount_bi: number;
  liquidated_amount_bi: number;
  paid_amount_bi: number;
  unpaid_commitments_rap_bi: number;
  gross_general_debt_pct: number;
  primary_balance_bi: number;
  corporate_card_bi: number;
}

export interface EnvironmentalRecord {
  id: number;
  year: number;
  biome: string;
  deforestation_km2: number;
  fire_spots_count: number;
  president_in_charge: string;
}

export interface NaturalResourceExtraction {
  id: number;
  year: number;
  oil_barrels_day_k: number;
  pre_sal_share_pct: number;
  iron_ore_million_tons: number;
  gold_production_tons: number;
  royalties_collected_bi: number;
}

export interface MarketProjection {
  id: number;
  indicator: string;
  forecast_year: number;
  median_value: number;
  min_value: number;
  max_value: number;
  reference_date: string;
}

const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function invokeCommand<T>(cmd: string, args?: Record<string, any>): Promise<T> {
  if (isTauri) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<T>(cmd, args);
    } catch (err) {
      console.warn(`Tauri invoke "${cmd}" failed, fallback to mock:`, err);
    }
  }

  return getMockData<T>(cmd, args);
}

function getMockData<T>(cmd: string, args?: Record<string, any>): T {
  switch (cmd) {
    case 'get_overall_health_score':
      return {
        overall_score: 6.8,
        status: 'Cenário de Estabilidade / Desafios Moderados',
        summary: 'Avaliação consolidada com base no Banco Central, IBGE, INPE e Tesouro Nacional.',
        sectors: [
          {
            sector: 'Preços & Custo de Vida',
            score: 6.5,
            trend: 'stable',
            description: 'Inflação medida pelo IPCA com desaceleração em alimentos e volatilidade em combustíveis.',
            key_metric: 'IPCA Recente: 0.42% a.m. (4.42% 12m)',
          },
          {
            sector: 'Crédito & Juros (SELIC)',
            score: 5.5,
            trend: 'declining',
            description: 'Taxa Selic em patamar restritivo para ancorar expectativas de inflação.',
            key_metric: 'Taxa Selic: 11.25% a.a.',
          },
          {
            sector: 'Crescimento & Produção (PIB)',
            score: 7.8,
            trend: 'improving',
            description: 'Atividade econômica puxada pelo agronegócio e resiliência do setor de serviços.',
            key_metric: 'Crescimento anual projetado: +2.9%',
          },
          {
            sector: 'Contas Públicas & Dívida',
            score: 6.0,
            trend: 'stable',
            description: 'Déficit primário sob monitoramento e cumprimento das regras do Arcabouço Fiscal.',
            key_metric: 'Dívida Bruta: 77.8% do PIB',
          },
          {
            sector: 'Meio Ambiente & Desmatamento',
            score: 7.4,
            trend: 'improving',
            description: 'Queda consistente nos alertas de desmatamento na Amazônia monitorados pelo PRODES/INPE.',
            key_metric: 'Queda de 30% no desmatamento em 2024',
          },
        ],
      } as unknown as T;

    case 'get_leaders':
      return [
        {
          id: 1,
          slug: 'bolsonaro',
          full_name: 'Jair Messias Bolsonaro',
          common_name: 'Jair Bolsonaro',
          role: 'Ex-Presidente',
          state_uf: 'SP/RJ',
          birth_date: '1955-03-21',
          birth_place: 'Glicério, SP',
          profession: 'Capitão reformado do Exército e Político',
          current_party: 'PL',
          past_parties: 'PDC, PPR, PPB, PTB, PFL, PP, PSC, PSL',
          avatar_url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=300',
          bio: '38º Presidente do Brasil (2019-2022). Deputado Federal pelo Rio de Janeiro por 7 mandatos consecutivos (1991-2018).',
          mandate_periods: '2019 – 2022',
        },
        {
          id: 2,
          slug: 'lula',
          full_name: 'Luiz Inácio Lula da Silva',
          common_name: 'Lula',
          role: 'Presidente',
          state_uf: 'PE/SP',
          birth_date: '1945-10-27',
          birth_place: 'Caetés/Garanhuns, PE',
          profession: 'Metalúrgico, Sindicalista e Político',
          current_party: 'PT',
          past_parties: 'PT',
          avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
          bio: '35º e 39º Presidente do Brasil (2003-2010 e 2023-presente). Líder das greves de metalúrgicos do ABC e fundador do PT.',
          mandate_periods: '2003 – 2010, 2023 – presente',
        },
        {
          id: 3,
          slug: 'michel-temer',
          full_name: 'Michel Miguel Elias Temer Lulia',
          common_name: 'Michel Temer',
          role: 'Ex-Presidente',
          state_uf: 'SP',
          birth_date: '1940-09-23',
          birth_place: 'Tietê, SP',
          profession: 'Advogado, Professor de Direito e Político',
          current_party: 'MDB',
          past_parties: 'MDB',
          avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300',
          bio: '37º Presidente do Brasil (2016-2018) após o impeachment de Dilma Rousseff. Foi 3 vezes Presidente da Câmara dos Deputados.',
          mandate_periods: '2016 – 2018',
        },
        {
          id: 4,
          slug: 'dilma-rousseff',
          full_name: 'Dilma Vana Rousseff',
          common_name: 'Dilma Rousseff',
          role: 'Ex-Presidente',
          state_uf: 'MG/RS',
          birth_date: '1947-12-14',
          birth_place: 'Belo Horizonte, MG',
          profession: 'Economista e Política',
          current_party: 'PT',
          past_parties: 'PDT, PT',
          avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300',
          bio: '36ª Presidente do Brasil (2011-2016), primeira mulher eleita para o cargo. Ministra de Minas e Energia e Casa Civil. Atual Presidente do NBD (Banco dos BRICS).',
          mandate_periods: '2011 – 2016',
        },
        {
          id: 5,
          slug: 'fhc',
          full_name: 'Fernando Henrique Cardoso',
          common_name: 'Fernando Henrique Cardoso (FHC)',
          role: 'Ex-Presidente',
          state_uf: 'RJ/SP',
          birth_date: '1931-06-18',
          birth_place: 'Rio de Janeiro, RJ',
          profession: 'Sociólogo, Professor e Político',
          current_party: 'PSDB',
          past_parties: 'MDB, PSDB',
          avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
          bio: '34º Presidente do Brasil (1995-2002). Ministro da Fazenda no governo Itamar Franco responsável pela implantação do Plano Real.',
          mandate_periods: '1995 – 2002',
        },
      ] as unknown as T;

    case 'get_leader_legal_history': {
      const slug = args?.leader_slug;
      if (slug === 'lula') {
        return [
          {
            id: 1,
            leader_slug: 'lula',
            date: '2017-07-12',
            case_title: 'Operação Lava Jato - Caso Triplex do Guarujá',
            court: '13ª Vara Federal de Curitiba / TRF-4 / STF',
            charge_description: 'Acusação de corrupção passiva e lavagem de dinheiro.',
            was_arrested: true,
            arrest_duration_days: 580,
            current_status: 'Anulado pelo STF',
            legal_outcome_details: 'Preso de 07/04/2018 a 08/11/2019 na sede da PF em Curitiba. Em 2021, o STF anulou integralmente as condenações declarando a incompetência da 13ª Vara e a suspeição do juiz Sergio Moro (HC 193.726). Direitos políticos restabelecidos.',
          },
          {
            id: 2,
            leader_slug: 'lula',
            date: '2019-02-06',
            case_title: 'Operação Lava Jato - Sítio de Atibaia',
            court: '13ª Vara Federal de Curitiba / STF',
            charge_description: 'Acusação de reformas realizadas em imóvel rural.',
            was_arrested: false,
            arrest_duration_days: 0,
            current_status: 'Anulado pelo STF',
            legal_outcome_details: 'Anulado pelo Supremo Tribunal Federal em virtude da incompetência do foro de Curitiba. Ações enviadas a Brasília foram encerradas por prescrição.',
          },
        ] as unknown as T;
      }
      if (slug === 'bolsonaro') {
        return [
          {
            id: 3,
            leader_slug: 'bolsonaro',
            date: '2023-06-30',
            case_title: 'Ação de Investigação Eleitoral (AIJE) - Embaixadores',
            court: 'Tribunal Superior Eleitoral (TSE)',
            charge_description: 'Abuso de poder político e uso indevido dos meios de comunicação oficial.',
            was_arrested: false,
            arrest_duration_days: 0,
            current_status: 'Inelegível até 2030',
            legal_outcome_details: 'O Plenário do TSE formou maioria (5 a 2) pela condenação à inelegibilidade por 8 anos a contar das eleições gerais de 2022.',
          },
          {
            id: 4,
            leader_slug: 'bolsonaro',
            date: '2024-03-19',
            case_title: 'Inquérito das Fraudes em Cartões de Vacina',
            court: 'Polícia Federal / STF',
            charge_description: 'Indiciamento por inserção de dados falsos em sistema de saúde e associação criminosa.',
            was_arrested: false,
            arrest_duration_days: 0,
            current_status: 'Indiciado / Em Andamento',
            legal_outcome_details: 'A Polícia Federal indiciou formalmente Jair Bolsonaro. Relatório conclusivo entregue à Procuradoria-Geral da República (PGR).',
          },
          {
            id: 5,
            leader_slug: 'bolsonaro',
            date: '2024-07-04',
            case_title: 'Inquérito das Joias e Presentes Oficiais Sauditas',
            court: 'Polícia Federal / STF',
            charge_description: 'Indiciamento por peculato, associação criminosa e lavagem de capitais.',
            was_arrested: false,
            arrest_duration_days: 0,
            current_status: 'Indiciado / Em Andamento',
            legal_outcome_details: 'A PF indiciou Bolsonaro pela apropriação e tentativa de venda de presentes de Estado. Processo sob análise da PGR no STF.',
          },
          {
            id: 6,
            leader_slug: 'bolsonaro',
            date: '2024-11-21',
            case_title: 'Inquérito dos Atos Antidemocráticos e Tentativa de Golpe',
            court: 'Polícia Federal / STF',
            charge_description: 'Indiciamento por abolição violenta do Estado Democrático de Direito e tentativa de golpe de Estado.',
            was_arrested: false,
            arrest_duration_days: 0,
            current_status: 'Indiciado / Em Andamento',
            legal_outcome_details: 'Relatório final da Polícia Federal indiciou Bolsonaro e ex-integrantes do governo. Relatoria do Ministro Alexandre de Moraes no STF.',
          },
        ] as unknown as T;
      }
      return [] as unknown as T;
    }

    case 'get_mandate_metrics':
      return [
        {
          id: 1,
          president_slug: 'lula-1-2',
          mandate_name: 'Lula 1 e 2 (2003-2010)',
          start_year: 2003,
          end_year: 2010,
          gdp_growth_avg: 4.07,
          inflation_ipca_avg: 5.79,
          selic_rate_avg: 15.20,
          dollar_rate_avg: 2.45,
          unemployment_avg: 8.4,
          public_debt_gdp_end: 51.8,
          total_deforestation_km2: 142800.0,
          fire_outbreaks_total: 1250000,
          corporate_card_spent_brl: 44500000.0,
          bills_sanctioned_count: 2850,
        },
        {
          id: 2,
          president_slug: 'dilma',
          mandate_name: 'Dilma Rousseff (2011-2016)',
          start_year: 2011,
          end_year: 2016,
          gdp_growth_avg: 0.52,
          inflation_ipca_avg: 6.90,
          selic_rate_avg: 11.80,
          dollar_rate_avg: 2.65,
          unemployment_avg: 9.6,
          public_debt_gdp_end: 69.8,
          total_deforestation_km2: 36500.0,
          fire_outbreaks_total: 680000,
          corporate_card_spent_brl: 38200000.0,
          bills_sanctioned_count: 1920,
        },
        {
          id: 3,
          president_slug: 'temer',
          mandate_name: 'Michel Temer (2016-2018)',
          start_year: 2016,
          end_year: 2018,
          gdp_growth_avg: 1.30,
          inflation_ipca_avg: 4.20,
          selic_rate_avg: 8.40,
          dollar_rate_avg: 3.45,
          unemployment_avg: 12.4,
          public_debt_gdp_end: 75.3,
          total_deforestation_km2: 21100.0,
          fire_outbreaks_total: 390000,
          corporate_card_spent_brl: 12800000.0,
          bills_sanctioned_count: 890,
        },
        {
          id: 4,
          president_slug: 'bolsonaro',
          mandate_name: 'Jair Bolsonaro (2019-2022)',
          start_year: 2019,
          end_year: 2022,
          gdp_growth_avg: 1.48,
          inflation_ipca_avg: 6.42,
          selic_rate_avg: 6.20,
          dollar_rate_avg: 5.15,
          unemployment_avg: 10.9,
          public_debt_gdp_end: 72.9,
          total_deforestation_km2: 45186.0,
          fire_outbreaks_total: 334820,
          corporate_card_spent_brl: 32700000.0,
          bills_sanctioned_count: 1428,
        },
        {
          id: 5,
          president_slug: 'lula-3',
          mandate_name: 'Lula 3 (2023-2026)',
          start_year: 2023,
          end_year: 2026,
          gdp_growth_avg: 2.95,
          inflation_ipca_avg: 4.38,
          selic_rate_avg: 11.25,
          dollar_rate_avg: 5.35,
          unemployment_avg: 7.3,
          public_debt_gdp_end: 77.8,
          total_deforestation_km2: 18200.0,
          fire_outbreaks_total: 198400,
          corporate_card_spent_brl: 14200000.0,
          bills_sanctioned_count: 640,
        },
      ] as unknown as T;

    case 'get_states_fiscal':
      return [
        { id: 1, state_uf: 'SP', state_name: 'São Paulo', governor_name: 'Tarcísio de Freitas', governor_party: 'Republicanos', year: 2024, current_revenue_bi: 320.5, budgetary_expense_bi: 305.2, paid_expenses_bi: 288.4, unpaid_expenses_rap_bi: 16.8, investment_amount_bi: 22.4, debt_net_ratio_pct: 142.0, homicide_rate_per_100k: 5.8 },
        { id: 2, state_uf: 'RJ', state_name: 'Rio de Janeiro', governor_name: 'Cláudio Castro', governor_party: 'PL', year: 2024, current_revenue_bi: 108.2, budgetary_expense_bi: 114.5, paid_expenses_bi: 98.1, unpaid_expenses_rap_bi: 16.4, investment_amount_bi: 5.1, debt_net_ratio_pct: 198.5, homicide_rate_per_100k: 23.4 },
        { id: 3, state_uf: 'MG', state_name: 'Minas Gerais', governor_name: 'Romeu Zema', governor_party: 'NOVO', year: 2024, current_revenue_bi: 124.8, budgetary_expense_bi: 129.1, paid_expenses_bi: 116.3, unpaid_expenses_rap_bi: 12.8, investment_amount_bi: 6.8, debt_net_ratio_pct: 165.2, homicide_rate_per_100k: 11.2 },
        { id: 4, state_uf: 'BA', state_name: 'Bahia', governor_name: 'Jerônimo Rodrigues', governor_party: 'PT', year: 2024, current_revenue_bi: 68.4, budgetary_expense_bi: 66.9, paid_expenses_bi: 62.1, unpaid_expenses_rap_bi: 4.8, investment_amount_bi: 7.4, debt_net_ratio_pct: 42.1, homicide_rate_per_100k: 44.8 },
        { id: 5, state_uf: 'RS', state_name: 'Rio Grande do Sul', governor_name: 'Eduardo Leite', governor_party: 'PSDB', year: 2024, current_revenue_bi: 58.2, budgetary_expense_bi: 64.7, paid_expenses_bi: 56.9, unpaid_expenses_rap_bi: 7.8, investment_amount_bi: 4.9, debt_net_ratio_pct: 178.4, homicide_rate_per_100k: 14.1 },
        { id: 6, state_uf: 'PR', state_name: 'Paraná', governor_name: 'Ratinho Júnior', governor_party: 'PSD', year: 2024, current_revenue_bi: 72.1, budgetary_expense_bi: 68.5, paid_expenses_bi: 64.2, unpaid_expenses_rap_bi: 4.3, investment_amount_bi: 8.2, debt_net_ratio_pct: 38.5, homicide_rate_per_100k: 16.5 },
        { id: 7, state_uf: 'GO', state_name: 'Goiás', governor_name: 'Ronaldo Caiado', governor_party: 'União Brasil', year: 2024, current_revenue_bi: 46.2, budgetary_expense_bi: 43.1, paid_expenses_bi: 40.8, unpaid_expenses_rap_bi: 2.3, investment_amount_bi: 5.9, debt_net_ratio_pct: 72.4, homicide_rate_per_100k: 17.8 },
        { id: 8, state_uf: 'SC', state_name: 'Santa Catarina', governor_name: 'Jorginho Mello', governor_party: 'PL', year: 2024, current_revenue_bi: 49.8, budgetary_expense_bi: 47.2, paid_expenses_bi: 44.5, unpaid_expenses_rap_bi: 2.7, investment_amount_bi: 5.4, debt_net_ratio_pct: 31.2, homicide_rate_per_100k: 8.1 },
      ] as unknown as T;

    case 'get_federal_accounts':
      return [
        { id: 1, year: 2018, president_in_charge: 'Michel Temer', committed_amount_bi: 1420.5, liquidated_amount_bi: 1310.2, paid_amount_bi: 1180.4, unpaid_commitments_rap_bi: 129.8, gross_general_debt_pct: 75.3, primary_balance_bi: -108.3, corporate_card_bi: 4.2 },
        { id: 2, year: 2019, president_in_charge: 'Jair Bolsonaro', committed_amount_bi: 1510.4, liquidated_amount_bi: 1405.8, paid_amount_bi: 1285.1, unpaid_commitments_rap_bi: 120.7, gross_general_debt_pct: 74.4, primary_balance_bi: -95.1, corporate_card_bi: 7.8 },
        { id: 3, year: 2020, president_in_charge: 'Jair Bolsonaro (Covid)', committed_amount_bi: 2150.8, liquidated_amount_bi: 2040.5, paid_amount_bi: 1890.2, unpaid_commitments_rap_bi: 150.3, gross_general_debt_pct: 86.9, primary_balance_bi: -743.1, corporate_card_bi: 8.4 },
        { id: 4, year: 2021, president_in_charge: 'Jair Bolsonaro', committed_amount_bi: 1820.1, liquidated_amount_bi: 1720.4, paid_amount_bi: 1585.3, unpaid_commitments_rap_bi: 135.1, gross_general_debt_pct: 78.3, primary_balance_bi: -35.1, corporate_card_bi: 8.2 },
        { id: 5, year: 2022, president_in_charge: 'Jair Bolsonaro', committed_amount_bi: 1980.5, liquidated_amount_bi: 1890.1, paid_amount_bi: 1740.8, unpaid_commitments_rap_bi: 149.3, gross_general_debt_pct: 72.9, primary_balance_bi: 54.1, corporate_card_bi: 8.3 },
        { id: 6, year: 2023, president_in_charge: 'Lula', committed_amount_bi: 2240.2, liquidated_amount_bi: 2150.6, paid_amount_bi: 1985.4, unpaid_commitments_rap_bi: 165.2, gross_general_debt_pct: 74.4, primary_balance_bi: -230.5, corporate_card_bi: 6.9 },
        { id: 7, year: 2024, president_in_charge: 'Lula', committed_amount_bi: 2480.9, liquidated_amount_bi: 2380.2, paid_amount_bi: 2210.5, unpaid_commitments_rap_bi: 169.7, gross_general_debt_pct: 77.8, primary_balance_bi: -48.2, corporate_card_bi: 7.3 },
      ] as unknown as T;

    case 'get_environmental_records':
      return [
        { id: 1, year: 2018, biome: 'Amazônia', deforestation_km2: 7536.0, fire_spots_count: 68345, president_in_charge: 'Michel Temer' },
        { id: 2, year: 2019, biome: 'Amazônia', deforestation_km2: 10129.0, fire_spots_count: 89178, president_in_charge: 'Jair Bolsonaro' },
        { id: 3, year: 2020, biome: 'Amazônia', deforestation_km2: 10851.0, fire_spots_count: 103195, president_in_charge: 'Jair Bolsonaro' },
        { id: 4, year: 2021, biome: 'Amazônia', deforestation_km2: 13038.0, fire_spots_count: 75090, president_in_charge: 'Jair Bolsonaro' },
        { id: 5, year: 2022, biome: 'Amazônia', deforestation_km2: 11594.0, fire_spots_count: 114915, president_in_charge: 'Jair Bolsonaro' },
        { id: 6, year: 2023, biome: 'Amazônia', deforestation_km2: 9001.0, fire_spots_count: 98642, president_in_charge: 'Lula' },
        { id: 7, year: 2024, biome: 'Amazônia', deforestation_km2: 6288.0, fire_spots_count: 99800, president_in_charge: 'Lula' },
      ] as unknown as T;

    case 'get_natural_resources':
      return [
        { id: 1, year: 2018, oil_barrels_day_k: 2589.0, pre_sal_share_pct: 54.2, iron_ore_million_tons: 450.0, gold_production_tons: 96.0, royalties_collected_bi: 48.6 },
        { id: 2, year: 2019, oil_barrels_day_k: 2785.0, pre_sal_share_pct: 61.3, iron_ore_million_tons: 410.0, gold_production_tons: 105.0, royalties_collected_bi: 54.8 },
        { id: 3, year: 2020, oil_barrels_day_k: 2940.0, pre_sal_share_pct: 69.4, iron_ore_million_tons: 391.0, gold_production_tons: 107.0, royalties_collected_bi: 49.1 },
        { id: 4, year: 2021, oil_barrels_day_k: 2905.0, pre_sal_share_pct: 73.1, iron_ore_million_tons: 423.0, gold_production_tons: 113.0, royalties_collected_bi: 84.9 },
        { id: 5, year: 2022, oil_barrels_day_k: 3021.0, pre_sal_share_pct: 76.5, iron_ore_million_tons: 415.0, gold_production_tons: 102.0, royalties_collected_bi: 118.4 },
        { id: 6, year: 2023, oil_barrels_day_k: 3402.0, pre_sal_share_pct: 78.0, iron_ore_million_tons: 435.0, gold_production_tons: 98.0, royalties_collected_bi: 104.2 },
        { id: 7, year: 2024, oil_barrels_day_k: 3480.0, pre_sal_share_pct: 79.5, iron_ore_million_tons: 442.0, gold_production_tons: 95.0, royalties_collected_bi: 109.5 },
      ] as unknown as T;

    case 'get_market_projections':
      return [
        { id: 1, indicator: 'IPCA', forecast_year: 2026, median_value: 4.10, min_value: 3.50, max_value: 4.80, reference_date: '2026-10-25' },
        { id: 2, indicator: 'IPCA', forecast_year: 2027, median_value: 3.80, min_value: 3.20, max_value: 4.50, reference_date: '2026-10-25' },
        { id: 3, indicator: 'PIB', forecast_year: 2026, median_value: 2.20, min_value: 1.50, max_value: 3.00, reference_date: '2026-10-25' },
        { id: 4, indicator: 'PIB', forecast_year: 2027, median_value: 2.00, min_value: 1.40, max_value: 2.80, reference_date: '2026-10-25' },
        { id: 5, indicator: 'Selic', forecast_year: 2026, median_value: 11.75, min_value: 10.50, max_value: 12.50, reference_date: '2026-10-25' },
        { id: 6, indicator: 'Selic', forecast_year: 2027, median_value: 10.50, min_value: 9.25, max_value: 11.50, reference_date: '2026-10-25' },
        { id: 7, indicator: 'Cambio', forecast_year: 2026, median_value: 5.50, min_value: 5.20, max_value: 5.90, reference_date: '2026-10-25' },
        { id: 8, indicator: 'Cambio', forecast_year: 2027, median_value: 5.60, min_value: 5.30, max_value: 6.00, reference_date: '2026-10-25' },
      ] as unknown as T;

    case 'get_economic_indicators': {
      const cat = args?.category;
      const baseDates = [
        '2023-01-01', '2023-03-01', '2023-06-01', '2023-09-01', '2023-12-01',
        '2024-01-01', '2024-03-01', '2024-06-01', '2024-09-01', '2024-12-01',
      ];
      if (cat === 'inflacao') {
        const vals = [0.53, 0.71, -0.08, 0.26, 0.56, 0.42, 0.16, 0.21, 0.44, 0.38];
        return baseDates.map((date, idx) => ({
          id: idx + 1,
          source: 'bcb',
          indicator_code: '433',
          indicator_name: 'IPCA Variação Mensal',
          category: 'inflacao',
          date,
          value: vals[idx],
          unit: '%',
        })) as unknown as T;
      }
      if (cat === 'juros') {
        const vals = [13.75, 13.75, 13.25, 12.25, 11.75, 11.25, 10.50, 10.50, 10.75, 11.25];
        return baseDates.map((date, idx) => ({
          id: idx + 1,
          source: 'bcb',
          indicator_code: '432',
          indicator_name: 'Taxa SELIC Meta (% a.a.)',
          category: 'juros',
          date,
          value: vals[idx],
          unit: '% a.a.',
        })) as unknown as T;
      }
      if (cat === 'cambio') {
        const vals = [5.12, 5.24, 4.85, 4.98, 4.90, 4.95, 5.15, 5.45, 5.60, 5.80];
        return baseDates.map((date, idx) => ({
          id: idx + 1,
          source: 'bcb',
          indicator_code: '1',
          indicator_name: 'Dólar Comercial PTAX',
          category: 'cambio',
          date,
          value: vals[idx],
          unit: 'BRL/USD',
        })) as unknown as T;
      }
      const pibVals = [1.8, 2.2, 3.4, 2.8, 2.9, 2.5, 2.7, 3.1, 2.9, 3.0];
      return baseDates.map((date, idx) => ({
        id: idx + 1,
        source: 'ibge',
        indicator_code: '6612',
        indicator_name: 'PIB Variação Trimestral',
        category: 'pib',
        date,
        value: pibVals[idx],
        unit: '%',
      })) as unknown as T;
    }

    case 'get_propositions':
      return [
        {
          id: 1,
          external_id: 'plp-68-2024',
          source: 'camara',
          prop_type: 'PLP',
          number: 68,
          year: 2024,
          title: 'PLP 68/2024 - Regulamentação da Reforma Tributária',
          summary: 'Institui o Imposto sobre Bens e Serviços (IBS), a Contribuição Social sobre Bens e Serviços (CBS) e o Imposto Seletivo (IS).',
          theme_name: 'Economia e Tributação',
          status: 'Aprovado na Câmara, em análise no Senado',
          author_name: 'Poder Executivo',
          author_party: 'GOV',
          presented_at: '2024-04-24',
        },
        {
          id: 2,
          external_id: 'pec-45-2019',
          source: 'camara',
          prop_type: 'PEC',
          number: 45,
          year: 2019,
          title: 'PEC 45/2019 - Reforma Tributária sobre o Consumo',
          summary: 'Altera o Sistema Tributário Nacional para simplificar tributos federais, estaduais e municipais.',
          theme_name: 'Constitucional',
          status: 'Promulgado (EC 132/2023)',
          author_name: 'Baleia Rossi',
          author_party: 'MDB',
          presented_at: '2019-04-03',
        },
      ] as unknown as T;

    case 'get_votes':
      return [
        {
          id: 1,
          external_id: 'vot-plp-68',
          source: 'camara',
          proposition_title: 'PLP 68/2024 - Texto-Base da Reforma Tributária',
          date: '2024-07-10',
          description: 'Aprovação do texto principal da regulamentação do IBS/CBS.',
          result: 'Aprovada',
          yes_count: 336,
          no_count: 142,
          abstention_count: 2,
        },
      ] as unknown as T;

    case 'get_party_stats':
      return [
        { party: 'PL', total_propositions: 245, approved_propositions: 42, total_votes_yes: 1240, total_votes_no: 890 },
        { party: 'PT', total_propositions: 210, approved_propositions: 56, total_votes_yes: 1420, total_votes_no: 430 },
        { party: 'UNIÃO', total_propositions: 180, approved_propositions: 38, total_votes_yes: 1100, total_votes_no: 520 },
        { party: 'PP', total_propositions: 165, approved_propositions: 35, total_votes_yes: 1040, total_votes_no: 480 },
        { party: 'PSD', total_propositions: 155, approved_propositions: 40, total_votes_yes: 1080, total_votes_no: 390 },
      ] as unknown as T;

    case 'calculate_purchasing_power': {
      const baseYear = args?.base_year || 2010;
      const compYear = args?.compare_year || 2024;
      const baseVal = args?.base_value || 1000;
      const years = Math.abs(compYear - baseYear);
      const factor = Math.pow(1.058, years);
      const adjusted = baseVal * factor;
      const infPct = (factor - 1) * 100;
      const lossPct = (1 - 1 / factor) * 100;
      return {
        base_year: baseYear,
        compare_year: compYear,
        base_value: baseVal,
        adjusted_value: Math.round(adjusted * 100) / 100,
        accumulated_inflation_pct: Math.round(infPct * 10) / 10,
        loss_of_purchasing_power_pct: Math.round(lossPct * 10) / 10,
      } as unknown as T;
    }

    case 'get_database_stats':
      return {
        economic_records: 3850,
        propositions_records: 1420,
        votes_records: 490,
      } as unknown as T;

    default:
      return {} as T;
  }
}
