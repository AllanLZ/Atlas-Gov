use reqwest::Client;
use serde::Deserialize;
use std::time::Duration;
use crate::db::Database;

#[derive(Debug, Deserialize)]
struct BcbDataPoint {
    data: String,     // "DD/MM/YYYY"
    valor: String,    // "0.45"
}

pub struct BcbCollector {
    client: Client,
}

pub struct SeriesConfig {
    pub code: u32,
    pub name: &'static str,
    pub category: &'static str,
    pub unit: &'static str,
}

pub const BCB_SERIES: &[SeriesConfig] = &[
    SeriesConfig { code: 432,   name: "Taxa SELIC Meta (% a.a.)",     category: "juros",    unit: "% a.a." },
    SeriesConfig { code: 433,   name: "IPCA Variação Mensal",         category: "inflacao", unit: "%" },
    SeriesConfig { code: 13522, name: "IPCA Acumulado 12 Meses",      category: "inflacao", unit: "%" },
    SeriesConfig { code: 1,     name: "Câmbio Dólar PTAX (Venda)",    category: "cambio",   unit: "BRL/USD" },
    SeriesConfig { code: 24364, name: "IBC-Br Atividade Econômica",   category: "pib",      unit: "índice" },
];

impl BcbCollector {
    pub fn new() -> Self {
        Self {
            client: Client::builder()
                .timeout(Duration::from_secs(20))
                .user_agent("AtlasGov/1.0 (Mozilla/5.0; Brasil Data)")
                .build()
                .unwrap(),
        }
    }

    pub async fn collect_series(
        &self,
        db: &Database,
        series: &SeriesConfig,
        last_n: Option<usize>,
    ) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let url = if let Some(n) = last_n {
            format!(
                "https://api.bcb.gov.br/dados/serie/bcdata.sgs.{}/dados/ultimos/{}?formato=json",
                series.code, n
            )
        } else {
            // Últimos 5 anos
            format!(
                "https://api.bcb.gov.br/dados/serie/bcdata.sgs.{}/dados?formato=json&dataInicial=01/01/2019&dataFinal=31/12/2026",
                series.code
            )
        };

        let resp = self.client.get(&url).send().await?;
        if !resp.status().is_success() {
            return Err(format!("BCB API returned status {}", resp.status()).into());
        }

        let points: Vec<BcbDataPoint> = resp.json().await?;
        let mut inserted = 0;

        for point in points {
            if let Ok(val) = point.valor.parse::<f64>() {
                let date_iso = parse_br_date(&point.data);
                if db.insert_economic_indicator(
                    "bcb",
                    &series.code.to_string(),
                    series.name,
                    series.category,
                    &date_iso,
                    val,
                    Some(series.unit),
                ).is_ok() {
                    inserted += 1;
                }
            }
        }

        Ok(inserted)
    }

    pub async fn collect_all(&self, db: &Database) -> Result<usize, Box<dyn std::error::Error + Send + Sync>> {
        let mut total = 0;
        for series in BCB_SERIES {
            match self.collect_series(db, series, Some(120)).await {
                Ok(n) => total += n,
                Err(e) => eprintln!("Erro ao coletar série BCB {}: {}", series.code, e),
            }
            tokio::time::sleep(Duration::from_millis(300)).await;
        }
        Ok(total)
    }
}

fn parse_br_date(date: &str) -> String {
    let parts: Vec<&str> = date.split('/').collect();
    if parts.len() == 3 {
        format!("{}-{}-{}", parts[2], parts[1], parts[0])
    } else {
        date.to_string()
    }
}
