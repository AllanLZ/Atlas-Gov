use tauri::{AppHandle, Emitter, State};
use crate::analysis::AnalysisEngine;
use crate::collectors::*;
use crate::db::Database;
use crate::models::*;

#[tauri::command]
pub async fn get_economic_indicators(
    db: State<'_, Database>,
    category: Option<String>,
    start_date: Option<String>,
    end_date: Option<String>,
) -> Result<Vec<EconomicIndicator>, String> {
    db.get_economic_indicators(category.as_deref(), start_date.as_deref(), end_date.as_deref())
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_propositions(
    db: State<'_, Database>,
    year: Option<i32>,
    party: Option<String>,
    prop_type: Option<String>,
    limit: Option<i64>,
) -> Result<Vec<Proposition>, String> {
    db.get_propositions(year, party.as_deref(), prop_type.as_deref(), limit)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_votes(
    db: State<'_, Database>,
    limit: Option<i64>,
) -> Result<Vec<VoteRecord>, String> {
    db.get_votes(limit).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_party_stats(
    db: State<'_, Database>,
) -> Result<Vec<PartyStat>, String> {
    db.get_party_stats().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_overall_health_score(
    db: State<'_, Database>,
) -> Result<OverallHealthScore, String> {
    AnalysisEngine::calculate_health_score(&db).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn calculate_purchasing_power(
    db: State<'_, Database>,
    base_year: i32,
    compare_year: i32,
    base_value: f64,
) -> Result<PurchasingPowerResult, String> {
    AnalysisEngine::calculate_purchasing_power(&db, base_year, compare_year, base_value)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_database_stats(
    db: State<'_, Database>,
) -> Result<serde_json::Value, String> {
    let (econ, props, votes) = db.count_records().map_err(|e| e.to_string())?;
    Ok(serde_json::json!({
        "economic_records": econ,
        "propositions_records": props,
        "votes_records": votes,
    }))
}

// ==========================================
// NOVOS COMANDOS: LIDERANÇAS, FISCAL & AMBIENTAL
// ==========================================

#[tauri::command]
pub async fn get_leaders(
    db: State<'_, Database>,
) -> Result<Vec<LeaderProfile>, String> {
    db.get_leaders().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_leader_legal_history(
    db: State<'_, Database>,
    leader_slug: String,
) -> Result<Vec<LegalHistoryItem>, String> {
    db.get_leader_legal_history(&leader_slug).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_mandate_metrics(
    db: State<'_, Database>,
) -> Result<Vec<MandateMetrics>, String> {
    db.get_mandate_metrics().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_states_fiscal(
    db: State<'_, Database>,
) -> Result<Vec<StateFiscalMetric>, String> {
    db.get_states_fiscal().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_federal_accounts(
    db: State<'_, Database>,
) -> Result<Vec<FederalFiscalAccount>, String> {
    db.get_federal_accounts().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_environmental_records(
    db: State<'_, Database>,
) -> Result<Vec<EnvironmentalRecord>, String> {
    db.get_environmental_records().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_natural_resources(
    db: State<'_, Database>,
) -> Result<Vec<NaturalResourceExtraction>, String> {
    db.get_natural_resources().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_market_projections(
    db: State<'_, Database>,
) -> Result<Vec<MarketProjection>, String> {
    db.get_market_projections().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn collect_source(
    app: AppHandle,
    db: State<'_, Database>,
    source: String,
) -> Result<CollectionStatus, String> {
    let db_clone = db.inner().clone();
    let source_clone = source.clone();

    let res = tokio::spawn(async move {
        match source_clone.as_str() {
            "bcb" => {
                let col = BcbCollector::new();
                col.collect_all(&db_clone).await
            }
            "ibge" => {
                let col = IbgeCollector::new();
                col.collect_all(&db_clone).await
            }
            "camara" => {
                let col = CamaraCollector::new();
                col.collect_all(&db_clone).await
            }
            "senado" => {
                let col = SenadoCollector::new();
                col.collect_all(&db_clone).await
            }
            "ipea" => {
                let col = IpeaCollector::new();
                col.collect_all(&db_clone).await
            }
            "inpe" => {
                let col = InpeCollector::new();
                col.collect_all(&db_clone).await
            }
            "siconfi" => {
                let col = SiconfiCollector::new();
                col.collect_all(&db_clone).await
            }
            "focus" => {
                let col = FocusCollector::new();
                col.collect_all(&db_clone).await
            }
            _ => Err("Fonte não reconhecida".into()),
        }
    }).await.map_err(|e| e.to_string())?;

    match res {
        Ok(count) => {
            let status = CollectionStatus {
                source: source.clone(),
                status: "success".into(),
                records: count,
                message: format!("{} registros sincronizados e persistidos no SQLite!", count),
            };
            let _ = app.emit("collection-update", &status);
            Ok(status)
        }
        Err(e) => {
            let status = CollectionStatus {
                source: source.clone(),
                status: "error".into(),
                records: 0,
                message: format!("Erro na coleta: {}", e),
            };
            let _ = app.emit("collection-update", &status);
            Ok(status)
        }
    }
}

#[tauri::command]
pub async fn collect_all_sources(
    app: AppHandle,
    db: State<'_, Database>,
) -> Result<Vec<CollectionStatus>, String> {
    let sources = ["bcb", "ibge", "camara", "senado", "ipea", "inpe", "siconfi", "focus"];
    let mut results = Vec::new();

    for s in sources {
        let _ = app.emit("collection-progress", serde_json::json!({
            "source": s,
            "status": "in_progress"
        }));

        let res = collect_source(app.clone(), db.clone(), s.to_string()).await?;
        results.push(res);
    }

    Ok(results)
}
