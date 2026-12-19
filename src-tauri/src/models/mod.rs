use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EconomicIndicator {
    pub id: i64,
    pub source: String,          // 'bcb', 'ibge', 'ipea'
    pub indicator_code: String,  // Ex: '433', '11', '1846'
    pub indicator_name: String,  // Ex: 'IPCA Mensal', 'SELIC'
    pub category: String,        // 'inflacao', 'pib', 'emprego', 'cambio', 'juros'
    pub date: String,            // YYYY-MM-DD
    pub value: f64,
    pub unit: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Proposition {
    pub id: i64,
    pub external_id: String,
    pub source: String,          // 'camara', 'senado'
    pub prop_type: String,       // 'PL', 'PEC', 'MPV'
    pub number: Option<i64>,
    pub year: i32,
    pub title: Option<String>,
    pub summary: Option<String>,
    pub theme_name: Option<String>,
    pub status: Option<String>,
    pub author_name: Option<String>,
    pub author_party: Option<String>,
    pub presented_at: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoteRecord {
    pub id: i64,
    pub external_id: String,
    pub source: String,
    pub proposition_title: Option<String>,
    pub date: String,
    pub description: Option<String>,
    pub result: Option<String>,
    pub yes_count: Option<i64>,
    pub no_count: Option<i64>,
    pub abstention_count: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IndividualVote {
    pub legislator_name: String,
    pub party: Option<String>,
    pub state: Option<String>,
    pub vote_value: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PartyStat {
    pub party: String,
    pub total_propositions: i64,
    pub approved_propositions: i64,
    pub total_votes_yes: i64,
    pub total_votes_no: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PurchasingPowerResult {
    pub base_year: i32,
    pub compare_year: i32,
    pub base_value: f64,
    pub adjusted_value: f64,
    pub accumulated_inflation_pct: f64,
    pub loss_of_purchasing_power_pct: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SectorScore {
    pub sector: String,
    pub score: f64,          // 0 to 10 scale
    pub trend: String,        // 'improving', 'stable', 'declining'
    pub description: String,
    pub key_metric: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OverallHealthScore {
    pub overall_score: f64,
    pub status: String,       // "Em Evolução", "Estável", "Em Declínio"
    pub summary: String,
    pub sectors: Vec<SectorScore>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CollectionStatus {
    pub source: String,
    pub status: String,
    pub records: usize,
    pub message: String,
}

// ==========================================
// EXPANSÃO: LIDERANÇAS, FISCAL E AMBIENTAL
// ==========================================

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LeaderProfile {
    pub id: i64,
    pub slug: String,
    pub full_name: String,
    pub common_name: String,
    pub role: String,
    pub state_uf: Option<String>,
    pub birth_date: String,
    pub birth_place: String,
    pub profession: Option<String>,
    pub current_party: String,
    pub past_parties: Option<String>,
    pub avatar_url: Option<String>,
    pub bio: Option<String>,
    pub mandate_periods: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LegalHistoryItem {
    pub id: i64,
    pub leader_slug: String,
    pub date: String,
    pub case_title: String,
    pub court: String,
    pub charge_description: String,
    pub was_arrested: bool,
    pub arrest_duration_days: i64,
    pub current_status: String,
    pub legal_outcome_details: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MandateMetrics {
    pub id: i64,
    pub president_slug: String,
    pub mandate_name: String,
    pub start_year: i32,
    pub end_year: i32,
    pub gdp_growth_avg: f64,
    pub inflation_ipca_avg: f64,
    pub selic_rate_avg: f64,
    pub dollar_rate_avg: f64,
    pub unemployment_avg: f64,
    pub public_debt_gdp_end: f64,
    pub total_deforestation_km2: f64,
    pub fire_outbreaks_total: i64,
    pub corporate_card_spent_brl: f64,
    pub bills_sanctioned_count: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StateFiscalMetric {
    pub id: i64,
    pub state_uf: String,
    pub state_name: String,
    pub governor_name: String,
    pub governor_party: String,
    pub year: i32,
    pub current_revenue_bi: f64,       // Em bilhões de R$
    pub budgetary_expense_bi: f64,     // Despesa Liquidada (bi R$)
    pub paid_expenses_bi: f64,         // Contas Efetivamente Pagas (bi R$)
    pub unpaid_expenses_rap_bi: f64,   // Restos a Pagar (Contas deixadas de pagar - bi R$)
    pub investment_amount_bi: f64,     // Investimentos (bi R$)
    pub debt_net_ratio_pct: f64,       // Dívida Consolidada Líquida / RCL (%)
    pub homicide_rate_per_100k: f64,   // Homicídios por 100k hab.
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FederalFiscalAccount {
    pub id: i64,
    pub year: i32,
    pub president_in_charge: String,
    pub committed_amount_bi: f64,        // Empenhado (bi R$)
    pub liquidated_amount_bi: f64,       // Liquidado (bi R$)
    pub paid_amount_bi: f64,             // Efetivamente Pago (bi R$)
    pub unpaid_commitments_rap_bi: f64,  // Restos a Pagar (deixados de pagar - bi R$)
    pub gross_general_debt_pct: f64,     // Dívida Bruta DBGG (% PIB)
    pub primary_balance_bi: f64,         // Superávit/Déficit Primário (bi R$)
    pub corporate_card_bi: f64,          // Cartão Corporativo (milhões R$)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnvironmentalRecord {
    pub id: i64,
    pub year: i32,
    pub biome: String,
    pub deforestation_km2: f64,
    pub fire_spots_count: i64,
    pub president_in_charge: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NaturalResourceExtraction {
    pub id: i64,
    pub year: i32,
    pub oil_barrels_day_k: f64,          // Milhares de barris de petróleo/dia
    pub pre_sal_share_pct: f64,          // Participação do Pré-Sal (%)
    pub iron_ore_million_tons: f64,      // Minério de ferro (milhões de toneladas)
    pub gold_production_tons: f64,       // Ouro (toneladas)
    pub royalties_collected_bi: f64,     // Royalties totais arrecadados (bi R$)
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarketProjection {
    pub id: i64,
    pub indicator: String,               // 'IPCA', 'PIB', 'Cambio', 'Selic'
    pub forecast_year: i32,              // 2026, 2027, 2028
    pub median_value: f64,
    pub min_value: f64,
    pub max_value: f64,
    pub reference_date: String,
}
