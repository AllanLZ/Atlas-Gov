pub mod analysis;
pub mod collectors;
pub mod commands;
pub mod db;
pub mod models;

use db::Database;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let database = Database::new().expect("Falha ao inicializar o banco de dados SQLite");

    tauri::Builder::default()
        .manage(database)
        .invoke_handler(tauri::generate_handler![
            commands::get_economic_indicators,
            commands::get_propositions,
            commands::get_votes,
            commands::get_party_stats,
            commands::get_overall_health_score,
            commands::calculate_purchasing_power,
            commands::get_database_stats,
            commands::collect_source,
            commands::collect_all_sources,
            commands::get_leaders,
            commands::get_leader_legal_history,
            commands::get_mandate_metrics,
            commands::get_states_fiscal,
            commands::get_federal_accounts,
            commands::get_environmental_records,
            commands::get_natural_resources,
            commands::get_market_projections,
        ])
        .run(tauri::generate_context!())
        .expect("Erro ao executar aplicativo Atlas Gov");
}
