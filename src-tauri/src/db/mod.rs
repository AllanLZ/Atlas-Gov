use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use rusqlite::{params, Connection, Result};
use crate::models::*;

#[derive(Clone)]
pub struct Database {
    conn: Arc<Mutex<Connection>>,
}

impl Database {
    pub fn new() -> Result<Self> {
        let db_path = Self::get_db_path();
        if let Some(parent) = db_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }

        let conn = Connection::open(&db_path)?;
        let db = Self {
            conn: Arc::new(Mutex::new(conn)),
        };
        db.init_tables()?;
        db.seed_initial_data()?;
        Ok(db)
    }

    fn get_db_path() -> PathBuf {
        let mut path = dirs_or_local();
        path.push("atlas_gov.sqlite");
        path
    }

    pub fn init_tables(&self) -> Result<()> {
        let conn = self.conn.lock().unwrap();

        conn.execute_batch(
            r#"
            PRAGMA journal_mode = WAL;
            PRAGMA synchronous = NORMAL;

            -- Indicadores Econômicos Gerais
            CREATE TABLE IF NOT EXISTS economic_indicators (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                source TEXT NOT NULL,
                indicator_code TEXT NOT NULL,
                indicator_name TEXT NOT NULL,
                category TEXT NOT NULL,
                date TEXT NOT NULL,
                value REAL NOT NULL,
                unit TEXT,
                collected_at TEXT NOT NULL DEFAULT (datetime('now')),
                UNIQUE(source, indicator_code, date)
            );

            -- Proposições Legislativas
            CREATE TABLE IF NOT EXISTS propositions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                external_id TEXT NOT NULL,
                source TEXT NOT NULL,
                prop_type TEXT NOT NULL,
                number INTEGER,
                year INTEGER NOT NULL,
                title TEXT,
                summary TEXT,
                theme_name TEXT,
                status TEXT,
                author_name TEXT,
                author_party TEXT,
                presented_at TEXT,
                collected_at TEXT NOT NULL DEFAULT (datetime('now')),
                UNIQUE(source, external_id)
            );

            -- Votações Nominais
            CREATE TABLE IF NOT EXISTS votes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                external_id TEXT NOT NULL,
                source TEXT NOT NULL,
                proposition_title TEXT,
                date TEXT NOT NULL,
                description TEXT,
                result TEXT,
                yes_count INTEGER,
                no_count INTEGER,
                abstention_count INTEGER,
                collected_at TEXT NOT NULL DEFAULT (datetime('now')),
                UNIQUE(source, external_id)
            );

            -- Votos Individuais por Parlamentar
            CREATE TABLE IF NOT EXISTS individual_votes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                vote_external_id TEXT NOT NULL,
                legislator_name TEXT NOT NULL,
                party TEXT,
                state TEXT,
                vote_value TEXT NOT NULL,
                UNIQUE(vote_external_id, legislator_name)
            );

            -- Partidos
            CREATE TABLE IF NOT EXISTS parties (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                abbreviation TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                total_deputies INTEGER DEFAULT 0
            );

            -- 1. Perfis de Lideranças (Presidentes e Governadores)
            CREATE TABLE IF NOT EXISTS leaders_profile (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT NOT NULL UNIQUE,
                full_name TEXT NOT NULL,
                common_name TEXT NOT NULL,
                role TEXT NOT NULL,
                state_uf TEXT,
                birth_date TEXT NOT NULL,
                birth_place TEXT NOT NULL,
                profession TEXT,
                current_party TEXT NOT NULL,
                past_parties TEXT,
                avatar_url TEXT,
                bio TEXT,
                mandate_periods TEXT NOT NULL
            );

            -- 2. Histórico Judicial, Inquéritos e Decisões Oficiais
            CREATE TABLE IF NOT EXISTS leaders_legal_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                leader_slug TEXT NOT NULL,
                date TEXT NOT NULL,
                case_title TEXT NOT NULL,
                court TEXT NOT NULL,
                charge_description TEXT NOT NULL,
                was_arrested BOOLEAN DEFAULT 0,
                arrest_duration_days INTEGER DEFAULT 0,
                current_status TEXT NOT NULL,
                legal_outcome_details TEXT NOT NULL
            );

            -- 3. Métricas Consolidadas de Mandatos Presidenciais
            CREATE TABLE IF NOT EXISTS presidential_mandates_metrics (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                president_slug TEXT NOT NULL UNIQUE,
                mandate_name TEXT NOT NULL,
                start_year INTEGER NOT NULL,
                end_year INTEGER NOT NULL,
                gdp_growth_avg REAL,
                inflation_ipca_avg REAL,
                selic_rate_avg REAL,
                dollar_rate_avg REAL,
                unemployment_avg REAL,
                public_debt_gdp_end REAL,
                total_deforestation_km2 REAL,
                fire_outbreaks_total INTEGER,
                corporate_card_spent_brl REAL,
                bills_sanctioned_count INTEGER
            );

            -- 4. Finanças e Contas dos Estados (SICONFI / Governadores)
            CREATE TABLE IF NOT EXISTS states_fiscal (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                state_uf TEXT NOT NULL,
                state_name TEXT NOT NULL,
                governor_name TEXT NOT NULL,
                governor_party TEXT NOT NULL,
                year INTEGER NOT NULL,
                current_revenue_bi REAL NOT NULL,
                budgetary_expense_bi REAL NOT NULL,
                paid_expenses_bi REAL NOT NULL,
                unpaid_expenses_rap_bi REAL NOT NULL,
                investment_amount_bi REAL NOT NULL,
                debt_net_ratio_pct REAL NOT NULL,
                homicide_rate_per_100k REAL NOT NULL,
                UNIQUE(state_uf, year)
            );

            -- 5. Contas da União (Pagas vs Restos a Pagar / Dívida)
            CREATE TABLE IF NOT EXISTS federal_fiscal_accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                year INTEGER NOT NULL UNIQUE,
                president_in_charge TEXT NOT NULL,
                committed_amount_bi REAL NOT NULL,
                liquidated_amount_bi REAL NOT NULL,
                paid_amount_bi REAL NOT NULL,
                unpaid_commitments_rap_bi REAL NOT NULL,
                gross_general_debt_pct REAL NOT NULL,
                primary_balance_bi REAL NOT NULL,
                corporate_card_bi REAL NOT NULL
            );

            -- 6. Indicadores Ambientais (INPE PRODES & BDQueimadas)
            CREATE TABLE IF NOT EXISTS environmental_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                year INTEGER NOT NULL,
                biome TEXT NOT NULL,
                deforestation_km2 REAL NOT NULL,
                fire_spots_count INTEGER NOT NULL,
                president_in_charge TEXT NOT NULL,
                UNIQUE(year, biome)
            );

            -- 7. Riquezas Naturais (Petróleo Pré-Sal e Mineração)
            CREATE TABLE IF NOT EXISTS natural_resources (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                year INTEGER NOT NULL UNIQUE,
                oil_barrels_day_k REAL NOT NULL,
                pre_sal_share_pct REAL NOT NULL,
                iron_ore_million_tons REAL NOT NULL,
                gold_production_tons REAL NOT NULL,
                royalties_collected_bi REAL NOT NULL
            );

            -- 8. Projeções de Mercado (Boletim Focus BCB)
            CREATE TABLE IF NOT EXISTS market_projections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                indicator TEXT NOT NULL,
                forecast_year INTEGER NOT NULL,
                median_value REAL NOT NULL,
                min_value REAL NOT NULL,
                max_value REAL NOT NULL,
                reference_date TEXT NOT NULL,
                UNIQUE(indicator, forecast_year, reference_date)
            );

            CREATE INDEX IF NOT EXISTS idx_econ_cat_date ON economic_indicators(category, date);
            CREATE INDEX IF NOT EXISTS idx_props_year ON propositions(year);
            CREATE INDEX IF NOT EXISTS idx_votes_date ON votes(date);
            CREATE INDEX IF NOT EXISTS idx_legal_leader ON leaders_legal_history(leader_slug);
            CREATE INDEX IF NOT EXISTS idx_states_uf ON states_fiscal(state_uf);
            CREATE INDEX IF NOT EXISTS idx_env_year ON environmental_records(year);
            "#
        )?;

        Ok(())
    }

    pub fn seed_initial_data(&self) -> Result<()> {
        let conn = self.conn.lock().unwrap();

        let count: i64 = conn.query_row("SELECT COUNT(*) FROM leaders_profile", [], |r| r.get(0))?;
        if count > 0 {
            return Ok(()); // Já populado
        }

        // 1. Seed Lideranças (Presidentes)
        conn.execute(
            "INSERT INTO leaders_profile (slug, full_name, common_name, role, state_uf, birth_date, birth_place, profession, current_party, past_parties, avatar_url, bio, mandate_periods)
             VALUES 
             ('jair-bolsonaro', 'Jair Messias Bolsonaro', 'Jair Bolsonaro', 'Ex-Presidente', 'SP/RJ', '1955-03-21', 'Glicério, SP', 'Capitão reformado do Exército e Político', 'PL', 'PDC, PPR, PPB, PTB, PFL, PP, PSC, PSL', 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=300', '38º Presidente do Brasil (2019-2022). Deputado Federal pelo Rio de Janeiro por 7 mandatos (1991-2018).', '2019 – 2022'),
             ('lula', 'Luiz Inácio Lula da Silva', 'Lula', 'Presidente', 'PE/SP', '1945-10-27', 'Caetés/Garanhuns, PE', 'Metalúrgico, Sindicalista e Político', 'PT', 'PT', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300', '35º e 39º Presidente do Brasil (2003-2010 e 2023-presente). Fundador do Partido dos Trabalhadores (PT) e líder sindical do ABC Paulista.', '2003 – 2010, 2023 – presente'),
             ('michel-temer', 'Michel Miguel Elias Temer Lulia', 'Michel Temer', 'Ex-Presidente', 'SP', '1940-09-23', 'Tietê, SP', 'Advogado, Professor de Direito e Político', 'MDB', 'MDB', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300', '37º Presidente do Brasil (2016-2018) após o impeachment de Dilma Rousseff. Foi 3 vezes Presidente da Câmara dos Deputados.', '2016 – 2018'),
             ('dilma-rousseff', 'Dilma Vana Rousseff', 'Dilma Rousseff', 'Ex-Presidente', 'MG/RS', '1947-12-14', 'Belo Horizonte, MG', 'Economista e Política', 'PT', 'PDT, PT', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300', '36ª Presidente do Brasil (2011-2016), primeira mulher eleita para o cargo. Ministra de Minas e Energia e Casa Civil. Atual Presidente do NBD (Banco dos BRICS).', '2011 – 2016'),
             ('fhc', 'Fernando Henrique Cardoso', 'Fernando Henrique Cardoso (FHC)', 'Ex-Presidente', 'RJ/SP', '1931-06-18', 'Rio de Janeiro, RJ', 'Sociólogo, Professor e Político', 'PSDB', 'MDB, PSDB', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300', '34º Presidente do Brasil (1995-2002). Ministro da Fazenda no governo Itamar Franco responsável pela implantação do Plano Real.', '1995 – 2002')",
            [],
        )?;

        // 2. Seed Histórico Jurídico / Decisões Oficiais dos Tribunais
        conn.execute(
            "INSERT INTO leaders_legal_history (leader_slug, date, case_title, court, charge_description, was_arrested, arrest_duration_days, current_status, legal_outcome_details)
             VALUES
             ('lula', '2017-07-12', 'Operação Lava Jato - Caso Triplex do Guarujá', '13ª Vara Federal de Curitiba / TRF-4 / STF', 'Acusação de corrupção passiva e lavagem de dinheiro.', 1, 580, 'Anulado pelo STF', 'Preso de 07/04/2018 a 08/11/2019 na PF de Curitiba. Em 2021, o STF anulou todas as condenações declarando a incompetência do foro de Curitiba e a suspeição do juiz Sergio Moro (HC 193.726). Direitos políticos plenamente restabelecidos.'),
             ('lula', '2019-02-06', 'Operação Lava Jato - Sítio de Atibaia', '13ª Vara Federal de Curitiba / STF', 'Acusação de reformas custeadas por empreiteiras no imóvel rural.', 0, 0, 'Anulado pelo STF', 'Processo anulado pelo Plenário do STF em razão da incompetência territorial da 13ª Vara de Curitiba. Ações enviadas à Justiça Federal de Brasília foram arquivadas por prescrição.'),
             ('bolsonaro', '2023-06-30', 'Ação de Investigação Judicial Eleitoral (AIJE) - Embaixadores', 'Tribunal Superior Eleitoral (TSE)', 'Acusação de abuso de poder político e uso indevido dos meios de comunicação por reunião no Alvorada.', 0, 0, 'Inelegível até 2030', 'O TSE formou maioria (5 a 2) declarando a inelegibilidade de Jair Bolsonaro pelo prazo de 8 anos a contar das Eleições de 2022.'),
             ('bolsonaro', '2024-03-19', 'Inquérito das Fraudes em Cartões de Vacina da Covid-19', 'Polícia Federal / STF', 'Indiciamento pela Polícia Federal por inserção de dados falsos em sistema público e associação criminosa.', 0, 0, 'Indiciado / Em Andamento', 'A Polícia Federal concluiu o relatório e enviou ao Procurador-Geral da República (PGR) para deliberação de denúncia formal ou arquivamento.'),
             ('bolsonaro', '2024-07-04', 'Inquérito das Joias e Presentes Oficiais Sauditas', 'Polícia Federal / STF', 'Indiciamento pela Polícia Federal por peculato, associação criminosa e lavagem de dinheiro.', 0, 0, 'Indiciado / Em Andamento', 'Relatório da PF concluiu pela apropriação indevida de bens de alto valor do acervo público. O caso aguarda manifestação da Procuradoria-Geral da República no STF.'),
             ('bolsonaro', '2024-11-21', 'Inquérito do 8 de Janeiro e Tentativa de Golpe', 'Polícia Federal / STF', 'Indiciamento por abolição violenta do Estado Democrático de Direito e tentativa de golpe de Estado.', 0, 0, 'Indiciado / Em Andamento', 'Polícia Federal indiciou formalmente Bolsonaro e ex-ministros. Processo sob relatoria do Ministro Alexandre de Moraes no STF.'),
             ('michel-temer', '2019-03-21', 'Operação Descontaminação (Desdobramento Lava Jato RJ)', '7ª Vara Federal do Rio / TRF-2', 'Acusação de liderança de organização criminosa ligada a contratos da Eletronuclear.', 1, 10, 'Absolvido / Trancado', 'Preso preventivamente em 21/03/2019 e solto 4 dias depois por liminar do TRF-2; preso novamente em maio de 2019 por 6 dias e revogada pelo STJ. Posteriormente, Temer foi sumariamente absolvido pela Justiça Federal do DF por falta de provas.'),
             ('dilma-rousseff', '2016-08-31', 'Processo de Impeachment no Senado Federal', 'Senado Federal (Presidido pelo STF)', 'Crime de responsabilidade fiscal por edição de decretos de crédito suplementar sem aval do Congresso e pedaladas fiscais.', 0, 0, 'Mandato Cassado (Sem perda de direitos)', 'O Senado Federal aprovou a cassação do mandato presidencial por 61 votos a 20. Em votação fatiada, os senadores mantiveram a habilitação para exercício de funções públicas. Em 2023, o TRF-1 manteve o arquivamento de ação por improbidade sobre o tema.')",
            [],
        )?;

        // 3. Seed Comparativo de Mandatos Presidenciais
        conn.execute(
            "INSERT INTO presidential_mandates_metrics (president_slug, mandate_name, start_year, end_year, gdp_growth_avg, inflation_ipca_avg, selic_rate_avg, dollar_rate_avg, unemployment_avg, public_debt_gdp_end, total_deforestation_km2, fire_outbreaks_total, corporate_card_spent_brl, bills_sanctioned_count)
             VALUES
             ('lula-1-2', 'Lula 1 e 2 (2003-2010)', 2003, 2010, 4.07, 5.79, 15.20, 2.45, 8.4, 51.8, 142800.0, 1250000, 44500000.0, 2850),
             ('dilma', 'Dilma Rousseff (2011-2016)', 2011, 2016, 0.52, 6.90, 11.80, 2.65, 9.6, 69.8, 36500.0, 680000, 38200000.0, 1920),
             ('temer', 'Michel Temer (2016-2018)', 2016, 2018, 1.30, 4.20, 8.40, 3.45, 12.4, 75.3, 21100.0, 390000, 12800000.0, 890),
             ('bolsonaro', 'Jair Bolsonaro (2019-2022)', 2019, 2022, 1.48, 6.42, 6.20, 5.15, 10.9, 72.9, 45186.0, 334820, 32700000.0, 1428),
             ('lula-3', 'Lula 3 (2023-2026)', 2023, 2026, 2.95, 4.38, 11.25, 5.35, 7.3, 77.8, 18200.0, 198400, 14200000.0, 640)",
            [],
        )?;

        // 4. Seed Finanças dos Estados (SICONFI - Contas pagas vs não pagas)
        conn.execute(
            "INSERT INTO states_fiscal (state_uf, state_name, governor_name, governor_party, year, current_revenue_bi, budgetary_expense_bi, paid_expenses_bi, unpaid_expenses_rap_bi, investment_amount_bi, debt_net_ratio_pct, homicide_rate_per_100k)
             VALUES
             ('SP', 'São Paulo', 'Tarcísio de Freitas', 'Republicanos', 2024, 320.5, 305.2, 288.4, 16.8, 22.4, 142.0, 5.8),
             ('RJ', 'Rio de Janeiro', 'Cláudio Castro', 'PL', 2024, 108.2, 114.5, 98.1, 16.4, 5.1, 198.5, 23.4),
             ('MG', 'Minas Gerais', 'Romeu Zema', 'NOVO', 2024, 124.8, 129.1, 116.3, 12.8, 6.8, 165.2, 11.2),
             ('BA', 'Bahia', 'Jerônimo Rodrigues', 'PT', 2024, 68.4, 66.9, 62.1, 4.8, 7.4, 42.1, 44.8),
             ('RS', 'Rio Grande do Sul', 'Eduardo Leite', 'PSDB', 2024, 58.2, 64.7, 56.9, 7.8, 4.9, 178.4, 14.1),
             ('PR', 'Paraná', 'Ratinho Júnior', 'PSD', 2024, 72.1, 68.5, 64.2, 4.3, 8.2, 38.5, 16.5),
             ('PE', 'Pernambuco', 'Raquel Lyra', 'PSDB', 2024, 48.6, 47.9, 43.5, 4.4, 4.2, 49.2, 35.1),
             ('CE', 'Ceará', 'Elmano de Freitas', 'PT', 2024, 41.5, 40.8, 37.9, 2.9, 4.8, 34.1, 32.4),
             ('GO', 'Goiás', 'Ronaldo Caiado', 'União Brasil', 2024, 46.2, 43.1, 40.8, 2.3, 5.9, 72.4, 17.8),
             ('SC', 'Santa Catarina', 'Jorginho Mello', 'PL', 2024, 49.8, 47.2, 44.5, 2.7, 5.4, 31.2, 8.1),
             ('PA', 'Pará', 'Helder Barbalho', 'MDB', 2024, 45.1, 43.8, 40.2, 3.6, 6.1, 28.4, 28.9),
             ('DF', 'Distrito Federal', 'Ibaneis Rocha', 'MDB', 2024, 36.2, 35.1, 33.4, 1.7, 3.8, 22.1, 10.4),
             ('ES', 'Espírito Santo', 'Renato Casagrande', 'PSB', 2024, 28.5, 26.9, 25.1, 1.8, 4.1, 15.2, 22.3),
             ('AM', 'Amazonas', 'Wilson Lima', 'União Brasil', 2024, 29.4, 28.8, 26.2, 2.6, 3.2, 35.4, 36.2)",
            [],
        )?;

        // 5. Seed Contas Públicas Federais (Empenhado vs Liquidado vs Pago vs Restos a Pagar)
        conn.execute(
            "INSERT INTO federal_fiscal_accounts (year, president_in_charge, committed_amount_bi, liquidated_amount_bi, paid_amount_bi, unpaid_commitments_rap_bi, gross_general_debt_pct, primary_balance_bi, corporate_card_bi)
             VALUES
             (2018, 'Michel Temer', 1420.5, 1310.2, 1180.4, 129.8, 75.3, -108.3, 4.2),
             (2019, 'Jair Bolsonaro', 1510.4, 1405.8, 1285.1, 120.7, 74.4, -95.1, 7.8),
             (2020, 'Jair Bolsonaro (Covid)', 2150.8, 2040.5, 1890.2, 150.3, 86.9, -743.1, 8.4),
             (2021, 'Jair Bolsonaro', 1820.1, 1720.4, 1585.3, 135.1, 78.3, -35.1, 8.2),
             (2022, 'Jair Bolsonaro', 1980.5, 1890.1, 1740.8, 149.3, 72.9, 54.1, 8.3),
             (2023, 'Lula', 2240.2, 2150.6, 1985.4, 165.2, 74.4, -230.5, 6.9),
             (2024, 'Lula', 2480.9, 2380.2, 2210.5, 169.7, 77.8, -48.2, 7.3)",
            [],
        )?;

        // 6. Seed Indicadores Ambientais (INPE PRODES e Queimadas)
        conn.execute(
            "INSERT INTO environmental_records (year, biome, deforestation_km2, fire_spots_count, president_in_charge)
             VALUES
             (2016, 'Amazônia', 7893.0, 87400, 'Dilma / Temer'),
             (2017, 'Amazônia', 6947.0, 107439, 'Michel Temer'),
             (2018, 'Amazônia', 7536.0, 68345, 'Michel Temer'),
             (2019, 'Amazônia', 10129.0, 89178, 'Jair Bolsonaro'),
             (2020, 'Amazônia', 10851.0, 103195, 'Jair Bolsonaro'),
             (2021, 'Amazônia', 13038.0, 75090, 'Jair Bolsonaro'),
             (2022, 'Amazônia', 11594.0, 114915, 'Jair Bolsonaro'),
             (2023, 'Amazônia', 9001.0, 98642, 'Lula'),
             (2024, 'Amazônia', 6288.0, 99800, 'Lula'),
             (2022, 'Cerrado', 10688.0, 63400, 'Jair Bolsonaro'),
             (2023, 'Cerrado', 11011.0, 50800, 'Lula'),
             (2024, 'Cerrado', 8170.0, 52100, 'Lula'),
             (2020, 'Pantanal', 0.0, 22116, 'Jair Bolsonaro'),
             (2024, 'Pantanal', 0.0, 14200, 'Lula')",
            [],
        )?;

        // 7. Seed Riquezas Naturais (Petróleo Pré-Sal, Mineração, Royalties)
        conn.execute(
            "INSERT INTO natural_resources (year, oil_barrels_day_k, pre_sal_share_pct, iron_ore_million_tons, gold_production_tons, royalties_collected_bi)
             VALUES
             (2010, 2003.0, 2.1, 370.0, 62.0, 18.4),
             (2015, 2418.0, 26.5, 389.0, 83.0, 24.2),
             (2018, 2589.0, 54.2, 450.0, 96.0, 48.6),
             (2019, 2785.0, 61.3, 410.0, 105.0, 54.8),
             (2020, 2940.0, 69.4, 391.0, 107.0, 49.1),
             (2021, 2905.0, 73.1, 423.0, 113.0, 84.9),
             (2022, 3021.0, 76.5, 415.0, 102.0, 118.4),
             (2023, 3402.0, 78.0, 435.0, 98.0, 104.2),
             (2024, 3480.0, 79.5, 442.0, 95.0, 109.5)",
            [],
        )?;

        // 8. Seed Projeções do Boletim Focus do BCB
        conn.execute(
            "INSERT INTO market_projections (indicator, forecast_year, median_value, min_value, max_value, reference_date)
             VALUES
             ('IPCA', 2026, 4.10, 3.50, 4.80, '2026-10-25'),
             ('IPCA', 2027, 3.80, 3.20, 4.50, '2026-10-25'),
             ('IPCA', 2028, 3.50, 3.00, 4.20, '2026-10-25'),
             ('PIB', 2026, 2.20, 1.50, 3.00, '2026-10-25'),
             ('PIB', 2027, 2.00, 1.40, 2.80, '2026-10-25'),
             ('PIB', 2028, 2.00, 1.20, 2.60, '2026-10-25'),
             ('Selic', 2026, 11.75, 10.50, 12.50, '2026-10-25'),
             ('Selic', 2027, 10.50, 9.25, 11.50, '2026-10-25'),
             ('Selic', 2028, 9.50, 8.50, 10.50, '2026-10-25'),
             ('Cambio', 2026, 5.50, 5.20, 5.90, '2026-10-25'),
             ('Cambio', 2027, 5.60, 5.30, 6.00, '2026-10-25'),
             ('Cambio', 2028, 5.65, 5.35, 6.10, '2026-10-25')",
            [],
        )?;

        Ok(())
    }

    // --- MÉTODOS DE CONSULTA EXISTENTES ---

    pub fn insert_economic_indicator(
        &self,
        source: &str,
        indicator_code: &str,
        indicator_name: &str,
        category: &str,
        date: &str,
        value: f64,
        unit: Option<&str>,
    ) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO economic_indicators (source, indicator_code, indicator_name, category, date, value, unit)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
             ON CONFLICT(source, indicator_code, date) DO UPDATE SET
                value = excluded.value,
                indicator_name = excluded.indicator_name,
                unit = excluded.unit",
            params![source, indicator_code, indicator_name, category, date, value, unit],
        )?;
        Ok(())
    }

    pub fn insert_proposition(
        &self,
        external_id: &str,
        source: &str,
        prop_type: &str,
        number: Option<i64>,
        year: i32,
        title: Option<&str>,
        summary: Option<&str>,
        theme_name: Option<&str>,
        status: Option<&str>,
        author_name: Option<&str>,
        author_party: Option<&str>,
        presented_at: Option<&str>,
    ) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO propositions (external_id, source, prop_type, number, year, title, summary, theme_name, status, author_name, author_party, presented_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
             ON CONFLICT(source, external_id) DO UPDATE SET
                status = excluded.status,
                summary = excluded.summary,
                theme_name = excluded.theme_name",
            params![external_id, source, prop_type, number, year, title, summary, theme_name, status, author_name, author_party, presented_at],
        )?;
        Ok(())
    }

    pub fn insert_vote(
        &self,
        external_id: &str,
        source: &str,
        proposition_title: Option<&str>,
        date: &str,
        description: Option<&str>,
        result: Option<&str>,
        yes_count: Option<i64>,
        no_count: Option<i64>,
        abstention_count: Option<i64>,
    ) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO votes (external_id, source, proposition_title, date, description, result, yes_count, no_count, abstention_count)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
             ON CONFLICT(source, external_id) DO UPDATE SET
                result = excluded.result,
                yes_count = excluded.yes_count,
                no_count = excluded.no_count,
                abstention_count = excluded.abstention_count",
            params![external_id, source, proposition_title, date, description, result, yes_count, no_count, abstention_count],
        )?;
        Ok(())
    }

    pub fn insert_individual_vote(
        &self,
        vote_external_id: &str,
        legislator_name: &str,
        party: Option<&str>,
        state: Option<&str>,
        vote_value: &str,
    ) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO individual_votes (vote_external_id, legislator_name, party, state, vote_value)
             VALUES (?1, ?2, ?3, ?4, ?5)
             ON CONFLICT(vote_external_id, legislator_name) DO UPDATE SET
                vote_value = excluded.vote_value",
            params![vote_external_id, legislator_name, party, state, vote_value],
        )?;
        Ok(())
    }

    pub fn get_economic_indicators(
        &self,
        category: Option<&str>,
        start_date: Option<&str>,
        end_date: Option<&str>,
    ) -> Result<Vec<EconomicIndicator>> {
        let conn = self.conn.lock().unwrap();
        let mut query = "SELECT id, source, indicator_code, indicator_name, category, date, value, unit FROM economic_indicators WHERE 1=1".to_string();

        if category.is_some() {
            query.push_str(" AND category = ?");
        }
        if start_date.is_some() {
            query.push_str(" AND date >= ?");
        }
        if end_date.is_some() {
            query.push_str(" AND date <= ?");
        }
        query.push_str(" ORDER BY date ASC");

        let mut stmt = conn.prepare(&query)?;

        let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();
        if let Some(cat) = category {
            params_vec.push(Box::new(cat.to_string()));
        }
        if let Some(start) = start_date {
            params_vec.push(Box::new(start.to_string()));
        }
        if let Some(end) = end_date {
            params_vec.push(Box::new(end.to_string()));
        }

        let slice: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|b| b.as_ref()).collect();

        let rows = stmt.query_map(&slice[..], |row| {
            Ok(EconomicIndicator {
                id: row.get(0)?,
                source: row.get(1)?,
                indicator_code: row.get(2)?,
                indicator_name: row.get(3)?,
                category: row.get(4)?,
                date: row.get(5)?,
                value: row.get(6)?,
                unit: row.get(7)?,
            })
        })?;

        let mut indicators = Vec::new();
        for item in rows {
            indicators.push(item?);
        }
        Ok(indicators)
    }

    pub fn get_propositions(
        &self,
        year: Option<i32>,
        party: Option<&str>,
        prop_type: Option<&str>,
        limit: Option<i64>,
    ) -> Result<Vec<Proposition>> {
        let conn = self.conn.lock().unwrap();
        let mut query = "SELECT id, external_id, source, prop_type, number, year, title, summary, theme_name, status, author_name, author_party, presented_at FROM propositions WHERE 1=1".to_string();

        if year.is_some() {
            query.push_str(" AND year = ?");
        }
        if party.is_some() {
            query.push_str(" AND author_party = ?");
        }
        if prop_type.is_some() {
            query.push_str(" AND prop_type = ?");
        }
        query.push_str(" ORDER BY year DESC, presented_at DESC LIMIT ?");

        let mut stmt = conn.prepare(&query)?;

        let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();
        if let Some(y) = year {
            params_vec.push(Box::new(y));
        }
        if let Some(p) = party {
            params_vec.push(Box::new(p.to_string()));
        }
        if let Some(pt) = prop_type {
            params_vec.push(Box::new(pt.to_string()));
        }
        params_vec.push(Box::new(limit.unwrap_or(200)));

        let slice: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|b| b.as_ref()).collect();

        let rows = stmt.query_map(&slice[..], |row| {
            Ok(Proposition {
                id: row.get(0)?,
                external_id: row.get(1)?,
                source: row.get(2)?,
                prop_type: row.get(3)?,
                number: row.get(4)?,
                year: row.get(5)?,
                title: row.get(6)?,
                summary: row.get(7)?,
                theme_name: row.get(8)?,
                status: row.get(9)?,
                author_name: row.get(10)?,
                author_party: row.get(11)?,
                presented_at: row.get(12)?,
            })
        })?;

        let mut list = Vec::new();
        for item in rows {
            list.push(item?);
        }
        Ok(list)
    }

    pub fn get_votes(&self, limit: Option<i64>) -> Result<Vec<VoteRecord>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, external_id, source, proposition_title, date, description, result, yes_count, no_count, abstention_count FROM votes ORDER BY date DESC LIMIT ?";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map(params![limit.unwrap_or(100)], |row| {
            Ok(VoteRecord {
                id: row.get(0)?,
                external_id: row.get(1)?,
                source: row.get(2)?,
                proposition_title: row.get(3)?,
                date: row.get(4)?,
                description: row.get(5)?,
                result: row.get(6)?,
                yes_count: row.get(7)?,
                no_count: row.get(8)?,
                abstention_count: row.get(9)?,
            })
        })?;

        let mut list = Vec::new();
        for item in rows {
            list.push(item?);
        }
        Ok(list)
    }

    pub fn get_party_stats(&self) -> Result<Vec<PartyStat>> {
        let conn = self.conn.lock().unwrap();
        let query = r#"
            SELECT 
                p.author_party as party,
                COUNT(p.id) as total_propositions,
                SUM(CASE WHEN LOWER(p.status) LIKE '%aprovad%' OR LOWER(p.status) LIKE '%promulgado%' THEN 1 ELSE 0 END) as approved_propositions,
                (SELECT COUNT(*) FROM individual_votes iv WHERE iv.party = p.author_party AND LOWER(iv.vote_value) = 'sim') as total_votes_yes,
                (SELECT COUNT(*) FROM individual_votes iv WHERE iv.party = p.author_party AND LOWER(iv.vote_value) = 'não') as total_votes_no
            FROM propositions p
            WHERE p.author_party IS NOT NULL AND TRIM(p.author_party) != ''
            GROUP BY p.author_party
            ORDER BY total_propositions DESC
        "#;

        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(PartyStat {
                party: row.get(0)?,
                total_propositions: row.get(1)?,
                approved_propositions: row.get(2)?,
                total_votes_yes: row.get(3)?,
                total_votes_no: row.get(4)?,
            })
        })?;

        let mut list = Vec::new();
        for item in rows {
            list.push(item?);
        }
        Ok(list)
    }

    pub fn count_records(&self) -> Result<(usize, usize, usize)> {
        let conn = self.conn.lock().unwrap();
        let econ: i64 = conn.query_row("SELECT COUNT(*) FROM economic_indicators", [], |r| r.get(0))?;
        let props: i64 = conn.query_row("SELECT COUNT(*) FROM propositions", [], |r| r.get(0))?;
        let votes: i64 = conn.query_row("SELECT COUNT(*) FROM votes", [], |r| r.get(0))?;
        Ok((econ as usize, props as usize, votes as usize))
    }

    // --- NOVOS MÉTODOS ANALÍTICOS E DE CONSULTA (EXPANSÃO) ---

    pub fn get_leaders(&self) -> Result<Vec<LeaderProfile>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, slug, full_name, common_name, role, state_uf, birth_date, birth_place, profession, current_party, past_parties, avatar_url, bio, mandate_periods FROM leaders_profile ORDER BY id ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(LeaderProfile {
                id: row.get(0)?,
                slug: row.get(1)?,
                full_name: row.get(2)?,
                common_name: row.get(3)?,
                role: row.get(4)?,
                state_uf: row.get(5)?,
                birth_date: row.get(6)?,
                birth_place: row.get(7)?,
                profession: row.get(8)?,
                current_party: row.get(9)?,
                past_parties: row.get(10)?,
                avatar_url: row.get(11)?,
                bio: row.get(12)?,
                mandate_periods: row.get(13)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_leader_legal_history(&self, leader_slug: &str) -> Result<Vec<LegalHistoryItem>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, leader_slug, date, case_title, court, charge_description, was_arrested, arrest_duration_days, current_status, legal_outcome_details FROM leaders_legal_history WHERE leader_slug = ? ORDER BY date DESC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map(params![leader_slug], |row| {
            Ok(LegalHistoryItem {
                id: row.get(0)?,
                leader_slug: row.get(1)?,
                date: row.get(2)?,
                case_title: row.get(3)?,
                court: row.get(4)?,
                charge_description: row.get(5)?,
                was_arrested: row.get(6)?,
                arrest_duration_days: row.get(7)?,
                current_status: row.get(8)?,
                legal_outcome_details: row.get(9)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_mandate_metrics(&self) -> Result<Vec<MandateMetrics>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, president_slug, mandate_name, start_year, end_year, gdp_growth_avg, inflation_ipca_avg, selic_rate_avg, dollar_rate_avg, unemployment_avg, public_debt_gdp_end, total_deforestation_km2, fire_outbreaks_total, corporate_card_spent_brl, bills_sanctioned_count FROM presidential_mandates_metrics ORDER BY start_year ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(MandateMetrics {
                id: row.get(0)?,
                president_slug: row.get(1)?,
                mandate_name: row.get(2)?,
                start_year: row.get(3)?,
                end_year: row.get(4)?,
                gdp_growth_avg: row.get(5)?,
                inflation_ipca_avg: row.get(6)?,
                selic_rate_avg: row.get(7)?,
                dollar_rate_avg: row.get(8)?,
                unemployment_avg: row.get(9)?,
                public_debt_gdp_end: row.get(10)?,
                total_deforestation_km2: row.get(11)?,
                fire_outbreaks_total: row.get(12)?,
                corporate_card_spent_brl: row.get(13)?,
                bills_sanctioned_count: row.get(14)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_states_fiscal(&self) -> Result<Vec<StateFiscalMetric>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, state_uf, state_name, governor_name, governor_party, year, current_revenue_bi, budgetary_expense_bi, paid_expenses_bi, unpaid_expenses_rap_bi, investment_amount_bi, debt_net_ratio_pct, homicide_rate_per_100k FROM states_fiscal ORDER BY unpaid_expenses_rap_bi DESC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(StateFiscalMetric {
                id: row.get(0)?,
                state_uf: row.get(1)?,
                state_name: row.get(2)?,
                governor_name: row.get(3)?,
                governor_party: row.get(4)?,
                year: row.get(5)?,
                current_revenue_bi: row.get(6)?,
                budgetary_expense_bi: row.get(7)?,
                paid_expenses_bi: row.get(8)?,
                unpaid_expenses_rap_bi: row.get(9)?,
                investment_amount_bi: row.get(10)?,
                debt_net_ratio_pct: row.get(11)?,
                homicide_rate_per_100k: row.get(12)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_federal_accounts(&self) -> Result<Vec<FederalFiscalAccount>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, year, president_in_charge, committed_amount_bi, liquidated_amount_bi, paid_amount_bi, unpaid_commitments_rap_bi, gross_general_debt_pct, primary_balance_bi, corporate_card_bi FROM federal_fiscal_accounts ORDER BY year ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(FederalFiscalAccount {
                id: row.get(0)?,
                year: row.get(1)?,
                president_in_charge: row.get(2)?,
                committed_amount_bi: row.get(3)?,
                liquidated_amount_bi: row.get(4)?,
                paid_amount_bi: row.get(5)?,
                unpaid_commitments_rap_bi: row.get(6)?,
                gross_general_debt_pct: row.get(7)?,
                primary_balance_bi: row.get(8)?,
                corporate_card_bi: row.get(9)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_environmental_records(&self) -> Result<Vec<EnvironmentalRecord>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, year, biome, deforestation_km2, fire_spots_count, president_in_charge FROM environmental_records ORDER BY year ASC, biome ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(EnvironmentalRecord {
                id: row.get(0)?,
                year: row.get(1)?,
                biome: row.get(2)?,
                deforestation_km2: row.get(3)?,
                fire_spots_count: row.get(4)?,
                president_in_charge: row.get(5)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_natural_resources(&self) -> Result<Vec<NaturalResourceExtraction>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, year, oil_barrels_day_k, pre_sal_share_pct, iron_ore_million_tons, gold_production_tons, royalties_collected_bi FROM natural_resources ORDER BY year ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(NaturalResourceExtraction {
                id: row.get(0)?,
                year: row.get(1)?,
                oil_barrels_day_k: row.get(2)?,
                pre_sal_share_pct: row.get(3)?,
                iron_ore_million_tons: row.get(4)?,
                gold_production_tons: row.get(5)?,
                royalties_collected_bi: row.get(6)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }

    pub fn get_market_projections(&self) -> Result<Vec<MarketProjection>> {
        let conn = self.conn.lock().unwrap();
        let query = "SELECT id, indicator, forecast_year, median_value, min_value, max_value, reference_date FROM market_projections ORDER BY indicator ASC, forecast_year ASC";
        let mut stmt = conn.prepare(query)?;
        let rows = stmt.query_map([], |row| {
            Ok(MarketProjection {
                id: row.get(0)?,
                indicator: row.get(1)?,
                forecast_year: row.get(2)?,
                median_value: row.get(3)?,
                min_value: row.get(4)?,
                max_value: row.get(5)?,
                reference_date: row.get(6)?,
            })
        })?;

        let mut list = Vec::new();
        for r in rows {
            list.push(r?);
        }
        Ok(list)
    }
}

fn dirs_or_local() -> PathBuf {
    std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."))
}
