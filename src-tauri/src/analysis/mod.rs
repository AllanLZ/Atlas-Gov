use rusqlite::Result;
use crate::db::Database;
use crate::models::{OverallHealthScore, PurchasingPowerResult, SectorScore};

pub struct AnalysisEngine;

impl AnalysisEngine {
    pub fn calculate_health_score(db: &Database) -> Result<OverallHealthScore> {
        let mut sectors = Vec::new();

        // 1. Custo de Vida & Inflação (Série 433 do BCB / IPCA)
        let ipca_indicators = db.get_economic_indicators(Some("inflacao"), None, None)?;
        let mut ipca_score = 6.0;
        let mut ipca_trend = "stable".to_string();
        let mut ipca_metric = "Aguardando dados".to_string();

        if !ipca_indicators.is_empty() {
            let last_recent: Vec<&_> = ipca_indicators.iter().rev().take(12).collect();
            let avg_ipca: f64 = last_recent.iter().map(|i| i.value).sum::<f64>() / last_recent.len() as f64;
            let last_val = last_recent.first().map(|i| i.value).unwrap_or(0.0);
            ipca_metric = format!("IPCA Médio Recente: {:.2}% a.m. (Último: {:.2}%)", avg_ipca, last_val);

            // Se a média mensal for <= 0.35% (aprox 4.2% ao ano), score alto
            if avg_ipca <= 0.35 && avg_ipca > 0.0 {
                ipca_score = 8.5;
                ipca_trend = "improving".to_string();
            } else if avg_ipca <= 0.50 {
                ipca_score = 6.5;
                ipca_trend = "stable".to_string();
            } else {
                ipca_score = 4.0;
                ipca_trend = "declining".to_string();
            }
        }

        sectors.push(SectorScore {
            sector: "Preços & Custo de Vida".into(),
            score: ipca_score,
            trend: ipca_trend,
            description: "Mede o impacto da inflação (IPCA) no bolso do consumidor brasileiro.".into(),
            key_metric: ipca_metric,
        });

        // 2. Política Monetária & Juros (SELIC)
        let juros_indicators = db.get_economic_indicators(Some("juros"), None, None)?;
        let mut juros_score = 6.0;
        let mut juros_trend = "stable".to_string();
        let mut juros_metric = "Aguardando dados".to_string();

        if let Some(latest) = juros_indicators.last() {
            juros_metric = format!("SELIC: {:.2}% a.a. em {}", latest.value, latest.date);
            if latest.value <= 8.0 {
                juros_score = 8.5;
                juros_trend = "improving".to_string();
            } else if latest.value <= 11.5 {
                juros_score = 6.5;
                juros_trend = "stable".to_string();
            } else {
                juros_score = 4.5;
                juros_trend = "declining".to_string();
            }
        }

        sectors.push(SectorScore {
            sector: "Crédito & Juros (SELIC)".into(),
            score: juros_score,
            trend: juros_trend,
            description: "Nível da taxa básica de juros que impacta empréstimos, consumo e dívida pública.".into(),
            key_metric: juros_metric,
        });

        // 3. Atividade Econômica & PIB
        let pib_indicators = db.get_economic_indicators(Some("pib"), None, None)?;
        let mut pib_score = 6.0;
        let mut pib_trend = "stable".to_string();
        let mut pib_metric = "Aguardando dados".to_string();

        if let Some(latest) = pib_indicators.last() {
            pib_metric = format!("Última Variação: {:.2}% ({})", latest.value, latest.date);
            if latest.value >= 2.5 {
                pib_score = 8.5;
                pib_trend = "improving".to_string();
            } else if latest.value > 0.5 {
                pib_score = 6.5;
                pib_trend = "stable".to_string();
            } else {
                pib_score = 3.5;
                pib_trend = "declining".to_string();
            }
        }

        sectors.push(SectorScore {
            sector: "Crescimento & Produção (PIB)".into(),
            score: pib_score,
            trend: pib_trend,
            description: "Crescimento da produção nacional, indústria, comércio e serviços.".into(),
            key_metric: pib_metric,
        });

        // 4. Produtividade & Atividade Legislativa
        let props = db.get_propositions(None, None, None, Some(500))?;
        let votes = db.get_votes(Some(100))?;
        let approved_count = props.iter().filter(|p| {
            let st = p.status.as_deref().unwrap_or("").to_lowercase();
            st.contains("aprovad") || st.contains("promulgado") || st.contains("sancionad")
        }).count();

        let leg_score = if props.is_empty() {
            5.0
        } else {
            let ratio = (approved_count as f64) / (props.len() as f64);
            (5.0 + ratio * 20.0).clamp(4.0, 9.0)
        };

        sectors.push(SectorScore {
            sector: "Atividade Legislativa & Reformas".into(),
            score: leg_score,
            trend: if leg_score >= 6.5 { "improving".into() } else { "stable".into() },
            description: "Avanço e votação de leis, PECs e medidas provisórias no Congresso Nacional.".into(),
            key_metric: format!("{} proposições registradas | {} votações em plenário", props.len(), votes.len()),
        });

        // Score Global
        let overall_score = if sectors.is_empty() {
            5.0
        } else {
            sectors.iter().map(|s| s.score).sum::<f64>() / sectors.len() as f64
        };

        let status = if overall_score >= 7.0 {
            "Em Evolução Positiva"
        } else if overall_score >= 5.0 {
            "Cenário de Estabilidade / Desafios Moderados"
        } else {
            "Em Alerta / Declínio Econômico"
        };

        let summary = format!(
            "Avaliação consolidada de {} setores com base em séries do Banco Central, IBGE e Congresso Nacional.",
            sectors.len()
        );

        Ok(OverallHealthScore {
            overall_score: (overall_score * 10.0).round() / 10.0,
            status: status.into(),
            summary,
            sectors,
        })
    }

    pub fn calculate_purchasing_power(
        db: &Database,
        base_year: i32,
        compare_year: i32,
        base_value: f64,
    ) -> Result<PurchasingPowerResult> {
        let start_date = format!("{}-01-01", base_year.min(compare_year));
        let end_date = format!("{}-12-31", base_year.max(compare_year));

        let ipca_list = db.get_economic_indicators(Some("inflacao"), Some(&start_date), Some(&end_date))?;

        // Calcula fator acumulado de inflação
        let mut compound_factor = 1.0;
        for item in &ipca_list {
            if item.indicator_code == "433" || item.indicator_code == "7060" {
                compound_factor *= 1.0 + (item.value / 100.0);
            }
        }

        // Se não tiver dados locais suficientes, usa média histórica de referência (aprox 5.5% a.a.)
        if compound_factor == 1.0 {
            let years_diff = (compare_year - base_year).abs() as f64;
            compound_factor = (1.055_f64).powf(years_diff);
        }

        let adjusted_value = base_value * compound_factor;
        let accumulated_inflation_pct = (compound_factor - 1.0) * 100.0;
        let loss_of_purchasing_power_pct = (1.0 - (1.0 / compound_factor)) * 100.0;

        Ok(PurchasingPowerResult {
            base_year,
            compare_year,
            base_value,
            adjusted_value: (adjusted_value * 100.0).round() / 100.0,
            accumulated_inflation_pct: (accumulated_inflation_pct * 10.0).round() / 10.0,
            loss_of_purchasing_power_pct: (loss_of_purchasing_power_pct * 10.0).round() / 10.0,
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_purchasing_power_calculation() {
        let db = Database::new().unwrap();
        let res = AnalysisEngine::calculate_purchasing_power(&db, 2010, 2024, 1000.0).unwrap();
        assert_eq!(res.base_year, 2010);
        assert_eq!(res.compare_year, 2024);
        assert!(res.adjusted_value > 1000.0);
        assert!(res.accumulated_inflation_pct > 0.0);
        assert!(res.loss_of_purchasing_power_pct > 0.0);
    }

    #[test]
    fn test_health_score_generation() {
        let db = Database::new().unwrap();
        let health = AnalysisEngine::calculate_health_score(&db).unwrap();
        assert!(health.overall_score >= 0.0 && health.overall_score <= 10.0);
        assert!(!health.sectors.is_empty());
    }
}
